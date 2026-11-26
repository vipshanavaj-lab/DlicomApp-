import { GoogleGenAI } from '@google/genai';
import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

let cachedPowerUpWav: Buffer | null = null;
let inflightVoicePromise: Promise<Buffer> | null = null;

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

/**
 * Trims leading dead silence and any detached trailing glitches from a 16-bit PCM WAV
 * so the "DlicomApp!" voice starts immediately in sync with the on-screen animation.
 */
function trimPowerUpWav(wavBuffer: Buffer): Buffer {
  if (wavBuffer.length <= 44 || wavBuffer.subarray(0, 4).toString('ascii') !== 'RIFF') {
    return wavBuffer;
  }

  const sampleRate = wavBuffer.readUInt32LE(24) || 24000;
  const numChannels = wavBuffer.readUInt16LE(22) || 1;
  const bitsPerSample = wavBuffer.readUInt16LE(34) || 16;
  if (bitsPerSample !== 16 || numChannels !== 1) {
    return wavBuffer;
  }

  const pcmBytes = wavBuffer.subarray(44);
  const totalSamples = Math.floor(pcmBytes.length / 2);
  if (totalSamples < sampleRate * 0.15) {
    return wavBuffer;
  }

  const winSamples = Math.max(1, Math.floor(sampleRate * 0.015)); // 15ms windows
  const winCount = Math.floor(totalSamples / winSamples);
  const rmsValues: number[] = new Array(winCount);
  let maxRms = 0;

  for (let w = 0; w < winCount; w++) {
    let sumSq = 0;
    const base = w * winSamples;
    for (let i = 0; i < winSamples; i++) {
      const sample = pcmBytes.readInt16LE((base + i) * 2) / 32768;
      sumSq += sample * sample;
    }
    const rms = Math.sqrt(sumSq / winSamples);
    rmsValues[w] = rms;
    if (rms > maxRms) maxRms = rms;
  }

  const threshold = Math.max(0.014, maxRms * 0.06);
  const onsetThreshold = Math.max(0.005, maxRms * 0.02);
  let firstActiveWin = -1;
  for (let w = 0; w < winCount; w++) {
    if (rmsValues[w] >= threshold) {
      firstActiveWin = w;
      break;
    }
  }
  if (firstActiveWin === -1) {
    return wavBuffer;
  }
  // Walk backwards to keep soft initial consonants like the /d/ onset
  while (firstActiveWin > 0 && rmsValues[firstActiveWin - 1] >= onsetThreshold) {
    firstActiveWin -= 1;
  }

  // Track the main continuous spoken word; drop any detached burst after >=220ms silence
  const silenceGapLimit = Math.ceil(0.22 / 0.015);
  let lastActiveWin = firstActiveWin;
  let silentRun = 0;
  for (let w = firstActiveWin; w < winCount; w++) {
    if (rmsValues[w] >= threshold * 0.6) {
      lastActiveWin = w;
      silentRun = 0;
    } else {
      silentRun += 1;
      if (silentRun >= silenceGapLimit && w - firstActiveWin >= 12) {
        break;
      }
    }
  }

  const preRollSamples = Math.floor(sampleRate * 0.035);
  const postRollSamples = Math.floor(sampleRate * 0.06);
  const startSample = Math.max(0, firstActiveWin * winSamples - preRollSamples);
  const endSample = Math.min(totalSamples, (lastActiveWin + 1) * winSamples + postRollSamples);
  if (endSample <= startSample) {
    return wavBuffer;
  }

  const trimmedPcm = Buffer.from(pcmBytes.subarray(startSample * 2, endSample * 2));
  const outSamples = Math.floor(trimmedPcm.length / 2);

  // Apply gentle 8ms fade-in/out to prevent clicks
  const fadeSamples = Math.min(Math.floor(sampleRate * 0.008), Math.floor(outSamples / 4));
  for (let i = 0; i < fadeSamples; i++) {
    const gain = i / fadeSamples;
    const sStart = trimmedPcm.readInt16LE(i * 2);
    trimmedPcm.writeInt16LE(Math.round(sStart * gain), i * 2);

    const tailIdx = (outSamples - 1 - i) * 2;
    const sEnd = trimmedPcm.readInt16LE(tailIdx);
    trimmedPcm.writeInt16LE(Math.round(sEnd * gain), tailIdx);
  }

  const header = Buffer.from(wavBuffer.subarray(0, 44));
  header.writeUInt32LE(36 + trimmedPcm.length, 4);
  header.writeUInt32LE(trimmedPcm.length, 40);
  return Buffer.concat([header, trimmedPcm]);
}

