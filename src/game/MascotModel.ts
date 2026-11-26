import * as THREE from 'three';

export type MascotAnimState = 'idle' | 'run' | 'jump' | 'doubleJump' | 'fall' | 'land' | 'celebrate';

export interface MascotRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  headGroup: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  pendant: THREE.Mesh;
  earring: THREE.Mesh;
  leftEye: THREE.Mesh;
  rightEye: THREE.Mesh;
  materials: THREE.Material[];
  geometries: THREE.BufferGeometry[];
  updateAnimation: (
    dt: number,
    time: number,
    state: MascotAnimState,
    speedRatio: number,
    facingRight: boolean,
    invulnerable: boolean,
    powerUpTimeLeft?: number
  ) => void;
  dispose: () => void;
}

/**
 * Builds the 3D DlicomApp Mascot faithful to the uploaded reference image:
 * - White rounded head with swept back pointed cap/tail and golden hoop earring
 * - Royal blue rounded visor with subtle gold-orange top brow rim
 * - Two white diamond eyes with black diamond pupils + tiny U smile
 * - Turquoise hoodie/robe with folded collar + golden DlicomApp chest medallion
 * - Rainbow cuff trim (magenta/gold/white) + royal blue hands
 * - White & periwinkle-blue sneakers
 */
export function createMascotRig(): MascotRig {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // Faithful palette sampled directly from the DlicomApp mascot reference
  const matWhiteHead = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.38, metalness: 0.04 })
  );
  const matTurquoise = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x00d8c4, roughness: 0.72, metalness: 0.05 })
  );
  const matTurquoiseDark = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x00a898, roughness: 0.78, metalness: 0.05 })
  );
  const matBlueVisor = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2244ff,
      roughness: 0.22,
      metalness: 0.15,
      emissive: 0x0b1a66,
      emissiveIntensity: 0.25,
    })
  );
  const matGold = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf5b82e, roughness: 0.22, metalness: 0.85 })
  );
  const matBrowOrange = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35, metalness: 0.2 })
  );
  const matCuffPink = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.55, metalness: 0.05 })
  );
  const matEyeWhite = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  const matPupilBlack = trackMat(
    new THREE.MeshBasicMaterial({ color: 0x090d16 })
  );
  const matShoeWhite = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.42, metalness: 0.05 })
  );
  const matShoeSole = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x7b8df8, roughness: 0.65, metalness: 0.08 })
  );
  const matCord = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 })
  );

  const root = new THREE.Group();
  root.name = 'DlicomMascot';

  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  // --- 1. TURQUOISE HOODIE / ROBE TORSO ---
  const robePoints = [
    new THREE.Vector2(0.0, 0.26),
    new THREE.Vector2(0.37, 0.26),
    new THREE.Vector2(0.35, 0.48),
    new THREE.Vector2(0.31, 0.72),
    new THREE.Vector2(0.28, 0.94),
    new THREE.Vector2(0.18, 1.02),
    new THREE.Vector2(0.0, 1.02),
  ];
  const robeGeo = trackGeo(new THREE.LatheGeometry(robePoints, 24));
  const robeMesh = new THREE.Mesh(robeGeo, matTurquoise);
  robeMesh.castShadow = true;
  robeMesh.receiveShadow = true;
  bodyPivot.add(robeMesh);

  // Soft folded hood collar around neck
  const collarGeo = trackGeo(new THREE.TorusGeometry(0.26, 0.075, 12, 24));
  collarGeo.rotateX(Math.PI / 2);
  const collarMesh = new THREE.Mesh(collarGeo, matTurquoiseDark);
  collarMesh.position.set(0, 0.98, -0.02);
  collarMesh.castShadow = true;
  bodyPivot.add(collarMesh);

  // Necklace cord + Golden DlicomApp medallion on chest
  const cordGeo = trackGeo(new THREE.TorusGeometry(0.21, 0.012, 8, 20, Math.PI * 1.1));
  const cordMesh = new THREE.Mesh(cordGeo, matCord);
  cordMesh.position.set(0, 0.92, 0.14);
  cordMesh.rotation.x = Math.PI * 0.65;
  cordMesh.rotation.z = -Math.PI * 0.05;
  bodyPivot.add(cordMesh);

  // Sculpted DlicomApp S-diamond chest pendant
  const pendantShape = new THREE.Shape();
  pendantShape.moveTo(-0.08, 0.04);
  pendantShape.quadraticCurveTo(-0.07, 0.09, 0.0, 0.08);
  pendantShape.lineTo(0.09, 0.08);
  pendantShape.lineTo(0.02, 0.01);
  pendantShape.lineTo(0.08, -0.04);
  pendantShape.quadraticCurveTo(0.07, -0.09, 0.0, -0.08);
  pendantShape.lineTo(-0.09, -0.08);
  pendantShape.lineTo(-0.02, -0.01);
  pendantShape.closePath();
  const pendantGeo = trackGeo(
    new THREE.ExtrudeGeometry(pendantShape, {
      depth: 0.025,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 2,
    })
  );
  pendantGeo.center();
  const pendant = new THREE.Mesh(pendantGeo, matGold);
  pendant.position.set(0, 0.74, 0.31);
  pendant.castShadow = true;
  bodyPivot.add(pendant);

  // --- 2. HEAD GROUP (White head + pointed back tail + gold hoop earring + blue visor + diamond eyes) ---
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.24, 0.02);
  bodyPivot.add(headGroup);

  // Main white head sphere
  const headGeo = trackGeo(new THREE.SphereGeometry(0.32, 24, 20));
  headGeo.scale(1.02, 0.98, 1.0);
  const headMesh = new THREE.Mesh(headGeo, matWhiteHead);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headGroup.add(headMesh);

  // Swept pointed tail on top-back of head (matching reference silhouette!)
  const tailGeo = trackGeo(new THREE.ConeGeometry(0.16, 0.46, 16));
  // Orient cone so it sweeps backward (-Z) and slightly upward (+Y)
  tailGeo.rotateX(-Math.PI / 2.25);
  const tailMesh = new THREE.Mesh(tailGeo, matWhiteHead);
  tailMesh.position.set(0, 0.19, -0.26);
  tailMesh.castShadow = true;
  headGroup.add(tailMesh);

  // Golden hoop earring hanging near tip of pointed tail
  const earringGeo = trackGeo(new THREE.TorusGeometry(0.055, 0.013, 10, 20));
  const earring = new THREE.Mesh(earringGeo, matGold);
  earring.position.set(0.02, 0.16, -0.42);
  earring.rotation.y = Math.PI / 2;
  earring.castShadow = true;
  headGroup.add(earring);

  // Royal blue visor face mask (curved rounded plate on front +Z)
  const visorShape = new THREE.Shape();
  const vw = 0.21;
  const vh = 0.115;
  const vr = 0.075;
  visorShape.moveTo(-vw + vr, -vh);
  visorShape.lineTo(vw - vr, -vh);
  visorShape.quadraticCurveTo(vw, -vh, vw, -vh + vr);
  visorShape.lineTo(vw, vh - vr);
  visorShape.quadraticCurveTo(vw, vh, vw - vr, vh);
  visorShape.lineTo(-vw + vr, vh);
  visorShape.quadraticCurveTo(-vw, vh, -vw, vh - vr);
  visorShape.lineTo(-vw, -vh + vr);
  visorShape.quadraticCurveTo(-vw, -vh, -vw + vr, -vh);

  const visorGeo = trackGeo(
    new THREE.ExtrudeGeometry(visorShape, {
      depth: 0.06,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.015,
      bevelSegments: 3,
    })
  );
  visorGeo.center();
  const visorMesh = new THREE.Mesh(visorGeo, matBlueVisor);
  visorMesh.position.set(0, 0.01, 0.275);
  visorMesh.scale.set(1.0, 1.0, 0.85);
  headGroup.add(visorMesh);

  // Thin golden-orange brow highlight on top edge of visor
  const browGeo = trackGeo(new THREE.BoxGeometry(0.3, 0.022, 0.035));
  const browMesh = new THREE.Mesh(browGeo, matBrowOrange);
  browMesh.position.set(0, 0.125, 0.285);
  headGroup.add(browMesh);

  // Diamond eyes (white diamond + black diamond pupil)
  const makeDiamondEye = (xOffset: number): THREE.Mesh => {
    const eyeGeo = trackGeo(new THREE.PlaneGeometry(0.082, 0.082));
    eyeGeo.rotateZ(Math.PI / 4);
    const eye = new THREE.Mesh(eyeGeo, matEyeWhite);
    eye.position.set(xOffset, 0.02, 0.323);

    const pupilGeo = trackGeo(new THREE.PlaneGeometry(0.044, 0.044));
    pupilGeo.rotateZ(Math.PI / 4);
    const pupil = new THREE.Mesh(pupilGeo, matPupilBlack);
    pupil.position.set(0.006, 0, 0.002);
    eye.add(pupil);

    headGroup.add(eye);
    return eye;
  };
  const leftEye = makeDiamondEye(-0.088);
  const rightEye = makeDiamondEye(0.088);

  // Tiny black U-shaped mouth/nose between eyes
  const mouthGeo = trackGeo(new THREE.TorusGeometry(0.018, 0.0055, 6, 12, Math.PI));
  mouthGeo.rotateZ(Math.PI);
  const mouthMesh = new THREE.Mesh(mouthGeo, matPupilBlack);
  mouthMesh.position.set(0, -0.005, 0.324);
  headGroup.add(mouthMesh);

  // --- 3. ARTICULATED ARMS (Turquoise sleeves + rainbow cuff stripes + royal blue hands) ---
  const buildArm = (side: -1 | 1): THREE.Group => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.29, 0.9, 0.0);

    const sleeveGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.115, 0.36, 14));
    sleeveGeo.translate(0, -0.18, 0);
    const sleeveMesh = new THREE.Mesh(sleeveGeo, matTurquoise);
    sleeveMesh.castShadow = true;
    armPivot.add(sleeveMesh);

    // Rainbow wrist cuff bands (pink, gold, white)
    const cuffPinkGeo = trackGeo(new THREE.CylinderGeometry(0.116, 0.12, 0.024, 14));
    const cuffPink = new THREE.Mesh(cuffPinkGeo, matCuffPink);
    cuffPink.position.y = -0.34;
    armPivot.add(cuffPink);

    const cuffGoldGeo = trackGeo(new THREE.CylinderGeometry(0.118, 0.122, 0.022, 14));
    const cuffGold = new THREE.Mesh(cuffGoldGeo, matGold);
    cuffGold.position.y = -0.362;
    armPivot.add(cuffGold);

    const cuffWhiteGeo = trackGeo(new THREE.CylinderGeometry(0.12, 0.122, 0.018, 14));
    const cuffWhite = new THREE.Mesh(cuffWhiteGeo, matWhiteHead);
    cuffWhite.position.y = -0.38;
    armPivot.add(cuffWhite);

    // Royal blue hand/mitt
    const handGeo = trackGeo(new THREE.SphereGeometry(0.095, 14, 12));
    handGeo.scale(0.92, 1.15, 0.85);
    const handMesh = new THREE.Mesh(handGeo, matBlueVisor);
    handMesh.position.set(0, -0.44, 0.02);
    handMesh.castShadow = true;
    armPivot.add(handMesh);

    // Subtle thumb
    const thumbGeo = trackGeo(new THREE.SphereGeometry(0.036, 10, 8));
    const thumbMesh = new THREE.Mesh(thumbGeo, matBlueVisor);
    thumbMesh.position.set(-side * 0.055, -0.41, 0.065);
    armPivot.add(thumbMesh);

    armPivot.rotation.z = side * 0.22;
    bodyPivot.add(armPivot);
    return armPivot;
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // --- 4. ARTICULATED LEGS & WHITE/PERIWINKLE SNEAKERS ---
  const buildLeg = (side: -1 | 1): THREE.Group => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.145, 0.28, 0);

    // Upper sneaker ankle
    const shoeUpperGeo = trackGeo(new THREE.CapsuleGeometry(0.088, 0.14, 6, 12));
    shoeUpperGeo.rotateX(Math.PI / 2);
    const shoeUpper = new THREE.Mesh(shoeUpperGeo, matShoeWhite);
    shoeUpper.position.set(0, -0.17, 0.055);
    shoeUpper.castShadow = true;
    legPivot.add(shoeUpper);

    // Periwinkle-blue ribbed sole
    const soleGeo = trackGeo(new THREE.BoxGeometry(0.175, 0.065, 0.33));
    const sole = new THREE.Mesh(soleGeo, matShoeSole);
    sole.position.set(0, -0.245, 0.055);
    sole.castShadow = true;
    legPivot.add(sole);

    bodyPivot.add(legPivot);
    return legPivot;
  };

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  // --- 5. DLICOMAPP POWER-UP BLUE AURA (Wraps mascot during 8s power-up without altering design) ---
  const auraGroup = new THREE.Group();
  auraGroup.visible = false;
  root.add(auraGroup);

  const auraInnerMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.BackSide,
    })
  );
  const auraInnerGeo = trackGeo(new THREE.SphereGeometry(0.68, 22, 16));
  auraInnerGeo.scale(0.95, 1.35, 0.95);
  const auraInnerShell = new THREE.Mesh(auraInnerGeo, auraInnerMat);
  auraInnerShell.position.y = 0.85;
  auraGroup.add(auraInnerShell);

  const auraOuterMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x2563eb,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.BackSide,
    })
  );
  const auraOuterGeo = trackGeo(new THREE.SphereGeometry(0.82, 20, 14));
  auraOuterGeo.scale(1.0, 1.42, 1.0);
  const auraOuterShell = new THREE.Mesh(auraOuterGeo, auraOuterMat);
  auraOuterShell.position.y = 0.85;
  auraGroup.add(auraOuterShell);

  const auraRingMat1 = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x67e8f9,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const auraRingMat2 = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x60a5fa,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const auraRingGeo = trackGeo(new THREE.TorusGeometry(0.76, 0.025, 8, 36));
  const auraRing1 = new THREE.Mesh(auraRingGeo, auraRingMat1);
  auraRing1.position.y = 0.85;
  auraRing1.rotation.set(Math.PI * 0.35, 0, Math.PI * 0.12);
  auraGroup.add(auraRing1);

  const auraRing2 = new THREE.Mesh(auraRingGeo, auraRingMat2);
  auraRing2.position.y = 0.85;
  auraRing2.rotation.set(-Math.PI * 0.32, 0, -Math.PI * 0.16);
  auraGroup.add(auraRing2);

  const auraFloorMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.52,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const auraFloorGeo = trackGeo(new THREE.RingGeometry(0.45, 0.76, 32));
  auraFloorGeo.rotateX(-Math.PI / 2);
  const auraFloor = new THREE.Mesh(auraFloorGeo, auraFloorMat);
  auraFloor.position.y = 0.04;
  auraGroup.add(auraFloor);

  let currentYaw = Math.PI * 0.38;
  let prevState: MascotAnimState = 'idle';
  let landSquash = 0;
  let takeoffBounce = 0;

  const updateAnimation = (
    dt: number,
    time: number,
    state: MascotAnimState,
    speedRatio: number,
    facingRight: boolean,
    invulnerable: boolean,
    powerUpTimeLeft = 0
  ): void => {
    // Keep character strictly upright and smoothly turned toward left/right travel direction
    const targetYaw = facingRight ? Math.PI * 0.38 : -Math.PI * 0.38;
    currentYaw = THREE.MathUtils.damp(currentYaw, targetYaw, 14, dt);
    root.rotation.set(0, currentYaw, 0);

    const wasAirborne = prevState === 'jump' || prevState === 'doubleJump' || prevState === 'fall';
    const isGroundedState = state === 'land' || state === 'idle' || state === 'run';

    // Trigger small natural bounce on takeoff and landing
    if ((state === 'jump' && prevState !== 'jump') || (state === 'doubleJump' && prevState !== 'doubleJump')) {
      takeoffBounce = 1.0;
      landSquash = 0;
    }
    if ((state === 'land' && prevState !== 'land') || (wasAirborne && isGroundedState)) {
      landSquash = 1.0;
      takeoffBounce = 0;
    }
    prevState = state;

    landSquash = Math.max(0, landSquash - dt * 6.5);
    takeoffBounce = Math.max(0, takeoffBounce - dt * 6.0);

    // Blink eyes periodically
    const blinkCycle = time % 3.8;
    const eyeScaleY = blinkCycle > 3.68 ? 0.15 : 1.0;
    leftEye.scale.y = eyeScaleY;
    rightEye.scale.y = eyeScaleY;

    // DlicomApp Power-Up 8-second glowing blue aura vs normal damage flicker
    const isPoweredUp = powerUpTimeLeft > 0;
    if (isPoweredUp) {
      root.visible = true;
      auraGroup.visible = true;
      const endingBlink = powerUpTimeLeft < 1.5 ? 0.55 + 0.45 * Math.sin(time * 22) : 1.0;
      const pulse = 1.0 + Math.sin(time * 7.5) * 0.065;
      auraInnerShell.scale.setScalar(pulse);
      auraOuterShell.scale.setScalar(1.0 + Math.cos(time * 5.5) * 0.08);
      auraInnerMat.opacity = (0.3 + Math.sin(time * 8) * 0.08) * endingBlink;
      auraOuterMat.opacity = (0.2 + Math.cos(time * 6) * 0.06) * endingBlink;
      auraRingMat1.opacity = 0.74 * endingBlink;
      auraRingMat2.opacity = 0.65 * endingBlink;
      auraFloorMat.opacity = (0.45 + Math.sin(time * 9) * 0.14) * endingBlink;
      auraRing1.rotation.z += dt * 3.4;
      auraRing1.rotation.y += dt * 1.8;
      auraRing2.rotation.z -= dt * 2.9;
      auraRing2.rotation.y -= dt * 2.2;
      auraFloor.scale.setScalar(1.0 + Math.sin(time * 6.5) * 0.1);
    } else {
      auraGroup.visible = false;
      if (invulnerable) {
        root.visible = Math.floor(time * 18) % 2 === 0;
      } else {
        root.visible = true;
      }
    }

    // Never spin, flip, tumble, or tilt sideways during jumps
    if (state === 'run') {
      bodyPivot.rotation.set(THREE.MathUtils.damp(bodyPivot.rotation.x, 0.08 * speedRatio, 14, dt), 0, 0);
    } else {
      bodyPivot.rotation.set(0, 0, 0);
    }

    // Subtle natural takeoff stretch and landing squash bounce
    const squashAmount = Math.sin(landSquash * Math.PI) * 0.12;
    const stretchAmount = Math.sin(takeoffBounce * Math.PI) * 0.08;
    const scaleY = 1.0 - squashAmount + stretchAmount;
    const scaleXZ = 1.0 + squashAmount * 0.55 - stretchAmount * 0.4;
    bodyPivot.scale.set(scaleXZ, scaleY, scaleXZ);

    // Animate only limbs and subtle vertical body bounce
    if (state === 'run') {
      const stride = time * (11 + speedRatio * 5);
      const amp = 0.65 * Math.max(0.35, speedRatio);
      leftLeg.rotation.x = Math.sin(stride) * amp;
      rightLeg.rotation.x = -Math.sin(stride) * amp;
      leftArm.rotation.x = -Math.sin(stride) * amp * 0.85;
      rightArm.rotation.x = Math.sin(stride) * amp * 0.85;
      leftArm.rotation.z = THREE.MathUtils.damp(leftArm.rotation.z, -0.25, 10, dt);
      rightArm.rotation.z = THREE.MathUtils.damp(rightArm.rotation.z, 0.25, 10, dt);

      const landDip = -squashAmount * 0.22;
      bodyPivot.position.y = Math.abs(Math.sin(stride)) * 0.075 * speedRatio + landDip;
      headGroup.rotation.set(Math.sin(stride * 2) * 0.025, 0, 0);
      earring.rotation.z = Math.sin(stride) * 0.3;
      pendant.rotation.x = Math.sin(stride * 2) * 0.15;
    } else if (state === 'jump' || state === 'doubleJump') {
      const isSecondHop = state === 'doubleJump';
      leftLeg.rotation.x = THREE.MathUtils.damp(leftLeg.rotation.x, isSecondHop ? 0.28 : -0.44, 15, dt);
      rightLeg.rotation.x = THREE.MathUtils.damp(rightLeg.rotation.x, isSecondHop ? -0.44 : 0.26, 15, dt);
      leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, isSecondHop ? -1.35 : -1.15, 15, dt);
      rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, isSecondHop ? -1.05 : -0.88, 15, dt);
      leftArm.rotation.z = THREE.MathUtils.damp(leftArm.rotation.z, -0.32, 12, dt);
      rightArm.rotation.z = THREE.MathUtils.damp(rightArm.rotation.z, 0.32, 12, dt);

      bodyPivot.position.y = Math.sin(takeoffBounce * Math.PI) * 0.05;
      headGroup.rotation.set(0, 0, 0);
      earring.rotation.z = THREE.MathUtils.damp(earring.rotation.z, 0.1, 10, dt);
      pendant.rotation.x = THREE.MathUtils.damp(pendant.rotation.x, 0.05, 10, dt);
    } else if (state === 'fall') {
      leftLeg.rotation.x = THREE.MathUtils.damp(leftLeg.rotation.x, 0.16, 12, dt);
      rightLeg.rotation.x = THREE.MathUtils.damp(rightLeg.rotation.x, -0.14, 12, dt);
      leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, -0.32, 12, dt);
      rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, -0.32, 12, dt);
      leftArm.rotation.z = THREE.MathUtils.damp(leftArm.rotation.z, -0.62, 12, dt);
      rightArm.rotation.z = THREE.MathUtils.damp(rightArm.rotation.z, 0.62, 12, dt);

      bodyPivot.position.y = 0;
      headGroup.rotation.set(0, 0, 0);
      earring.rotation.z = THREE.MathUtils.damp(earring.rotation.z, -0.12, 10, dt);
      pendant.rotation.x = THREE.MathUtils.damp(pendant.rotation.x, -0.04, 10, dt);
    } else if (state === 'celebrate') {
      // Stand naturally and calmly on the platform with subtle breathing (no hopping or dancing)
      const breath = Math.sin(time * 2.8);
      bodyPivot.position.y = THREE.MathUtils.damp(bodyPivot.position.y, breath * 0.02, 12, dt);
      leftLeg.rotation.x = THREE.MathUtils.damp(leftLeg.rotation.x, 0, 14, dt);
      rightLeg.rotation.x = THREE.MathUtils.damp(rightLeg.rotation.x, 0, 14, dt);
      leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, -0.08 + breath * 0.04, 12, dt);
      rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, -0.08 - breath * 0.04, 12, dt);
      leftArm.rotation.z = THREE.MathUtils.damp(leftArm.rotation.z, -0.22, 12, dt);
      rightArm.rotation.z = THREE.MathUtils.damp(rightArm.rotation.z, 0.22, 12, dt);
      headGroup.rotation.set(
        THREE.MathUtils.damp(headGroup.rotation.x, breath * 0.02, 12, dt),
        0,
        THREE.MathUtils.damp(headGroup.rotation.z, 0, 12, dt)
      );
      earring.rotation.z = Math.sin(time * 2.2) * 0.06;
      pendant.rotation.x = THREE.MathUtils.damp(pendant.rotation.x, 0, 12, dt);
    } else {
      // Idle & landing settle
      const breath = Math.sin(time * 2.8);
      const landDip = -squashAmount * 0.3;
      bodyPivot.position.y = breath * 0.025 + landDip;
      leftLeg.rotation.x = THREE.MathUtils.damp(leftLeg.rotation.x, 0, 12, dt);
      rightLeg.rotation.x = THREE.MathUtils.damp(rightLeg.rotation.x, 0, 12, dt);
      leftArm.rotation.x = THREE.MathUtils.damp(leftArm.rotation.x, breath * 0.06, 12, dt);
      rightArm.rotation.x = THREE.MathUtils.damp(rightArm.rotation.x, -breath * 0.06, 12, dt);
      leftArm.rotation.z = THREE.MathUtils.damp(leftArm.rotation.z, -0.22, 12, dt);
      rightArm.rotation.z = THREE.MathUtils.damp(rightArm.rotation.z, 0.22, 12, dt);
      headGroup.rotation.set(
        THREE.MathUtils.damp(headGroup.rotation.x, breath * 0.02, 12, dt),
        0,
        THREE.MathUtils.damp(headGroup.rotation.z, 0, 12, dt)
      );
      earring.rotation.z = Math.sin(time * 2.2) * 0.08;
      pendant.rotation.x = THREE.MathUtils.damp(pendant.rotation.x, 0, 12, dt);
    }
  };

  const dispose = (): void => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
  };

  return {
    root,
    bodyPivot,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    pendant,
    earring,
    leftEye,
    rightEye,
    materials,
    geometries,
    updateAnimation,
    dispose,
  };
}
