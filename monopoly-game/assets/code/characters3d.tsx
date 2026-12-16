/* characters3d.tsx — 地產大亨棋子人物模組（素材包 v5）
   介面固定：createCharacter(index, baseColor) 回傳 CharacterRig
   { group, body, shadow }；createPawnCharacter(index, baseColor, style)
   棋子只保留 Lovely 粉絲版（通用棋子已移除）
   粉絲版棋子。index 為人物索引 0–8，baseColor 為玩家色（底座色）。

   ⚠️ 版權與使用聲明 (Disclaimer & License)
   * 'lovely' 人物組為 TWICE 官方角色 LOVELYS 之粉絲二次創作
     （Fanart），非官方資產；建模為自製程式碼（幾何拼裝），
     不含任何第三方模型檔或官方圖像。
   * 所有角色設計、名稱與原始智慧財產權均歸 JYP Entertainment
     及相關版權方所有。
   * 本模組僅供個人學習、非商業性質之粉絲專案（如網頁展示、
     非營利同人遊戲、動畫練習）使用（CC BY-NC 4.0
     姓名標示-非商業性）。
   * 嚴禁將本模組或其衍生之實體/數位產物用於任何商業販售、
     募資或營利行為。 */
import * as THREE from "three";

const matCache = new Map<string, THREE.MeshStandardMaterial>();
function mat(color: string, rough = 0.85): THREE.MeshStandardMaterial {
  const key = `${color}|${rough}`;
  let m = matCache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0, flatShading: true });
    matCache.set(key, m);
  }
  return m;
}
function cyl(rt: number, rb: number, h: number, seg: number, color: string, x = 0, y = 0, z = 0): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(color));
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/* ===== 棋子渲染介面 createCharacter(index, baseColor) =====
   真 3D 人物（使用者要求整個 3D、不要紙片立牌），比例照官方
   實體絨毛正面圖修正（2026-12-16 依九隻實體圖，
   「你的好奇怪」後重做）：頭寬大於頭高（寬高比約 1:0.84、
   頭寬約身高 55%）、白色心形臉短而寬（寬約頭寬 70%、下巴
   尖點短）、愛心耳定版（耳寬約頭寬 59–60%、耳心 x=±0.36、平面內外傾約 25°、尖端沒入頭套、凹口加深）、身體
   短而寬（頭身比約 1:0.9）白上衣寬鬆＋深藍領口/下擺滾邊＋
   胸前小字標、短粗手腳（角色色）、眼睛在臉上半部間距寬、
   全員睜大眼小嘴（照實體，非介紹卡表情）、圓潤霧面絨毛感。
   九隻只差顏色：0 Navely 天空藍、1 Jeongvely 淺綠、2 Movely
   粉紅、3 Savely 紫、4 Jively 黃、5 Mively 薄荷、6 Davely 白、
   7 Chaengvely 紅、8 Tzuvely 深藍。
   大廳選圖維持 Lovely 真圖頭像，棋子用 3D。 */
export interface CharacterRig {
  group: THREE.Group;
  /** 身體組（待機呼吸搖擺/開心跳傾斜作用於此） */
  body: THREE.Group;
  /** 貼地柔影（跳步時留在地面縮小變淡） */
  shadow: THREE.Mesh;
}

type EyeStyle = "open" | "happy" | "sleepy" | "wink" | "teary";
type MouthStyle = "heart" | "open" | "smile" | "pout";
interface LovelySpec {
  color: string;
  iris: string;
  eyes: EyeStyle;
  mouth: MouthStyle;
  blush: string;
}
/* 表情照官方介紹卡：Navely 紫眼愛心嘴、Jeongvely 閉眼開口笑、
   Movely 藍眼、Savely 含淚撇嘴、Jively 綠眼眨眼、Mively 安睡、
   Davely 紅眼、Chaengvely/Tzuvely 閉眼開口笑 */
const LOVELY_SPECS: LovelySpec[] = [
  { color: "#63c7ee", iris: "#7b4bb7", eyes: "open", mouth: "heart", blush: "#ffd3de" }, // 0 Navely
  { color: "#b5e048", iris: "#3a5f2a", eyes: "happy", mouth: "open", blush: "#ffd9c4" }, // 1 Jeongvely
  { color: "#ff8fab", iris: "#2b7fd4", eyes: "open", mouth: "smile", blush: "#ffd3de" }, // 2 Movely
  { color: "#b79ced", iris: "#4a7fd6", eyes: "teary", mouth: "pout", blush: "#ffd3de" }, // 3 Savely
  { color: "#ffb52e", iris: "#1d9e6b", eyes: "wink", mouth: "smile", blush: "#ffd9c4" }, // 4 Jively
  { color: "#6fe0cb", iris: "#2a7f76", eyes: "sleepy", mouth: "smile", blush: "#ffd3de" }, // 5 Mively
  { color: "#f3ead9", iris: "#d64560", eyes: "open", mouth: "open", blush: "#ffd3de" }, // 6 Davely
  { color: "#f43b3b", iris: "#7a1f1f", eyes: "happy", mouth: "open", blush: "#ffd9c4" }, // 7 Chaengvely
  { color: "#1668d8", iris: "#1d3a6e", eyes: "happy", mouth: "open", blush: "#ffd3de" }, // 8 Tzuvely
];

