/* characters3d.tsx — 地產大亨棋子人物模組（素材包 v5）
   介面固定：createCharacter(index, baseColor) 回傳 CharacterRig
   { group, body, shadow }；createPawnCharacter(index, baseColor, style)
   依 style 選人物組：'generic' 通用棋子（預設）／'lovely' Lovely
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
     募資或營利行為。'generic' 人物組為原創通用設計。 */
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
/** 把五官組（局部座標、面朝 +z）貼到頭面：位置在曲面上、朝向沿法線 */
function placeOnFace(g: THREE.Group, x: number, y: number, lift: number): THREE.Group {
  const { z, normal } = headSurface(x, y);
  g.position.set(x, y, z).addScaledVector(normal, lift);
  g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
  return g;
}

/* 白色心形臉：細格網裁出心形、每點投影到頭部橢球面，僅高出頭面 0.008
   （邊緣與頭套齊平、無板邊，側面輪廓連續）。幾何共用一份。 */
let curvedFaceGeo: THREE.BufferGeometry | null = null;
function curvedFaceMesh(): THREE.Mesh {
  if (!curvedFaceGeo) {
    const W = 0.58, H = 0.44; // 與原臉同寬高，比例不動
    const outline = heartShape().getPoints(96)
      .map((p) => ({ x: p.x * W, y: p.y * H }));
    const inside = (x: number, y: number) => {
      let hit = false;
      for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
        const a = outline[i]!, b = outline[j]!;
        if ((a.y > y) !== (b.y > y) && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) hit = !hit;
      }
      return hit;
    };
    const NX = 150, NY = 100, X0 = -0.36, X1 = 0.36, Y0 = -0.235, Y1 = 0.24;
    const pos: number[] = [];
    for (let j = 0; j <= NY; j++) {
      for (let i = 0; i <= NX; i++) {
        const x = X0 + ((X1 - X0) * i) / NX;
        const dy = Y0 + ((Y1 - Y0) * j) / NY;
        const { z, normal } = headSurface(x, HEAD.cy + dy);
        // 沿法線抬 0.008：貼合不 z-fight，邊緣仍與頭套齊平
        pos.push(x + normal.x * 0.008, HEAD.cy + dy + normal.y * 0.008, z + normal.z * 0.008);
      }
    }
    const idx: number[] = [];
    const at = (i: number, j: number) => j * (NX + 1) + i;
    for (let j = 0; j < NY; j++) {
      for (let i = 0; i < NX; i++) {
        const cx = X0 + ((X1 - X0) * (i + 0.5)) / NX;
        const cy = Y0 + ((Y1 - Y0) * (j + 0.5)) / NY;
        if (!inside(cx, cy)) continue;
        idx.push(at(i, j), at(i + 1, j), at(i, j + 1), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1));
      }
    }
    curvedFaceGeo = new THREE.BufferGeometry();
    curvedFaceGeo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    curvedFaceGeo.setIndex(idx);
    curvedFaceGeo.computeVertexNormals();
  }
  const m = new THREE.Mesh(curvedFaceGeo, smat("#ffffff", 0.96));
  m.castShadow = false; // 貼面不投板影
  m.receiveShadow = true;
  return m;
}