function loadVerifiedVoiceAsset(): Buffer | null {
  const candidates = [
    path.resolve(__dirname, 'public/assets/dlicomapp-voice.wav'),
    path.resolve(__dirname, 'dist/assets/dlicomapp-voice.wav'),
  ];
  for (const filePath of candidates) {
    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath);
      if (data.length > 44 && data.subarray(0, 4).toString('ascii') === 'RIFF') {
        return data;
      }
    }
  }
  return null;
}

function wrapPcmAsWav(pcm: Buffer, sampleRate = 24000): Buffer {
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

async function generatePowerUpVoiceWav(): Promise<Buffer> {
  if (cachedPowerUpWav) {
    return cachedPowerUpWav;
  }

  const verifiedAsset = loadVerifiedVoiceAsset();
  if (verifiedAsset) {
    cachedPowerUpWav = verifiedAsset;
    return verifiedAsset;
  }

  if (inflightVoicePromise) {
    return inflightVoicePromise;
  }

  inflightVoicePromise = (async () => {
    const ai = createGeminiClient();
    if (!ai) {
      throw new Error('GEMINI_API_KEY is not configured on the server.');
    }

    const pcmChunks: Buffer[] = [];
    await new Promise<void>(async (resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Gemini Live voice timeout')), 15000);
      try {
        const session = await ai.live.connect({
          model: 'gemini-3.8-live',
          config: {
            responseModalities: ['AUDIO' as never],
            speechConfig: {
              voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
            },
            systemInstruction:
              'You are a crisp, energetic video game announcer. Speak ONLY the exact brand name requested—never add greetings, intro, or extra words.',
          },
          callbacks: {
            onmessage: (message: {
              serverContent?: {
                modelTurn?: { parts?: Array<{ inlineData?: { data?: string } }> };
                turnComplete?: boolean;
              };
            }) => {
              for (const part of message.serverContent?.modelTurn?.parts ?? []) {
                if (part.inlineData?.data) {
                  pcmChunks.push(Buffer.from(part.inlineData.data, 'base64'));
                }
              }
              if (message.serverContent?.turnComplete) {
                clearTimeout(timer);
                try {
                  session.close();
                } catch {
                  // Ignore close error
                }
                resolve();
              }
            },
            onerror: (err: unknown) => {
              clearTimeout(timer);
              reject(err instanceof Error ? err : new Error(String(err)));
            },
          },
        });
        session.sendRealtimeInput({
          text: 'Announce the brand name "DlicomApp!" once with bright heroic video-game excitement as ONE fast, continuous, unbroken word (~0.85s total, ZERO pause before App): pronounce it exactly as /dɪˈlɪkɒmæp/ ("dih-LIK-om-APP", with short "ih" as in "lick"/"sit" — NEVER "eye" — blending smoothly into "kom" and "App"). Speak ONLY that one brand name.',
        });
      } catch (e) {
        clearTimeout(timer);
        reject(e);
      }
    });

    if (pcmChunks.length === 0) {
      throw new Error('Gemini voice response did not include audio data.');
    }

    const rawWav = wrapPcmAsWav(Buffer.concat(pcmChunks), 24000);
    const wavBuffer = trimPowerUpWav(rawWav);
    cachedPowerUpWav = wavBuffer;
    return wavBuffer;
  })();

  try {
    return await inflightVoicePromise;
  } finally {
    inflightVoicePromise = null;
  }
}

async function startServer(): Promise<void> {
  const app = express();

  app.get('/api/powerup-voice', async (_req: Request, res: Response) => {
    try {
      const wavBuffer = await generatePowerUpVoiceWav();
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Content-Length', String(wavBuffer.length));
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.status(200).send(wavBuffer);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to generate power-up voice.';
      res.status(503).json({ error: message });
    }
  });

  if (isProduction) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    app.get('/{*splat}', async (req: Request, res: Response, next) => {
      try {
        const indexPath = path.resolve(__dirname, 'index.html');
        let template = fs.readFileSync(indexPath, 'utf-8');
        template = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e) {
        next(e);
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Dlicom World server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
