/* dice-physics.ts — Three.js + cannon-es 可控結果 3D 物理骰子
   （Antigravity 原型 dice-physics.js 整合版，介面固定）。

   兩顆真 3D 骰子從角色後方拋入前方相鄰格，cannon-es 真實剛體
   模擬：空中翻滾 → 落地彈跳 2–3 次（onBounce 回呼接音效，音量
   遞減）→ 小幅滾動定格 → 停留展示 → 淡出縮小消失。
   100% 可控點數且無貼圖造假：正立方體在 24 個正八面體旋轉群
   （SO(3)）下幾何與慣量完全對稱，先以 cannon-es 預模擬取得真實
   物理軌跡，起手瞬間施加對應立方體對稱預旋轉 q'(t)=q(t)·q_sym，
   全程遵循剛體動力學且定格朝上面精準等於裁判點數。
   骰子邊長 = sizeRatio × 格寬（本遊戲 0.4 格寬，格寬 TILE=2）。
   與原型差異：落點改為角色前方相鄰格（跟隨鏡頭看得到）、拋入
   距離/高度縮小配合格面、TypeScript 型別化。 */

import * as THREE from "three";
import * as CANNON from "cannon-es";

/* ===== 標準骰面定義與 24 個立方體對稱旋轉群 ===== */
/** BoxGeometry 材質順序對應骰面（對面點數和皆為 7）：+X,-X,+Y,-Y,+Z,-Z */
export const DICE_FACE_ORDER = [3, 4, 1, 6, 2, 5];

const FACE_NORMALS: { value: number; normal: THREE.Vector3 }[] = [
  { value: 3, normal: new THREE.Vector3(1, 0, 0) },
  { value: 4, normal: new THREE.Vector3(-1, 0, 0) },
  { value: 1, normal: new THREE.Vector3(0, 1, 0) },
  { value: 6, normal: new THREE.Vector3(0, -1, 0) },
  { value: 2, normal: new THREE.Vector3(0, 0, 1) },
  { value: 5, normal: new THREE.Vector3(0, 0, -1) },
];
const VALUE_TO_NORMAL = new Map(FACE_NORMALS.map((f) => [f.value, f.normal]));
const WORLD_UP = new THREE.Vector3(0, 1, 0);

function buildCubeSymmetryGroup(): THREE.Quaternion[] {
  const axes = [
    new THREE.Vector3(1, 0, 0), new THREE.Vector3(-1, 0, 0),
    new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, -1, 0),
    new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, -1),
  ];
  const group: THREE.Quaternion[] = [];
  const mat = new THREE.Matrix4();
  for (const xAxis of axes) {
    for (const yAxis of axes) {
      if (Math.abs(xAxis.dot(yAxis)) > 0.01) continue;
      const zAxis = new THREE.Vector3().crossVectors(xAxis, yAxis);
      mat.makeBasis(xAxis, yAxis, zAxis);
      group.push(new THREE.Quaternion().setFromRotationMatrix(mat));
    }
  }
  return group; // 24 個正旋轉元素
}
const CUBE_SYMMETRIES = buildCubeSymmetryGroup();

/** 讀取四元數目前朝向世界 +Y 的點數與水平貼合度 */
export function readDieTopFace(quaternion: THREE.Quaternion): { value: number; dot: number } {
  let bestVal = 1;
  let bestDot = -Infinity;
  const tmp = new THREE.Vector3();
  for (const f of FACE_NORMALS) {
    tmp.copy(f.normal).applyQuaternion(quaternion);
    if (tmp.y > bestDot) {
      bestDot = tmp.y;
      bestVal = f.value;
    }
  }
  return { value: bestVal, dot: bestDot };
}

/** 找 qSym 使 qSym·n_target = n_actual，於是 q'(T)=qSim(T)·qSym
    定格時 target 面朝上 */
function findSymmetryPreRotation(targetValue: number, actualValue: number): THREE.Quaternion {
  const nTarget = VALUE_TO_NORMAL.get(targetValue) ?? WORLD_UP;
  const nActual = VALUE_TO_NORMAL.get(actualValue) ?? WORLD_UP;
  const tmp = new THREE.Vector3();
  const candidates: THREE.Quaternion[] = [];
  for (const qSym of CUBE_SYMMETRIES) {
    tmp.copy(nTarget).applyQuaternion(qSym);
    if (tmp.dot(nActual) > 0.999) candidates.push(qSym);
  }
  const pick = candidates[Math.floor(Math.random() * candidates.length)] ?? candidates[0];
  return (pick ?? new THREE.Quaternion()).clone();
}