/* 眼睛：大圓亮眼（虹膜＋瞳孔＋雙高光＋上眼線）/閉眼弧線/眨眼/含淚 */
function lovelyEye(spec: LovelySpec, side: -1 | 1): THREE.Group {
  const g = new THREE.Group();
  const closedArc = (happy: boolean) => {
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(0.078, 0.02, 8, 20, Math.PI), smat("#3a2a33", 0.5));
    arc.position.set(0, happy ? -0.02 : 0.045, 0);
    if (!happy) arc.rotation.z = Math.PI; // ∪ 安睡閉眼
    arc.scale.set(1, 0.82, 1);
    g.add(arc);
    if (!happy) {
      // 睫毛小斜線（Mively 安睡感）
      [-0.05, 0, 0.05].forEach((dx) => {
        const lash = new THREE.Mesh(
          new THREE.CylinderGeometry(0.008, 0.008, 0.05, 5), smat("#3a2a33", 0.5));
        lash.position.set(dx, -0.055, 0);
        lash.rotation.z = dx * 6;
        g.add(lash);
      });
    }
  };
  if (spec.eyes === "happy") closedArc(true);
  else if (spec.eyes === "sleepy") closedArc(false);
  else if (spec.eyes === "wink" && side === 1) closedArc(true);
  else {
    // 睜眼：深棕大圓眼＋雙高光（實體眼寬約頭寬 17%），局部座標面朝 +z
    g.add(sell(0.086, "#ffffff", 0, 0, -0.016, 1, 1.24, 0.42, 0.4));
    g.add(sell(0.076, spec.iris, 0, 0, 0, 1, 1.26, 0.45, 0.35));
    g.add(sell(0.044, "#1d1418", 0, -0.006, 0.02, 1, 1.26, 0.5, 0.3));
    g.add(sell(0.023, "#ffffff", -0.024, 0.04, 0.042, 1, 1, 0.5, 0.25));
    g.add(sell(0.011, "#ffffff", 0.026, -0.038, 0.042, 1, 1, 0.5, 0.25));
    // 上眼線弧
    const lash = new THREE.Mesh(
      new THREE.TorusGeometry(0.082, 0.013, 8, 20, Math.PI), smat("#3a2a33", 0.6));
    lash.position.set(0, 0.01, 0.016);
    lash.scale.set(1, 1.2, 1);
    g.add(lash);
    if (spec.eyes === "teary") {
      // Savely 含淚：眼眶水光＋外側淚滴
      g.add(sell(0.03, "#bfe3ff", 0, -0.085, 0.01, 1.5, 0.6, 0.5, 0.2));
      g.add(sell(0.032, "#7fc4f5", side * 0.1, -0.13, -0.01, 0.8, 1.35, 0.6, 0.2));
    }
  }
  // 貼到臉曲面：眼睛在臉上半部，朝向沿頭面法線
  return placeOnFace(g, side * 0.2, 1.24, 0.012);
}

/* 嘴巴：愛心嘴/開口笑（半圓＋舌頭）/微笑弧/小撇嘴 */
function lovelyMouth(spec: LovelySpec): THREE.Group {
  const g = new THREE.Group();
  if (spec.mouth === "heart") {
    const heart = heartMesh(0.085, 0.08, 0.025, 0.015, "#ef5b7f");
    heart.position.set(0, 0.01, 0);
    g.add(heart);
  } else if (spec.mouth === "open") {
    const mouth = new THREE.Mesh(
      new THREE.CircleGeometry(0.042, 24, Math.PI, Math.PI),
      new THREE.MeshStandardMaterial({ color: "#b83a4e", roughness: 0.5, side: THREE.DoubleSide }));
    mouth.position.set(0, 0.02, 0);
    mouth.scale.set(1.3, 1.05, 1);
    g.add(mouth);
    const tongue = new THREE.Mesh(
      new THREE.CircleGeometry(0.026, 20, Math.PI, Math.PI),
      new THREE.MeshStandardMaterial({ color: "#ff9eb5", roughness: 0.55, side: THREE.DoubleSide }));
    tongue.position.set(0, -0.008, 0.004);
    tongue.scale.set(1.25, 0.8, 1);
    g.add(tongue);
  } else if (spec.mouth === "pout") {
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(0.03, 0.011, 8, 18, Math.PI), smat("#c2506b", 0.6));
    arc.position.set(0.012, -0.01, 0);
    arc.rotation.z = 0.25; // ∩ 小撇嘴微斜
    g.add(arc);
  } else {
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(0.036, 0.012, 8, 18, Math.PI), smat("#c2506b", 0.6));
    arc.position.set(0, 0.022, 0);
    arc.rotation.z = Math.PI; // ∪ 微笑
    g.add(arc);
  }
  return placeOnFace(g, 0, 1.04, 0.014);
}

/* 白上衣胸前小字標（實體圖胸前印字），Canvas 貼圖共用一張 */
let shirtLogoTex: THREE.CanvasTexture | null = null;
function shirtLogo(): THREE.Mesh {
  if (!shirtLogoTex) {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 64;
    const ctx = c.getContext("2d");
    if (ctx) {
      ctx.clearRect(0, 0, 256, 64);
      ctx.fillStyle = "#1d3a6e";
      ctx.font = "900 30px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("TWICE LOVELY", 128, 34);
    }
    shirtLogoTex = new THREE.CanvasTexture(c);
    shirtLogoTex.anisotropy = 4;
  }
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(0.36, 0.09),
    new THREE.MeshStandardMaterial({ map: shirtLogoTex, transparent: true, roughness: 0.95 }),
  );
  return m;
}