/* 平滑絨毛材質（人物不用 flatShading 積木面） */
const smatCache = new Map<string, THREE.MeshStandardMaterial>();
function smat(color: string, rough = 0.94): THREE.MeshStandardMaterial {
  const key = `${color}|${rough}`;
  let m = smatCache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 });
    smatCache.set(key, m);
  }
  return m;
}
function sell(r: number, color: string, x: number, y: number, z: number,
  sx = 1, sy = 1, sz = 1, rough = 0.94): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), smat(color, rough));
  m.position.set(x, y, z);
  m.scale.set(sx, sy, sz);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/* 愛心形狀（寬高皆 1、尖端朝下、中央凹口）：耳朵與臉共用 */
function heartShape(): THREE.Shape {
  // 胖愛心：寬 1.16、高 1.02，兩側圓鼓、下巴尖點短而圓（實體臉型）
  const s = new THREE.Shape();
  s.moveTo(0, -0.5);
  s.bezierCurveTo(-0.3, -0.34, -0.6, -0.18, -0.56, 0.14);
  s.bezierCurveTo(-0.54, 0.38, -0.36, 0.52, -0.2, 0.5);
  s.bezierCurveTo(-0.09, 0.46, -0.02, 0.38, 0, 0.3);
  s.bezierCurveTo(0.02, 0.38, 0.09, 0.46, 0.2, 0.5);
  s.bezierCurveTo(0.36, 0.52, 0.54, 0.38, 0.56, 0.14);
  s.bezierCurveTo(0.6, -0.18, 0.3, -0.34, 0, -0.5);
  return s;
}
const heartGeoCache = new Map<string, THREE.ExtrudeGeometry>();
function heartMesh(w: number, h: number, depth: number, bevel: number, color: string): THREE.Mesh {
  const key = `${w}|${h}|${depth}|${bevel}`;
  let geo = heartGeoCache.get(key);
  if (!geo) {
    geo = new THREE.ExtrudeGeometry(heartShape(), {
      depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * 0.9,
      bevelSegments: 3, curveSegments: 24,
    });
    geo.scale(w, h, 1);
    geo.translate(0, 0, -depth / 2);
    heartGeoCache.set(key, geo);
  }
  const m = new THREE.Mesh(geo, smat(color, 0.96));
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/* 絨毛枕頭心形（愛心耳專用）：擠出心形正面是平的、倒角段數再多
   邊緣還是切面感（真機回報「方塊感」）。改枕頭幾何：心形輪廓
   約 170 點逐層往前後縮，截面走超橢圓（s^2.4+|t|^2.4=1）——正面
   鼓起、邊緣圓滾收邊、無平面無稜線；索引幾何＋平滑法線，
   材質加 sheen 絨毛光。指數由 3.5 降到 2.4：舊版正面太滿太厚，
   俯角看雙圓弧與凹口糊成一坨；2.4 讓耳面鼓得圓、邊緣收得薄，
   凹口在俯角下仍留得住。 */
/* 愛心耳專用輪廓：左右完全鏡像、軸線垂直。對照官方實體圖
   （2026-12-16 實機對照圖）：凹口深而開（凹口底約在耳高
   70% 處、雙圓弧頂到凹口底落差約耳高三成）、雙圓弧飽滿
   圓鼓、下半收窄成尖端埋進頭套。凹口加深加寬是關鍵：
   枕頭幾何往中心縮時凹口才不會糊成一條縫，遊戲俯角下
   雙圓弧＋凹口仍讀得出愛心。 */
function earHeartShape(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, -0.54);
  s.bezierCurveTo(-0.34, -0.38, -0.64, -0.14, -0.6, 0.18);
  s.bezierCurveTo(-0.57, 0.46, -0.4, 0.58, -0.24, 0.55);
  s.bezierCurveTo(-0.13, 0.52, -0.05, 0.38, 0, 0.24);
  s.bezierCurveTo(0.05, 0.38, 0.13, 0.52, 0.24, 0.55);
  s.bezierCurveTo(0.4, 0.58, 0.57, 0.46, 0.6, 0.18);
  s.bezierCurveTo(0.64, -0.14, 0.34, -0.38, 0, -0.54);
  return s;
}
let plushHeartGeo: THREE.BufferGeometry | null = null;
const plushMatCache = new Map<string, THREE.MeshPhysicalMaterial>();
function plushHeartMesh(w: number, h: number, thickness: number, color: string): THREE.Mesh {
  if (!plushHeartGeo) {
    const raw = earHeartShape().getPoints(28); // 每段貝茲 28 點，輪廓共約 170 點
    const pts: { x: number; y: number }[] = [];
    for (const p of raw) {
      const last = pts[pts.length - 1];
      if (!last || Math.hypot(p.x - last.x, p.y - last.y) > 1e-6) pts.push({ x: p.x, y: p.y });
    }
    if (pts.length > 1) {
      const first = pts[0]!, last = pts[pts.length - 1]!;
      if (Math.hypot(first.x - last.x, first.y - last.y) < 1e-6) pts.pop();
    }
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
    const minX = Math.min(...xs), maxX = Math.max(...xs);
    const minY = Math.min(...ys), maxY = Math.max(...ys);
    const outline = pts.map((p) => ({
      x: ((p.x - (minX + maxX) / 2) / (maxX - minX)) * w,
      y: ((p.y - (minY + maxY) / 2) / (maxY - minY)) * h,
    }));
    const N = outline.length;
    const LAYERS = 27; // 前後共 27 層，極點附近加密
    const pos: number[] = [];
    for (let j = 0; j < LAYERS; j++) {
      const u = -Math.PI / 2 + (Math.PI * j) / (LAYERS - 1);
      const t = Math.sin(u) * 0.985; // 不到極點，極點另加扇形頂點
      const s = Math.pow(1 - Math.pow(Math.abs(t), 2.4), 1 / 2.4);
      const z = (t * thickness) / 2;
      for (const p of outline) pos.push(p.x * s, p.y * s, z);
    }
    const backPole = pos.length / 3;
    pos.push(0, 0, -thickness / 2);
    const frontPole = pos.length / 3;
    pos.push(0, 0, thickness / 2);
    const idx: number[] = [];
    const at = (j: number, i: number) => j * N + ((i % N) + N) % N;
    for (let j = 0; j < LAYERS - 1; j++) {
      for (let i = 0; i < N; i++) {
        // 輪廓為順時針（自 +z 看），繞序取外法線
        idx.push(at(j, i), at(j + 1, i), at(j, i + 1));
        idx.push(at(j, i + 1), at(j + 1, i), at(j + 1, i + 1));
      }
    }
    for (let i = 0; i < N; i++) {
      idx.push(at(0, i), at(0, i + 1), backPole);
      idx.push(at(LAYERS - 1, i), frontPole, at(LAYERS - 1, i + 1));
    }
    plushHeartGeo = new THREE.BufferGeometry();
    plushHeartGeo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    plushHeartGeo.setIndex(idx);
    plushHeartGeo.computeVertexNormals();
  }
  let mat = plushMatCache.get(color);
  if (!mat) {
    mat = new THREE.MeshPhysicalMaterial({
      color, roughness: 0.96, metalness: 0,
      sheen: 0.7, sheenRoughness: 0.85, sheenColor: new THREE.Color(color).lerp(new THREE.Color("#ffffff"), 0.55),
    });
    plushMatCache.set(color, mat);
  }
  const m = new THREE.Mesh(plushHeartGeo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/* 頭部橢球（與 createCharacter 的頭 sell 同參數）：臉與五官都貼這張曲面，
   不再用平面板——平面心形板邊緣比頭面凸出約 0.11，像貼了塊板子。 */
const HEAD = { cy: 1.13, rx: 0.5, ry: 0.42, rz: 0.39 };
/** 頭面在 (x, y) 的 z 與外法線（橢球面） */
function headSurface(x: number, y: number): { z: number; normal: THREE.Vector3 } {
  const dy = y - HEAD.cy;
  const k = Math.max(0, 1 - (x / HEAD.rx) ** 2 - (dy / HEAD.ry) ** 2);
  const z = HEAD.rz * Math.sqrt(k);
  const normal = new THREE.Vector3(
    x / HEAD.rx ** 2, dy / HEAD.ry ** 2, z / HEAD.rz ** 2,
  ).normalize();
  return { z, normal };
}
/** 棋子一律 Lovely 粉絲版（通用棋子已移除，2026-12-16） */
export function createPawnCharacter(index: number, baseColor: string): CharacterRig {
  return createCharacter(index, baseColor);
}

/** 釋放人物模組材質/幾何快取（空間卸載時呼叫）。 */
export function disposeCharacterCaches(): void {
  smatCache.forEach((m) => m.dispose());
  smatCache.clear();
  heartGeoCache.forEach((g) => g.dispose());
  heartGeoCache.clear();
  plushMatCache.forEach((m) => m.dispose());
  plushMatCache.clear();
  plushHeartGeo?.dispose();
  plushHeartGeo = null;
  curvedFaceGeo?.dispose();
  curvedFaceGeo = null;
}