/* ===== 骰面/接觸陰影 CanvasTexture ===== */
function createDiceFaceTexture(pipCount: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#e7dfd1";
  ctx.fillRect(0, 0, size, size);
  const faceGrad = ctx.createLinearGradient(0, 0, size, size);
  faceGrad.addColorStop(0, "#ffffff");
  faceGrad.addColorStop(0.6, "#fcf8ef");
  faceGrad.addColorStop(1, "#f0e8da");
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.roundRect(14, 14, size - 28, size - 28, 36);
  ctx.fill();
  ctx.strokeStyle = "rgba(42,58,72,0.14)";
  ctx.lineWidth = 4;
  ctx.stroke();
  const L = 70, M = 128, R = 186;
  const layouts: Record<number, [number, number][]> = {
    1: [[M, M]],
    2: [[L, L], [R, R]],
    3: [[L, L], [M, M], [R, R]],
    4: [[L, L], [R, L], [L, R], [R, R]],
    5: [[L, L], [R, L], [M, M], [L, R], [R, R]],
    6: [[L, L], [R, L], [L, M], [R, M], [L, R], [R, R]],
  };
  const isRed = pipCount === 1 || pipCount === 4;
  const radius = pipCount === 1 ? 31 : 21;
  for (const [px, py] of layouts[pipCount] ?? []) {
    ctx.fillStyle = "rgba(0,0,0,0.15)";
    ctx.beginPath();
    ctx.arc(px, py + 2.5, radius + 2, 0, Math.PI * 2);
    ctx.fill();
    const pipGrad = ctx.createRadialGradient(px - radius * 0.25, py - radius * 0.25, radius * 0.1, px, py, radius);
    if (isRed) {
      pipGrad.addColorStop(0, "#f06349");
      pipGrad.addColorStop(0.65, "#d43f28");
      pipGrad.addColorStop(1, "#9e2615");
    } else {
      pipGrad.addColorStop(0, "#3a556a");
      pipGrad.addColorStop(0.65, "#1f3445");
      pipGrad.addColorStop(1, "#101d28");
    }
    ctx.fillStyle = pipGrad;
    ctx.beginPath();
    ctx.arc(px, py, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.beginPath();
    ctx.arc(px - radius * 0.28, py - radius * 0.28, radius * 0.26, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 8, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(18,34,46,0.62)");
  g.addColorStop(0.55, "rgba(18,34,46,0.28)");
  g.addColorStop(1, "rgba(18,34,46,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
const randRange = (min: number, max: number) => min + Math.random() * (max - min);

/* ===== 型別 ===== */
export interface DiceBounceEvent {
  dieIndex: number;
  bounceIndex: number;
  impactSpeed: number;
  volume: number;
  position: { x: number; y: number; z: number };
  time: number;
}
export interface DiceRollResult {
  values: [number, number];
  targetValues: [number, number];
  total: number;
  durationSec: number;
  bounces: [number, number];
  bounceEvents: DiceBounceEvent[];
  verified: boolean;
}
export interface DicePhysicsOptions {
  tileSize?: number;
  sizeRatio?: number;
  floorY?: number;
  landingCenter?: { x: number; z: number };
  arenaHalfSize?: number;
  minDuration?: number;
  maxDuration?: number;
  holdDuration?: number;
  onBounce?: ((ev: DiceBounceEvent) => void) | null;
  onSettled?: ((result: DiceRollResult) => void) | null;
}
interface SimFrame { t: number; p: THREE.Vector3[]; q: THREE.Quaternion[] }
interface SimResult {
  frames: SimFrame[];
  duration: number;
  bounceCounts: [number, number];
  bounceEvents: DiceBounceEvent[];
  validFlat: boolean;
  inBounds: boolean;
}
interface ActiveRoll {
  sim: SimResult;
  targets: [number, number];
  elapsed: number;
  holdDuration: number;
  fadeDuration: number;
  nextBounceIdx: number;
  settledEmitted: boolean;
  resolve: (r: DiceRollResult) => void;
}

/* ===== DicePhysics 主類別 ===== */
export class DicePhysics {
  readonly dieSize: number;
  private parent: THREE.Object3D;
  private floorY: number;
  private landingCenter: { x: number; z: number };
  private throwDir: { x: number; z: number }; // 骰子行進方向（單位向量）
  private arenaHalfSize: number;
  private minDuration: number;
  private maxDuration: number;
  private holdDuration: number;
  private onBounce: ((ev: DiceBounceEvent) => void) | null;
  private onSettled: ((result: DiceRollResult) => void) | null;
  private simDt = 1 / 90;
  private gravity = -34;
  private group: THREE.Group;
  private diceMeshes: THREE.Mesh[] = [];
  private shadowMeshes: THREE.Mesh[] = [];
  private activeRoll: ActiveRoll | null = null;

  constructor(parent: THREE.Object3D, options: DicePhysicsOptions = {}) {
    this.parent = parent;
    const tileSize = options.tileSize ?? 2;
    const sizeRatio = options.sizeRatio ?? 0.4; // 0.4 格寬
    this.dieSize = tileSize * sizeRatio;
    this.floorY = options.floorY ?? 0.55;
    this.landingCenter = {
      x: options.landingCenter?.x ?? 0,
      z: options.landingCenter?.z ?? 0,
    };
    this.throwDir = { x: 0, z: -1 };
    this.arenaHalfSize = options.arenaHalfSize ?? 1.5;
    this.minDuration = options.minDuration ?? 1.15;
    this.maxDuration = options.maxDuration ?? 1.45;
    this.holdDuration = options.holdDuration ?? 0.5;
    this.onBounce = options.onBounce ?? null;
    this.onSettled = options.onSettled ?? null;

    this.group = new THREE.Group();
    this.group.name = "DicePhysicsGroup";
    this.group.visible = false;
    this.parent.add(this.group);

    const dieGeo = new THREE.BoxGeometry(this.dieSize, this.dieSize, this.dieSize);
    const dieMaterials = DICE_FACE_ORDER.map((pip) => new THREE.MeshStandardMaterial({
      map: createDiceFaceTexture(pip),
      roughness: 0.26,
      metalness: 0.05,
      transparent: true,
    }));
    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(this.dieSize * 1.48, this.dieSize * 1.48);
    shadowGeo.rotateX(-Math.PI / 2);

    for (let i = 0; i < 2; i++) {
      const mesh = new THREE.Mesh(dieGeo, dieMaterials);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.group.add(mesh);
      this.diceMeshes.push(mesh);
      const sMesh = new THREE.Mesh(shadowGeo, new THREE.MeshBasicMaterial({
        map: shadowTex, transparent: true, opacity: 0, depthWrite: false,
      }));
      sMesh.position.y = this.floorY + 0.008;
      sMesh.renderOrder = 1;
      this.group.add(sMesh);
      this.shadowMeshes.push(sMesh);
    }
  }

  /** 每擲前設定落點中心與行進方向（角色前方相鄰格） */
  setLanding(center: { x: number; z: number }, throwDir: { x: number; z: number }) {
    this.landingCenter = { ...center };
    const len = Math.hypot(throwDir.x, throwDir.z) || 1;
    this.throwDir = { x: throwDir.x / len, z: throwDir.z / len };
  }

  hide() {
    this.group.visible = false;
  }

  /** rollDice(values): 拋入物理翻滾並精準停在目標點數，
      定格停留＋淡出後 resolve 結果（含 verified 點數核對） */
  rollDice(values: [number, number]): Promise<DiceRollResult> {
    if (this.activeRoll) this.finishActiveRoll(true);
    const targets: [number, number] = [
      clamp(Math.round(values[0]), 1, 6),
      clamp(Math.round(values[1]), 1, 6),
    ];
    const sim = this.simulateControlledThrow(targets);
    this.group.visible = true;
    for (let i = 0; i < 2; i++) {
      const mesh = this.diceMeshes[i]!;
      mesh.visible = true;
      mesh.scale.setScalar(1);
      (mesh.material as THREE.Material[]).forEach((m) => { m.opacity = 1; });
      this.shadowMeshes[i]!.visible = true;
    }
    this.applySimulatedFrame(sim, 0);
    return new Promise<DiceRollResult>((resolve) => {
      this.activeRoll = {
        sim, targets, elapsed: 0,
        holdDuration: this.holdDuration,
        fadeDuration: 0.18,
        nextBounceIdx: 0,
        settledEmitted: false,
        resolve,
      };
    });
  }

  /** 每幀於主渲染迴圈呼叫 update(dt) 推進播放與彈跳回呼 */
  update(dt: number) {
    const r = this.activeRoll;
    if (!r) return;
    r.elapsed += dt;
    const { sim, holdDuration, fadeDuration } = r;
    const activeDur = sim.duration;
    while (r.nextBounceIdx < sim.bounceEvents.length
      && sim.bounceEvents[r.nextBounceIdx]!.time <= r.elapsed) {
      const ev = sim.bounceEvents[r.nextBounceIdx++]!;
      this.onBounce?.({ ...ev });
    }
    if (r.elapsed < activeDur) {
      this.applySimulatedFrame(sim, r.elapsed);
    } else if (r.elapsed < activeDur + holdDuration) {
      this.applySimulatedFrame(sim, activeDur);
      if (!r.settledEmitted) {
        r.settledEmitted = true;
        this.onSettled?.(this.buildResultPayload(r));
      }
    } else if (r.elapsed < activeDur + holdDuration + fadeDuration) {
      this.applySimulatedFrame(sim, activeDur);
      const ft = clamp((r.elapsed - activeDur - holdDuration) / fadeDuration, 0, 1);
      const sc = Math.max(0.001, 1 - ft);
      for (let i = 0; i < 2; i++) {
        this.diceMeshes[i]!.scale.setScalar(sc);
        (this.diceMeshes[i]!.material as THREE.Material[]).forEach((m) => { m.opacity = 1 - ft; });
        (this.shadowMeshes[i]!.material as THREE.MeshBasicMaterial).opacity = (1 - ft) * 0.55;
      }
    } else {
      this.finishActiveRoll(false);
    }
  }

  /** 驗證用：跑一次真實物理預模擬並核對定格點數（不播放） */
  verifySingleSimulation(targetPair: [number, number]) {
    const sim = this.simulateControlledThrow(targetPair);
    const lastFrame = sim.frames[sim.frames.length - 1]!;
    const read0 = readDieTopFace(lastFrame.q[0]!);
    const read1 = readDieTopFace(lastFrame.q[1]!);
    return {
      targetValues: [...targetPair] as [number, number],
      actualValues: [read0.value, read1.value] as [number, number],
      matched: read0.value === targetPair[0] && read1.value === targetPair[1],
      durationSec: Number(sim.duration.toFixed(3)),
      bounces: [...sim.bounceCounts] as [number, number],
      dots: [Number(read0.dot.toFixed(4)), Number(read1.dot.toFixed(4))],
      inBounds: sim.inBounds,
      validFlat: sim.validFlat,
    };
  }

  dispose() {
    this.parent.remove(this.group);
    this.group.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose();
        const ms = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of ms) {
          const sm = m as THREE.MeshStandardMaterial;
          sm.map?.dispose();
          m.dispose();
        }
      }
    });
  }

  /* ===== 內部：cannon-es 預模擬＋對稱預旋轉控點 ===== */
  private simulateControlledThrow(targetValues: [number, number]): SimResult {
    // 起拋方向 = 行進方向反側（角色後方），往前方相鄰格拋
    const dirX = -this.throwDir.x;
    const dirZ = -this.throwDir.z;
    const basis = {
      cx: this.landingCenter.x, cz: this.landingCenter.z,
      dirX, dirZ, perpX: -dirZ, perpZ: dirX,
    };
    let bestSim: SimResult | null = null;
    let bestScore = -Infinity;
    for (let attempt = 0; attempt < 12; attempt++) {
      const candidate = this.runSingleCannonRoll(basis);
      const durOk = candidate.duration >= this.minDuration && candidate.duration <= this.maxDuration;
      const b0Ok = candidate.bounceCounts[0] >= 2 && candidate.bounceCounts[0] <= 3;
      const b1Ok = candidate.bounceCounts[1] >= 2 && candidate.bounceCounts[1] <= 3;
      if (candidate.validFlat && candidate.inBounds && durOk && b0Ok && b1Ok) {
        bestSim = candidate;
        break;
      }
      let score = 0;
      if (candidate.validFlat) score += 100;
      if (candidate.inBounds) score += 40;
      if (b0Ok) score += 25;
      if (b1Ok) score += 25;
      const midDur = (this.minDuration + this.maxDuration) * 0.5;
      score -= Math.abs(candidate.duration - midDur) * 30;
      if (score > bestScore) {
        bestScore = score;
        bestSim = candidate;
      }
    }
    const sim = bestSim!;
    // 立方體對稱預旋轉：物理等價於起拋前擺好初始朝向
    const lastFrame = sim.frames[sim.frames.length - 1]!;
    const qSyms = [0, 1].map((i) => {
      const actual = readDieTopFace(lastFrame.q[i]!).value;
      return findSymmetryPreRotation(targetValues[i]!, actual);
    });
    // 終態微平齊校正（修正 <0.5° 殘餘微傾，不改變面朝向）
    const levelFix = [0, 1].map((i) => {
      const qAligned = lastFrame.q[i]!.clone().multiply(qSyms[i]!);
      const upLocal = (VALUE_TO_NORMAL.get(targetValues[i]!) ?? WORLD_UP)
        .clone().applyQuaternion(qAligned);
      return new THREE.Quaternion().setFromUnitVectors(upLocal.normalize(), WORLD_UP);
    });
    const totalFrames = sim.frames.length;
    const smoothStart = Math.max(0, totalFrames - 10);
    for (let f = 0; f < totalFrames; f++) {
      const frame = sim.frames[f]!;
      for (let i = 0; i < 2; i++) {
        frame.q[i]!.multiply(qSyms[i]!);
        if (f >= smoothStart) {
          const alpha = (f - smoothStart) / Math.max(1, totalFrames - 1 - smoothStart);
          const qFix = new THREE.Quaternion()
            .slerpQuaternions(new THREE.Quaternion(), levelFix[i]!, alpha);
          frame.q[i]!.premultiply(qFix).normalize();
        }
      }
    }
    // 時長夾回 [min,max]（備選軌跡微調時間映射 <8%）
    const clampedDuration = clamp(sim.duration, this.minDuration, this.maxDuration);
    const timeRatio = clampedDuration / sim.duration;
    if (Math.abs(timeRatio - 1) > 0.001) {
      sim.duration = clampedDuration;
      for (const fr of sim.frames) fr.t *= timeRatio;
      for (const ev of sim.bounceEvents) ev.time *= timeRatio;
    }
    // 彈跳音量嚴格遞減
    const lastVol = [1.2, 1.2];
    for (const ev of sim.bounceEvents) {
      const rawVol = clamp(ev.impactSpeed / 16.5, 0.14, 1.0);
      const decVol = Math.min(rawVol, lastVol[ev.dieIndex]! * 0.64);
      ev.volume = Number(clamp(decVol, 0.1, 1.0).toFixed(3));
      lastVol[ev.dieIndex] = ev.volume;
    }
    return sim;
  }

  private runSingleCannonRoll(basis: {
    cx: number; cz: number; dirX: number; dirZ: number; perpX: number; perpZ: number;
  }): SimResult {
    const hs = this.dieSize * 0.5;
    const world = new CANNON.World();
    world.gravity.set(0, this.gravity, 0);
    world.broadphase = new CANNON.NaiveBroadphase();
    (world.solver as CANNON.GSSolver).iterations = 10;
    world.allowSleep = false;

    const floorMat = new CANNON.Material("tileFloor");
    const diceMat = new CANNON.Material("diceBody");
    world.addContactMaterial(new CANNON.ContactMaterial(floorMat, diceMat, {
      restitution: randRange(0.4, 0.46),
      friction: randRange(0.44, 0.54),
    }));
    world.addContactMaterial(new CANNON.ContactMaterial(diceMat, diceMat, {
      restitution: 0.4,
      friction: 0.32,
    }));

    const groundBody = new CANNON.Body({ mass: 0, material: floorMat });
    groundBody.addShape(new CANNON.Plane());
    groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    groundBody.position.set(0, this.floorY, 0);
    world.addBody(groundBody);

    const boxShape = new CANNON.Box(new CANNON.Vec3(hs, hs, hs));
    const bodies: CANNON.Body[] = [];
    const bounceCounts: [number, number] = [0, 0];
    const lastBounceTime = [-1, -1];
    const bounceEvents: DiceBounceEvent[] = [];
    let simTime = 0;

    // 格面尺度拋入：角色後方約 1.7 格起拋、落前方相鄰格
    const throwDist = randRange(3.3, 4.1);
    const flightToCenter = randRange(0.42, 0.5);

    for (let i = 0; i < 2; i++) {
      const lateral = (i === 0 ? -1 : 1) * randRange(0.45, 0.65);
      const depthJitter = (i === 0 ? -0.25 : 0.25) + randRange(-0.12, 0.12);
      const startX = basis.cx + basis.dirX * (throwDist + depthJitter) + basis.perpX * lateral;
      const startZ = basis.cz + basis.dirZ * (throwDist + depthJitter) + basis.perpZ * lateral;
      const startY = this.floorY + randRange(2.0, 2.5) + i * 0.22;
      // 第一落點略偏落點中心後段，彈跳滾動後停在中心附近
      const aimX = basis.cx + basis.dirX * randRange(0.15, 0.5) + basis.perpX * (lateral * 0.8);
      const aimZ = basis.cz + basis.dirZ * randRange(0.15, 0.5) + basis.perpZ * (lateral * 0.8);
      const vx = (aimX - startX) / flightToCenter;
      const vz = (aimZ - startZ) / flightToCenter;
      const vy = randRange(0.4, 1.2);

      const body = new CANNON.Body({
        mass: 1.0, material: diceMat, linearDamping: 0.22, angularDamping: 0.36,
      });
      body.addShape(boxShape);
      body.position.set(startX, startY, startZ);
      body.velocity.set(vx, vy, vz);
      body.angularVelocity.set(
        (Math.random() < 0.5 ? -1 : 1) * randRange(7.0, 12.0),
        (Math.random() < 0.5 ? -1 : 1) * randRange(4.0, 8.5),
        (Math.random() < 0.5 ? -1 : 1) * randRange(7.0, 12.0),
      );
      body.quaternion.setFromEuler(
        randRange(0, Math.PI * 2), randRange(0, Math.PI * 2), randRange(0, Math.PI * 2),
      );
      const dieIdx = i;
      body.addEventListener("collide", (ev: { body: CANNON.Body; contact: CANNON.ContactEquation }) => {
        if (ev.body !== groundBody) return;
        const impact = Math.abs(ev.contact.getImpactVelocityAlongNormal());
        if (impact < 2.4) return;
        if (simTime - lastBounceTime[dieIdx]! < 0.145) return;
        lastBounceTime[dieIdx] = simTime;
        bounceCounts[dieIdx] = (bounceCounts[dieIdx] ?? 0) + 1;
        bounceEvents.push({
          dieIndex: dieIdx,
          bounceIndex: bounceCounts[dieIdx]!,
          impactSpeed: Number(impact.toFixed(2)),
          volume: 1.0,
          position: {
            x: Number(body.position.x.toFixed(2)),
            y: Number(body.position.y.toFixed(2)),
            z: Number(body.position.z.toFixed(2)),
          },
          time: simTime,
        });
      });
      world.addBody(body);
      bodies.push(body);
    }

    const frames: SimFrame[] = [];
    const maxSimSec = 1.8;
    const totalSteps = Math.ceil(maxSimSec / this.simDt);
    let settledSteps = 0;
    let settledAt: number | null = null;
    const recordFrame = (t: number) => {
      frames.push({
        t,
        p: bodies.map((b) => new THREE.Vector3(b.position.x, b.position.y, b.position.z)),
        q: bodies.map((b) => new THREE.Quaternion(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w)),
      });
    };
    recordFrame(0);
    for (let step = 1; step <= totalSteps; step++) {
      simTime = step * this.simDt;
      world.step(this.simDt);
      recordFrame(simTime);
      if (simTime >= 0.82) {
        const ramp = clamp((simTime - 0.82) / 0.45, 0, 1);
        for (const b of bodies) {
          b.linearDamping = 0.24 + ramp * 0.62;
          b.angularDamping = 0.3 + ramp * 0.66;
        }
        const speed0 = bodies[0]!.velocity.length() + bodies[0]!.angularVelocity.length() * hs;
        const speed1 = bodies[1]!.velocity.length() + bodies[1]!.angularVelocity.length() * hs;
        const onFloor0 = Math.abs(bodies[0]!.position.y - (this.floorY + hs)) < 0.06;
        const onFloor1 = Math.abs(bodies[1]!.position.y - (this.floorY + hs)) < 0.06;
        if (onFloor0 && onFloor1 && speed0 < 0.3 && speed1 < 0.3) {
          settledSteps++;
          if (settledSteps >= 10 && simTime >= this.minDuration) {
            settledAt = simTime;
            break;
          }
        } else {
          settledSteps = 0;
        }
      }
    }

    const finalDuration = settledAt ?? simTime;
    const last = frames[frames.length - 1]!;
    const read0 = readDieTopFace(last.q[0]!);
    const read1 = readDieTopFace(last.q[1]!);
    const flat0 = read0.dot > 0.985 && Math.abs(last.p[0]!.y - (this.floorY + hs)) < 0.08;
    const flat1 = read1.dot > 0.985 && Math.abs(last.p[1]!.y - (this.floorY + hs)) < 0.08;
    const distBetween = last.p[0]!.distanceTo(last.p[1]!);
    const inArena = (p: THREE.Vector3) =>
      Math.abs(p.x - basis.cx) <= this.arenaHalfSize
      && Math.abs(p.z - basis.cz) <= this.arenaHalfSize;
    bounceEvents.sort((a, b) => a.time - b.time);
    return {
      frames,
      duration: finalDuration,
      bounceCounts,
      bounceEvents,
      validFlat: flat0 && flat1 && distBetween > this.dieSize * 0.95,
      inBounds: inArena(last.p[0]!) && inArena(last.p[1]!),
    };
  }

  private applySimulatedFrame(sim: SimResult, t: number) {
    const frames = sim.frames;
    const clampedT = clamp(t, 0, sim.duration);
    const maxIdx = frames.length - 1;
    const exactIdx = (clampedT / sim.duration) * maxIdx;
    const idx0 = Math.min(maxIdx, Math.floor(exactIdx));
    const idx1 = Math.min(maxIdx, idx0 + 1);
    const alpha = exactIdx - idx0;
    const f0 = frames[idx0]!;
    const f1 = frames[idx1]!;
    const hs = this.dieSize * 0.5;
    for (let i = 0; i < 2; i++) {
      const mesh = this.diceMeshes[i]!;
      mesh.position.lerpVectors(f0.p[i]!, f1.p[i]!, alpha);
      mesh.quaternion.slerpQuaternions(f0.q[i]!, f1.q[i]!, alpha);
      const heightAboveFloor = Math.max(0, mesh.position.y - (this.floorY + hs));
      const heightNorm = clamp(heightAboveFloor / 2.8, 0, 1);
      const sMesh = this.shadowMeshes[i]!;
      sMesh.position.set(mesh.position.x, this.floorY + 0.008, mesh.position.z);
      const shadowScale = 0.86 + heightNorm * 0.58;
      sMesh.scale.set(shadowScale, 1, shadowScale);
      (sMesh.material as THREE.MeshBasicMaterial).opacity =
        clamp(0.62 * Math.pow(1 - heightNorm, 1.35), 0.04, 0.62);
    }
  }

  private buildResultPayload(r: ActiveRoll): DiceRollResult {
    const actual0 = readDieTopFace(this.diceMeshes[0]!.quaternion);
    const actual1 = readDieTopFace(this.diceMeshes[1]!.quaternion);
    const actualValues: [number, number] = [actual0.value, actual1.value];
    return {
      values: actualValues,
      targetValues: [...r.targets] as [number, number],
      total: actualValues[0] + actualValues[1],
      durationSec: Number(r.sim.duration.toFixed(3)),
      bounces: [...r.sim.bounceCounts] as [number, number],
      bounceEvents: r.sim.bounceEvents.map((e) => ({ ...e })),
      verified: actualValues[0] === r.targets[0] && actualValues[1] === r.targets[1],
    };
  }

  private finishActiveRoll(interrupted: boolean) {
    const r = this.activeRoll;
    if (!r) return;
    this.applySimulatedFrame(r.sim, r.sim.duration);
    const payload = this.buildResultPayload(r);
    if (r.fadeDuration > 0 || interrupted) this.group.visible = false;
    const done = r.resolve;
    this.activeRoll = null;
    done(payload);
  }
}