export function createCharacter(index: number, baseColor: string): CharacterRig {
  const idx = ((index % 9) + 9) % 9;
  const spec = LOVELY_SPECS[idx] ?? LOVELY_SPECS[0]!;
  const color = spec.color;
  const g = new THREE.Group();
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.6, 24),
    new THREE.MeshBasicMaterial({ color: "#1d3312", transparent: true, opacity: 0.3, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  shadow.renderOrder = 1;
  g.add(shadow);
  // 玩家色立體圓盤底座：下盤＋白上盤（縮小，人物為主體）
  g.add(cyl(0.47, 0.56, 0.18, 24, baseColor, 0, 0.09, 0));
  g.add(cyl(0.38, 0.45, 0.1, 24, "#ffffff", 0, 0.23, 0));

  const body = new THREE.Group();
  body.position.y = 0.27;
  g.add(body);

  /* 比例（實體圖）：總高約 1.78、頭寬 1.0（約身高 56%）、
     頭高 0.84（寬高比 1:0.84）、身體短寬約 0.75 高。 */

  /* 連身裝下半（角色色、短而寬）＋短粗腳 */
  body.add(sell(0.42, color, 0, 0.3, 0, 1.02, 0.66, 0.86));
  [-1, 1].forEach((s) => {
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.14, 0.2, 14), smat(color, 0.96));
    leg.position.set(s * 0.2, 0.14, 0.05);
    leg.castShadow = true;
    body.add(leg);
    body.add(sell(0.17, color, s * 0.21, 0.06, 0.2, 1.05, 0.52, 1.4)); // 短腳掌
  });

  /* 白上衣：寬鬆圓肚白衫＋深藍領口/下擺滾邊＋胸前小字標 */
  const shirt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.44, 0.56, 24), smat("#ffffff", 0.96));
  shirt.position.set(0, 0.5, 0.01);
  shirt.scale.set(1.02, 1, 0.88);
  shirt.castShadow = true;
  shirt.receiveShadow = true;
  body.add(shirt);
  body.add(sell(0.38, "#ffffff", 0, 0.76, 0.01, 1.02, 0.34, 0.88, 0.96));
  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.26, 0.022, 10, 28), smat("#1d3a6e", 0.9));
  collar.position.set(0, 0.75, 0.1);
  collar.rotation.x = Math.PI / 2 - 0.24;
  collar.scale.set(1.28, 1, 1);
  collar.castShadow = true;
  body.add(collar);
  const hem = new THREE.Mesh(
    new THREE.TorusGeometry(0.435, 0.024, 10, 32), smat("#1d3a6e", 0.9));
  hem.position.set(0, 0.23, 0.01);
  hem.rotation.x = Math.PI / 2;
  hem.scale.set(1.02, 0.88, 1);
  body.add(hem);
  const logo = shirtLogo();
  logo.position.set(0, 0.54, 0.368);
  logo.rotation.x = -0.1;
  body.add(logo);

  /* 短粗手（角色色膠囊，垂在身側微外張、不超出頭寬太多） */
  [-1, 1].forEach((s) => {
    const arm = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.145, 0.15, 6, 14), smat(color, 0.96));
    arm.position.set(s * 0.44, 0.46, 0.06);
    arm.rotation.z = s * 0.34;
    arm.castShadow = true;
    body.add(arm);
  });

  /* 寬圓大頭（角色色連身帽）：寬 1.0、高 0.84 */
  body.add(sell(0.5, color, 0, 1.13, 0, 1, 0.84, 0.78));

  /* 愛心耳朵：照官方實體圖（2026-12-16 遊戲截圖與官方圖對照）——每顆完整愛心形、耳寬約頭寬 60%、耳高
     0.56、位於頭頂左右對稱同高，耳根在頭頂兩側上方
     （耳心 y=1.58，高於頭頂 1.55，尖端仍深沒入頭套）、
     耳心 x=±0.36 雙耳分開（中間留得出空隙，不黏成一團）、
     耳面法線嚴格朝 +Z 正前方：傾斜只用平面內旋轉
     rotation.z 外傾約 25°（0.436 rad），rotation.x/y=0
     不前後傾、不側轉。耳厚 0.28（舊版 0.34 太厚，俯角
     糊成兩坨）。雙圓弧＋深凹口正面與俯角都要讀得出愛心。
     絨毛枕頭心形（圓潤鼓面、無切面）。 */
  [-1, 1].forEach((s) => {
    const ear = plushHeartMesh(0.6, 0.56, 0.28, color);
    ear.position.set(s * 0.36, 1.58, -0.01);
    ear.rotation.set(0, 0, -s * 0.436); // 外傾約 25°，左右鏡像，耳面朝 +Z
    body.add(ear);
  });

  /* 白色心形臉：短而寬（下巴尖點短；頂部中央凹口露出頭色，與實體
     一致，不加額頭補片），貼合頭部曲面、邊緣與頭套齊平 */
  body.add(curvedFaceMesh());

  /* 五官（眼睛在臉上半部）＋淡腮紅 */
  body.add(lovelyEye(spec, -1));
  body.add(lovelyEye(spec, 1));
  body.add(lovelyMouth(spec));
  [-1, 1].forEach((s) => {
    const blushG = new THREE.Group();
    blushG.add(sell(0.06, spec.blush, 0, 0, 0, 1.3, 0.62, 0.35, 0.96));
    body.add(placeOnFace(blushG, s * 0.26, 1.09, 0.006));
  });

  g.userData.characterIndex = idx;
  return { group: g, body, shadow };
}

/* ===== 通用棋子（原創設計，無第三方 IP 形象）=====
   圓潤棋子：玩家色底座＋索引色身體＋簡化臉（雙眼＋微笑）。
   索引色對照協定頭像粉彩底色 0–8（8＝鹿🦌 #e3f2fd）。 */
const GENERIC_COLORS = [
  "#7ec8e3", "#a8d86e", "#f2a7bb", "#b39ddb", "#f5c04e",
  "#7fd8cf", "#e8e8e8", "#ef6a5a", "#5b8dd9",
];
export function createGenericCharacter(index: number, baseColor: string): CharacterRig {
  const idx = ((index % 9) + 9) % 9;
  const color = GENERIC_COLORS[idx]!;
  const g = new THREE.Group();
  const body = new THREE.Group();
  g.add(body);
  const base = cyl(0.34, 0.4, 0.1, 20, baseColor, 0, 0.05, 0);
  g.add(base);
  const torso = sell(0.3, color, 0, 0.42, 0, 1, 1.15, 0.9, 0.9);
  body.add(torso);
  const head = sell(0.26, "#fff6ea", 0, 0.82, 0.02, 1, 0.95, 0.9, 0.9);
  body.add(head);
  [-1, 1].forEach((s) => {
    const ear = sell(0.09, color, s * 0.2, 1.04, 0, 1, 1, 0.5, 0.9);
    body.add(ear);
    const eye = sell(0.035, "#263238", s * 0.09, 0.86, 0.24, 1, 1.25, 0.4, 0.6);
    body.add(eye);
  });
  const mouth = sell(0.045, "#263238", 0, 0.74, 0.24, 1.4, 0.5, 0.4, 0.6);
  body.add(mouth);
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.34, 20),
    new THREE.MeshBasicMaterial({ color: "#1b2a1b", transparent: true, opacity: 0.22, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.012;
  g.add(shadow);
  g.scale.setScalar(1.3);
  g.userData.characterIndex = idx;
  return { group: g, body, shadow };
}

export type PawnStyle = "generic" | "lovely";
/** 依問卷選擇建立棋子：generic＝通用棋子（預設）；lovely＝Lovely 粉絲版
    （非官方粉絲二創、僅供非商業個人使用，見檔頭聲明）。 */
export function createPawnCharacter(index: number, baseColor: string, style: PawnStyle = "generic"): CharacterRig {
  return style === "lovely" ? createCharacter(index, baseColor) : createGenericCharacter(index, baseColor);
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
