/* Three.js 真 3D 棋盤（Low-Poly 積木風）：Three.js 只渲染 3D 世界
   （棋盤方塊、建築、角色、骰子、造景），遊戲 UI（金錢/排名/GO/
   購買確認/卡牌）全部 HTML+CSS 疊在 Canvas 上方，不用 3D 引擎畫 UI；
   步數氣泡、地名標籤、頭像徽章用 HTML overlay 投影定位。
   40 格環形路徑每格是真 3D 方塊（BoxGeometry，頂面 CanvasTexture：
   色帶/圖示/價格），格旁地塊方塊高一階＋3D 建築幾何拼裝（牆體＋
   屋頂依色組色、空地 ON SALE 小牌）；方向光＋陰影、像素比上限 2、
   陰影貼圖範圍限棋盤，手機效能優先目標 60fps。
   鏡頭：透視攝影機俯角約 55° 放大跟隨當前角色（只見附近約 8–12
   格、角色在下三分之一、棋盤占畫面高度至少 60%、天空只留上方一
   小條），走格平滑跟隨；檢查地圖切高空俯瞰全圖；拖曳平移、捏合
   縮放（跟隨倍率 0.8–1.6 倍）。
   點選回饋（實機「點很多次才有反應」修正）：pointerdown 當下就
   raycast 放大隱形命中盒（每格路徑＋地塊各一盒、範圍放大 1.4 倍）
   立刻亮高亮環（回饋 <100ms），位移 <12px 且時間 <300ms（或位移
   <8px 的慢按）視為點選、放開時開詳情；拖曳門檻 14px，點選漂移
   不會先把鏡頭拖走；命中盒沒中時以地面投影找最近格（2.1 世界
   單位內）保底。
   骰子：Antigravity dice-physics 物理模組整合（client/src/
   dice-physics.ts，cannon-es 真實剛體）：0.4 格寬（0.8 世界單位，
   格寬 2），從角色後方拋入前方相鄰格，空中翻滾→落地彈跳 2–3
   次（onBounce 接骰子音效、音量遞減）→滾動定格頂面點數（對稱
   預旋轉控點、與裁判一致）停留 0.5 秒後淡出縮小消失。介面固定
   DiceAnimator.rollDice(values) 回傳 Promise。
   技能：mengto-threejs（像素比上限、resize、dispose 清理）。
   素材包 v5 組成：board3d.tsx（本檔，遊戲現行版同步）＋
   characters3d.tsx（棋子人物模組：通用棋子＋Lovely 粉絲版
   自製建模程式碼，CC BY-NC 4.0）＋dice-physics.ts
   （cannon-es 物理骰子）。 */
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { TILES, GROUPS, TILE_ICONS, type Tile } from "./board";
import type { P2PState } from "./engine";
import { DicePhysics } from "./dice-physics";
import { playDiceBounce } from "./sound";
import { createCharacter, createPawnCharacter, disposeCharacterCaches, type PawnStyle } from "./characters3d";

export interface BoardView { cx: number; cy: number; w: number; h: number }
/* 骰子動畫介面（固定簽名，物理模組外部整合用）：
   rollDice(values) 播完翻滾＋定格停留後 resolve；values 為裁判
   結算點數，定格頂面必須與 values 一致。 */
export interface DiceAnimator {
  rollDice: (values: [number, number]) => Promise<void>;
}
export interface Board3DProps {
  state: P2PState;
  displayPos: Record<number, number>;
  selectedTile: number | null;
  onSelectTile: (i: number) => void;
  zoomMode: "full" | "zoom";
  following: boolean;
  focusIdx: number;
  onUserPan: () => void;
  rolling: boolean;
  diceFaces: [number, number];
  avatarImgs: string[];
  /** 棋子人物組（問卷棋子步驟）：generic 通用棋子（預設）／lovely Lovely 粉絲版 */
  pawnStyle?: PawnStyle;
  onViewChange?: (v: BoardView) => void;
  panRequest?: { fx: number; fy: number; nonce: number } | null;
}

/* ===== 棋盤幾何常數（世界單位：1 格 = 2） ===== */
const COLS = 11;
const ROWS = 11;
const CELL = 2.12;
const TILE = 2;
const PATH_H = 0.55;
const LOT_H = 0.85;
const FOLLOW_DIST = 11.8;
/* 跟隨鏡頭方向：俯角約 55°（dir.y / 水平分量 = tan55°≈1.43），
   棋盤占畫面高度至少 60%、天空只留上方一小條（實機修正：
   舊俯角約 42°＋注視點前移 2.35，棋盤只剩畫面底部一條） */
const FOLLOW_DIR = new THREE.Vector3(0.14, 0.82, 0.56).normalize();
export function tileCell(i: number): { col: number; row: number } {
  // 11×11 方環：起點右下、監獄左下、免費停車左上、入獄右上，四角對齊
  if (i <= 10) return { col: 10 - i, row: 10 };
  if (i <= 20) return { col: 0, row: 20 - i };
  if (i <= 30) return { col: i - 20, row: 0 };
  return { col: 10, row: i - 30 };
}
function lotCell(i: number): { col: number; row: number } | null {
  const { col, row } = tileCell(i);
  const dx = col === 0 ? 1 : col === COLS - 1 ? -1 : 0;
  const dy = row === 0 ? 1 : row === ROWS - 1 ? -1 : 0;
  if (dx !== 0 && dy !== 0) return null;
  return { col: col + dx, row: row + dy };
}
function cellPos(col: number, row: number): THREE.Vector3 {
  return new THREE.Vector3((col - (COLS - 1) / 2) * CELL, 0, (row - (ROWS - 1) / 2) * CELL);
}
function tileRim(tile: Tile): string {
  if (tile.g) return GROUPS[tile.g]?.color ?? "#8d9e6b";
  switch (tile.t) {
    case "start": return "#e8a812";
    case "station": return "#607d8b";
    case "util": return "#c9a227";
    case "chance": return "#ef6c4d";
    case "fate": return "#9b59c9";
    case "tax": return "#8d6e63";
    case "jail": return "#546e7a";
    case "gojail": return "#d64545";
    case "parking": return "#43a047";
    default: return "#8d9e6b";
  }
}

/* ===== 材質/幾何快取（重用，減少 draw call 與記憶體） ===== */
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
function box(w: number, h: number, d: number, color: string, x = 0, y = 0, z = 0, rough = 0.85): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, rough));
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
function cyl(rt: number, rb: number, h: number, seg: number, color: string, x = 0, y = 0, z = 0): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(color));
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
function cone(r: number, h: number, seg: number, color: string, x = 0, y = 0, z = 0): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), mat(color));
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
function ball(r: number, color: string, x = 0, y = 0, z = 0, rough = 0.7): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mat(color, rough));
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/* ===== CanvasTexture：格面/草地/招牌/骰面 ===== */
function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d")!;
  draw(g);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
function tileTopTexture(tile: Tile): THREE.CanvasTexture {
  const rim = tileRim(tile);
  return canvasTex(256, 256, (g) => {
    g.fillStyle = "#fffdf2";
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = rim;
    g.globalAlpha = 0.22;
    g.fillRect(0, 0, 256, 256);
    g.globalAlpha = 1;
    g.strokeStyle = rim;
    g.lineWidth = 16;
    g.strokeRect(10, 10, 236, 236);
    g.fillStyle = rim;
    g.globalAlpha = 0.85;
    g.beginPath();
    g.roundRect(28, 26, 200, 44, 22);
    g.fill();
    g.globalAlpha = 1;
    g.font = "92px sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(TILE_ICONS[tile.t], 128, 138);
    if (tile.p) {
      g.font = "900 44px sans-serif";
      g.fillStyle = "#8a5f10";
      g.fillText(`$${tile.p}`, 128, 218);
    }
  });
}
function grassTexture(base: string, stripe: string): THREE.CanvasTexture {
  const t = canvasTex(256, 256, (g) => {
    g.fillStyle = base;
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = stripe;
    g.fillRect(0, 0, 128, 256);
  });
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(6, 9);
  return t;
}
function signTexture(text: string, fg: string, bg: string, fontPx = 64): THREE.CanvasTexture {
  return canvasTex(512, 192, (g) => {
    g.fillStyle = bg;
    g.beginPath();
    g.roundRect(6, 6, 500, 180, 28);
    g.fill();
    g.strokeStyle = fg;
    g.lineWidth = 10;
    g.stroke();
    g.fillStyle = fg;
    g.font = `900 ${fontPx}px sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(text, 256, 100);
  });
}
/* ===== 建築拼裝（Low-Poly 幾何：牆體＋屋頂） ===== */
function house(w: number, d: number, wallH: number, roofColor: string, wallColor = "#fff3d9"): THREE.Group {
  const g = new THREE.Group();
  g.add(box(w, wallH, d, wallColor, 0, wallH / 2, 0));
  const roof = cone(Math.max(w, d) * 0.74, wallH * 0.72 + 0.28, 4, roofColor, 0, wallH + (wallH * 0.72 + 0.28) / 2 - 0.02, 0);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
  g.add(roof);
  g.add(box(w * 0.24, wallH * 0.52, 0.07, "#7a4a26", 0, wallH * 0.26, d / 2 + 0.02));
  g.add(box(w * 0.2, wallH * 0.26, 0.07, "#bfe6f7", -w * 0.28, wallH * 0.62, d / 2 + 0.02, 0.35));
  g.add(box(w * 0.2, wallH * 0.26, 0.07, "#bfe6f7", w * 0.28, wallH * 0.62, d / 2 + 0.02, 0.35));
  return g;
}
function tree(scale = 1, round = false): THREE.Group {
  const g = new THREE.Group();
  g.add(cyl(0.09 * scale, 0.13 * scale, 0.55 * scale, 6, "#7a4a26", 0, 0.27 * scale, 0));
  if (round) {
    g.add(ball(0.52 * scale, "#4e9a3f", 0, 0.95 * scale, 0));
    g.add(ball(0.36 * scale, "#5cab4a", 0.3 * scale, 1.2 * scale, 0.12 * scale));
  } else {
    g.add(cone(0.5 * scale, 1.0 * scale, 7, "#2f7d3a", 0, 0.95 * scale, 0));
    g.add(cone(0.36 * scale, 0.8 * scale, 7, "#379145", 0, 1.45 * scale, 0));
  }
  return g;
}
function fountain(scale = 1): THREE.Group {
  const g = new THREE.Group();
  g.add(cyl(0.85 * scale, 0.95 * scale, 0.34 * scale, 14, "#cfd8dc", 0, 0.17 * scale, 0));
  const water = cyl(0.74 * scale, 0.74 * scale, 0.08 * scale, 14, "#4db6e2", 0, 0.34 * scale, 0);
  water.castShadow = false;
  g.add(water);
  g.add(cyl(0.13 * scale, 0.2 * scale, 0.75 * scale, 8, "#b0bec5", 0, 0.55 * scale, 0));
  g.add(ball(0.24 * scale, "#81d4fa", 0, 1.08 * scale, 0, 0.3));
  return g;
}
function castle(): THREE.Group {
  const g = new THREE.Group();
  g.add(box(1.35, 1.0, 1.35, "#e8e2d4", 0, 0.5, 0));
  for (const [x, z] of [[-0.62, -0.62], [0.62, -0.62], [-0.62, 0.62], [0.62, 0.62]] as const) {
    g.add(cyl(0.27, 0.3, 1.45, 10, "#d9d2c0", x, 0.72, z));
    g.add(cone(0.4, 0.62, 10, "#3d7bd6", x, 1.76, z));
  }
  g.add(box(0.5, 0.72, 0.1, "#5b4326", 0, 0.36, 0.7));
  const flag = box(0.42, 0.26, 0.04, "#f2c14e", 0.22, 2.05, 0);
  g.add(cyl(0.03, 0.03, 0.8, 5, "#7a4a26", 0, 1.85, 0));
  g.add(flag);
  return g;
}
function buildingFor(tile: Tile, houses: number, spinners: THREE.Object3D[]): THREE.Group {
  const g = new THREE.Group();
  const roof = tile.g ? (GROUPS[tile.g]?.color ?? "#c96f4a") : "#c96f4a";
  switch (tile.t) {
    case "start":
      g.add(castle());
      break;
    case "prop": {
      if (houses === 5) {
        g.add(box(1.25, 1.9, 1.15, "#ffe9c9", 0, 0.95, 0));
        g.add(box(1.45, 0.22, 1.35, "#b03a3a", 0, 2.0, 0));
        g.add(box(0.9, 0.34, 0.1, "#f2c14e", 0, 1.72, 0.62));
        for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
          g.add(box(0.22, 0.3, 0.06, "#bfe6f7", -0.38 + c * 0.38, 0.45 + r * 0.5, 0.6, 0.35));
        }
      } else if (houses >= 3) {
        g.add(house(1.3, 1.15, 1.25, roof));
        g.add(box(0.24, 0.5, 0.24, "#b08968", 0.42, 1.75, -0.25));
      } else if (houses >= 1) {
        g.add(house(1.18, 1.05, 0.95, roof));
        g.add(box(0.22, 0.44, 0.22, "#b08968", 0.38, 1.42, -0.22));
      } else {
        g.add(house(1.05, 0.95, 0.78, roof));
      }
      break;
    }
    case "station": {
      g.add(house(1.25, 0.95, 0.85, "#546e7a", "#f2e8d5"));
      g.add(box(1.6, 0.14, 0.55, "#90a4ae", 0, 0.07, 0.72));
      g.add(cyl(0.05, 0.05, 1.15, 6, "#37474f", 0.68, 0.57, 0.55));
      g.add(ball(0.16, "#f2c14e", 0.68, 1.25, 0.55, 0.4));
      break;
    }
    case "util": {
      if (tile.n.includes("水")) {
        g.add(house(1.05, 0.95, 0.85, "#8d6e63"));
        const wheel = new THREE.Group();
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.07, 6, 14), mat("#7a4a26"));
        rim.castShadow = true;
        wheel.add(rim);
        for (let k = 0; k < 4; k++) {
          const spoke = box(0.08, 0.8, 0.06, "#96633a");
          spoke.rotation.z = (k * Math.PI) / 4;
          wheel.add(spoke);
        }
        wheel.position.set(0.72, 0.55, 0.3);
        wheel.rotation.y = Math.PI / 2.6;
        g.add(wheel);
        spinners.push(wheel);
      } else {
        g.add(house(0.95, 0.85, 0.75, "#c9a227"));
        g.add(cyl(0.07, 0.11, 1.7, 7, "#eceff1", -0.55, 0.85, -0.2));
        const blades = new THREE.Group();
        for (let k = 0; k < 3; k++) {
          const b = box(0.16, 0.78, 0.05, "#ffffff", 0, 0.36, 0);
          const holder = new THREE.Group();
          holder.rotation.z = (k * Math.PI * 2) / 3;
          holder.add(b);
          blades.add(holder);
        }
        blades.position.set(-0.55, 1.78, -0.08);
        g.add(blades);
        spinners.push(blades);
      }
      break;
    }
    case "chance": {
      g.add(cyl(0.07, 0.09, 1.5, 7, "#7a4a26", 0, 0.75, 0));
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.42, 0.09),
        [mat("#ef6c4d"), mat("#ef6c4d"), mat("#ef6c4d"), mat("#ef6c4d"),
         new THREE.MeshStandardMaterial({ map: signTexture("?", "#ffffff", "#ef6c4d", 120), roughness: 0.8 }),
         mat("#ef6c4d")],
      );
      board.position.set(0.18, 1.42, 0);
      board.rotation.y = -0.35;
      board.castShadow = true;
      g.add(board);
      const board2 = box(0.8, 0.36, 0.09, "#f2a93b", -0.14, 0.98, 0);
      board2.rotation.y = 0.5;
      g.add(board2);
      break;
    }
    case "fate": {
      g.add(cone(0.85, 1.15, 9, "#9b59c9", 0, 0.57, 0));
      g.add(cone(0.5, 0.7, 9, "#b57edc", 0, 1.15, 0));
      g.add(ball(0.15, "#f2c14e", 0, 1.62, 0, 0.4));
      g.add(box(0.4, 0.55, 0.08, "#5b2a86", 0, 0.27, 0.72));
      break;
    }
    case "tax": {
      g.add(box(1.25, 0.55, 0.8, "#a9744f", 0, 0.27, 0.1));
      for (const x of [-0.55, 0.55]) g.add(cyl(0.05, 0.05, 1.25, 6, "#7a4a26", x, 0.62, 0.42));
      const awning = box(1.5, 0.09, 1.0, "#e05252", 0, 1.32, 0.08);
      awning.rotation.x = 0.32;
      g.add(awning);
      const awning2 = box(1.5, 0.09, 0.34, "#fff3d9", 0, 1.24, 0.42);
      awning2.rotation.x = 0.32;
      g.add(awning2);
      g.add(ball(0.2, "#f2a93b", -0.35, 0.68, 0.25));
      g.add(ball(0.18, "#7ac74f", 0.05, 0.66, 0.3));
      g.add(ball(0.19, "#ef5350", 0.42, 0.67, 0.22));
      break;
    }
    case "jail": {
      g.add(cyl(0.62, 0.72, 1.7, 10, "#90a4ae", 0, 0.85, 0));
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        g.add(box(0.24, 0.3, 0.24, "#78909c", Math.cos(a) * 0.58, 1.85, Math.sin(a) * 0.58));
      }
      g.add(box(0.42, 0.6, 0.1, "#37474f", 0, 0.55, 0.66));
      for (let k = -1; k <= 1; k++) g.add(box(0.06, 0.56, 0.05, "#cfd8dc", k * 0.14, 0.55, 0.72));
      break;
    }
    case "gojail": {
      for (let k = 0; k < 7; k++) {
        const a = (k / 7) * Math.PI * 2;
        if (Math.abs(Math.sin(a)) < 0.2 && Math.cos(a) > 0) continue;
        const post = cyl(0.07, 0.09, 0.85, 6, "#8a6238", Math.cos(a) * 0.78, 0.42, Math.sin(a) * 0.78);
        post.rotation.z = Math.cos(a) * 0.12;
        g.add(post);
      }
      g.add(cone(0.55, 0.85, 8, "#d64545", -0.15, 0.42, -0.1));
      g.add(cyl(0.05, 0.05, 1.5, 6, "#7a4a26", 0.45, 0.75, 0.3));
      g.add(box(0.44, 0.28, 0.04, "#d64545", 0.68, 1.36, 0.3));
      break;
    }
    case "parking":
      g.add(fountain(1.05));
      break;
    default:
      g.add(house(1.05, 0.95, 0.8, roof));
  }
  return g;
}
function onSaleSign(): THREE.Group {
  const g = new THREE.Group();
  g.add(cyl(0.05, 0.06, 0.85, 6, "#7a4a26", 0, 0.42, 0));
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(1.05, 0.42, 0.08),
    [mat("#fffdf2"), mat("#fffdf2"), mat("#fffdf2"), mat("#fffdf2"),
     new THREE.MeshStandardMaterial({ map: signTexture("ON SALE", "#c0392b", "#fffdf2", 72), roughness: 0.8 }),
     mat("#fffdf2")],
  );
  board.position.y = 0.98;
  board.rotation.y = -0.3;
  board.rotation.z = -0.05;
  board.castShadow = true;
  g.add(board);
  return g;
}
/* ===== 場景靜態部分：地面島/公園/路徑與地塊方塊 ===== */
function buildStatic(scene: THREE.Scene, hitMeshes: THREE.Object3D[], hitBoxMeshes: THREE.Object3D[], spinners: THREE.Object3D[]) {
  const groundW = COLS * CELL + 1.7;
  const groundD = ROWS * CELL + 1.7;
  const island = new THREE.Mesh(
    new THREE.BoxGeometry(groundW, 1.7, groundD),
    [mat("#8a6238"), mat("#8a6238"),
     new THREE.MeshStandardMaterial({ map: grassTexture("#8fbf66", "#84b45c"), roughness: 0.95 }),
     mat("#6e4c28"), mat("#7d5833"), mat("#6e4c28")],
  );
  island.position.y = -0.85;
  island.receiveShadow = true;
  scene.add(island);
  const park = new THREE.Mesh(
    new THREE.BoxGeometry((COLS - 2) * CELL, 0.14, (ROWS - 2) * CELL),
    [mat("#6da34e"), mat("#6da34e"),
     new THREE.MeshStandardMaterial({ map: grassTexture("#a5d67e", "#9ccf74"), roughness: 0.95 }),
     mat("#6da34e"), mat("#6da34e"), mat("#6da34e")],
  );
  park.position.y = 0.07;
  park.receiveShadow = true;
  scene.add(park);

  // 中央公園造景（留白乾淨）：噴泉/標誌牌/卡牌立牌/樹木/河流木橋/農田/岩石
  const decor = new THREE.Group();
  const at = (obj: THREE.Object3D, col: number, row: number, y = 0.14) => {
    const p = cellPos(col, row);
    obj.position.set(p.x, y, p.z);
    decor.add(obj);
    return obj;
  };
  at(fountain(1.55), 5, 5.6);
  const titleBoard = new THREE.Group();
  titleBoard.add(cyl(0.06, 0.06, 1.5, 6, "#7a4a26", -0.9, 0.75, 0));
  titleBoard.add(cyl(0.06, 0.06, 1.5, 6, "#7a4a26", 0.9, 0.75, 0));
  const titleMesh = new THREE.Mesh(
    new THREE.BoxGeometry(2.7, 0.85, 0.12),
    [mat("#c99b4a"), mat("#c99b4a"), mat("#c99b4a"), mat("#c99b4a"),
     new THREE.MeshStandardMaterial({ map: signTexture("地產大亨", "#6b4a1f", "#fff0bd", 92), roughness: 0.8 }),
     mat("#c99b4a")],
  );
  titleMesh.position.y = 1.75;
  titleMesh.castShadow = true;
  titleBoard.add(titleMesh);
  at(titleBoard, 5, 3.7);
  for (const [col, label, color] of [[3.55, "?", "#ef6c4d"], [6.45, "★", "#9b59c9"]] as const) {
    const card = new THREE.Group();
    card.add(cyl(0.05, 0.05, 0.9, 6, "#7a4a26", 0, 0.45, 0));
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 1.15, 0.09),
      [mat(color), mat(color), mat(color), mat(color),
       new THREE.MeshStandardMaterial({ map: signTexture(label, "#ffffff", color, 150), roughness: 0.8 }),
       mat(color)],
    );
    m.position.y = 1.35;
    m.rotation.y = col < 4 ? 0.35 : -0.35;
    m.castShadow = true;
    card.add(m);
    at(card, col, 6.7);
  }
  at(tree(1.25), 2.4, 2.5);
  at(tree(1.05, true), 7.6, 2.9);
  at(tree(0.95, true), 2.5, 5.8);
  at(tree(1.15), 7.7, 8.4);
  at(tree(0.85), 6.7, 2.3);
  at(tree(0.9, true), 3.2, 7.9);
  // 河流＋木橋（公園南側）
  const river = new THREE.Group();
  for (let k = 0; k < 3; k++) {
    const seg = box(2.6, 0.1, 1.05, "#4db6e2", -2.2 + k * 2.2, 0.05, Math.sin(k * 1.4) * 0.45, 0.3);
    seg.rotation.y = Math.cos(k * 1.4) * 0.28;
    seg.castShadow = false;
    river.add(seg);
  }
  at(river, 4.2, 8.9, 0.16);
  const bridge = new THREE.Group();
  for (let k = 0; k < 5; k++) {
    const t = (k - 2) / 2;
    const plank = box(0.62, 0.09, 0.34, "#a9744f", 0, 0.32 - Math.abs(t) * 0.16, t * 0.85);
    plank.rotation.x = -t * 0.42;
    bridge.add(plank);
  }
  at(bridge, 4.2, 8.9, 0.2);
  // 農田麥田＋岩石＋花叢
  const farm = new THREE.Group();
  farm.add(box(1.9, 0.22, 1.5, "#e8c85a", 0, 0.11, 0));
  for (let k = 0; k < 7; k++) farm.add(cone(0.13, 0.42, 5, "#f2d06b", -0.75 + (k % 4) * 0.5, 0.4, -0.45 + Math.floor(k / 4) * 0.8));
  at(farm, 7.3, 7.6);
  const rocks = new THREE.Group();
  rocks.add(ball(0.42, "#9aa5ad", 0, 0.24, 0));
  rocks.add(ball(0.28, "#7d8a93", 0.45, 0.16, 0.2));
  at(rocks, 7.8, 5.9);
  for (const [col, row, color] of [[2.7, 4.2, "#ff8fb3"], [6.8, 4.7, "#ffd166"], [3.1, 8.2, "#ff8fb3"], [7.1, 6.9, "#c39bd3"]] as const) {
    const bush = new THREE.Group();
    bush.add(ball(0.3, "#4e9a3f", 0, 0.22, 0));
    bush.add(ball(0.11, color, 0.18, 0.42, 0.12, 0.5));
    bush.add(ball(0.1, color, -0.2, 0.38, -0.08, 0.5));
    at(bush, col, row);
  }
  void spinners;
  scene.add(decor);

  // 40 格路徑方塊＋地塊方塊
  TILES.forEach((tile, i) => {
    const { col, row } = tileCell(i);
    const p = cellPos(col, row);
    const rim = tileRim(tile);
    const side = new THREE.Color(rim).multiplyScalar(0.62).getStyle();
    const side2 = new THREE.Color(rim).multiplyScalar(0.45).getStyle();
    const block = new THREE.Mesh(
      new THREE.BoxGeometry(TILE, PATH_H, TILE),
      [mat(side), mat(side2),
       new THREE.MeshStandardMaterial({ map: tileTopTexture(tile), roughness: 0.75 }),
       mat(side2), mat(side), mat(side2)],
    );
    block.position.set(p.x, PATH_H / 2, p.z);
    block.castShadow = true;
    block.receiveShadow = true;
    block.userData.tileIndex = i;
    scene.add(block);
    hitMeshes.push(block);
    // 放大隱形命中盒（1.4 倍）：手指點格不用正中方塊
    // visible:false 不渲染（零繪製成本），raycast 照常命中
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    const hitBox = (hx: number, hz: number) => {
      const hb = new THREE.Mesh(
        new THREE.BoxGeometry(TILE * 1.4, 2.4, TILE * 1.4), hitMat);
      hb.position.set(hx, 1.2, hz);
      hb.userData.tileIndex = i;
      scene.add(hb);
      hitBoxMeshes.push(hb);
    };
    hitBox(p.x, p.z);
    const lot = lotCell(i);
    if (lot) {
      const lp = cellPos(lot.col, lot.row);
      const lotMesh = new THREE.Mesh(
        new THREE.BoxGeometry(TILE, LOT_H, TILE),
        [mat("#7d5833"), mat("#6e4c28"), mat("#79b657", 0.95), mat("#6e4c28"), mat("#7d5833"), mat("#6e4c28")],
      );
      lotMesh.position.set(lp.x, LOT_H / 2, lp.z);
      lotMesh.castShadow = true;
      lotMesh.receiveShadow = true;
      lotMesh.userData.tileIndex = i;
      scene.add(lotMesh);
      hitMeshes.push(lotMesh);
      hitBox(lp.x, lp.z);
    }
  });
}

/* 動態部分：建築/ON SALE/旗幟/房屋小方塊（owners/houses 變化重建） */
function buildDynamic(state: P2PState, spinners: THREE.Object3D[]): THREE.Group {
  const g = new THREE.Group();
  TILES.forEach((tile, i) => {
    const { col, row } = tileCell(i);
    const lot = lotCell(i);
    const anchorCell = lot ?? { col, row };
    const p = cellPos(anchorCell.col, anchorCell.row);
    const baseY = lot ? LOT_H : PATH_H;
    const ownerIdx = state.owners[i];
    const owner = ownerIdx !== undefined ? state.players[ownerIdx] : null;
    const houses = state.houses[i] ?? 0;
    const buyable = !!tile.p;
    const holder = new THREE.Group();
    holder.position.set(p.x, baseY, p.z);
    const outX = col === 0 ? -1 : col === COLS - 1 ? 1 : 0;
    const outZ = row === 0 ? -1 : row === ROWS - 1 ? 1 : 0;
    holder.rotation.y = Math.atan2(outX, outZ);
    holder.userData.tileIndex = i;
    if (buyable && !owner) {
      holder.add(onSaleSign());
    } else if (!lot) {
      /* 四角格建築（城堡/監獄/噴泉/入獄）與棋子同格：建築縮小
         （監獄塔徑約格寬 53%）並移向格面內側角，外側角留給棋子
         站位（探監區），棋子不再嵌進建築模型 */
      const b = buildingFor(tile, houses, spinners);
      const s = tile.t === "jail" ? 0.74 : tile.t === "start" ? 0.66
        : tile.t === "parking" ? 0.62 : 0.7;
      b.scale.setScalar(s);
      holder.position.x -= outX * 0.38;
      holder.position.z -= outZ * 0.38;
      holder.add(b);
    } else {
      holder.add(buildingFor(tile, houses, spinners));
    }
    if (owner) {
      const flagG = new THREE.Group();
      flagG.add(cyl(0.035, 0.035, 1.05, 5, "#7a4a26", 0.72, 0.52, 0.62));
      flagG.add(box(0.46, 0.3, 0.04, owner.color, 0.95, 0.92, 0.62));
      holder.add(flagG);
      for (let k = 0; k < houses; k++) {
        holder.add(box(0.24, 0.24, 0.24, houses === 5 ? "#f2c14e" : owner.color, -0.62 + k * 0.31, 0.12, 0.82));
      }
    }
    g.add(holder);
  });
  return g;
}

interface PawnAnim {
  group: THREE.Group;
  body: THREE.Group;
  shadow: THREE.Mesh;
  happyUntil: number;
  owned: number;
  avatar: number;
  tile: number;
  from: THREE.Vector3;
  to: THREE.Vector3;
  t0: number;
  animating: boolean;
  squashUntil: number;
  color: string;
}

export function Board3D(props: Board3DProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const propsRef = useRef(props);
  propsRef.current = props;
  const labelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const badgeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const bubbleRef = useRef<HTMLDivElement | null>(null);
  const fpsRef = useRef<HTMLDivElement | null>(null);
  const dynSigRef = useRef("");
  const rebuildRef = useRef<(() => void) | null>(null);
  const diceCtlRef = useRef<DiceAnimator | null>(null);
  const camCtlRef = useRef<{ resetFollow: () => void; panTo: (fx: number, fy: number) => void } | null>(null);

  const dynSig = `${JSON.stringify(props.state.owners)}|${JSON.stringify(props.state.houses)}|${props.state.players.map((p) => p.color).join(",")}`;
  useEffect(() => {
    if (dynSig !== dynSigRef.current) {
      dynSigRef.current = dynSig;
      rebuildRef.current?.();
    }
  }, [dynSig]);

  const rollingRef = useRef(false);
  useEffect(() => {
    if (props.rolling && !rollingRef.current) {
      void diceCtlRef.current?.rollDice(props.diceFaces);
    }
    rollingRef.current = props.rolling;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.rolling]);

  useEffect(() => {
    if (props.following && props.zoomMode === "zoom") camCtlRef.current?.resetFollow();
  }, [props.following, props.zoomMode]);

  const panNonceRef = useRef(0);
  useEffect(() => {
    const req = props.panRequest;
    if (req && req.nonce !== panNonceRef.current) {
      panNonceRef.current = req.nonce;
      camCtlRef.current?.panTo(req.fx, req.fy);
    }
  }, [props.panRequest]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      wrap.innerHTML = '<div style="display:flex;height:100%;align-items:center;justify-content:center;color:#fff;font-weight:700;padding:16px;text-align:center">此裝置無法啟動 3D 棋盤（WebGL 不可用），遊戲操作仍可在下方進行。</div>';
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.touchAction = "none";
    wrap.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#a8d8f0");
    scene.fog = new THREE.Fog("#bfe3f2", 55, 110);
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 220);

    scene.add(new THREE.HemisphereLight("#dff2ff", "#6a9a4a", 1.05));
    const sun = new THREE.DirectionalLight("#fff2d9", 2.6);
    sun.position.set(16, 27, 11);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1536, 1536);
    sun.shadow.camera.left = -17;
    sun.shadow.camera.right = 17;
    sun.shadow.camera.top = 17;
    sun.shadow.camera.bottom = -17;
    sun.shadow.camera.near = 4;
    sun.shadow.camera.far = 70;
    sun.shadow.bias = -0.0006;
    scene.add(sun);
    const fill = new THREE.DirectionalLight("#cfe8ff", 0.55);
    fill.position.set(-14, 12, -10);
    scene.add(fill);

    const hitMeshes: THREE.Object3D[] = [];
    const hitBoxMeshes: THREE.Object3D[] = [];
    const spinners: THREE.Object3D[] = [];
    buildStatic(scene, hitMeshes, hitBoxMeshes, spinners);
    let dynamic = buildDynamic(propsRef.current.state, spinners);
    scene.add(dynamic);
    hitMeshes.push(dynamic);
    rebuildRef.current = () => {
      scene.remove(dynamic);
      dynamic.traverse((o) => {
        if (o instanceof THREE.Mesh) o.geometry.dispose();
      });
      const idx = hitMeshes.indexOf(dynamic);
      spinners.length = 0;
      dynamic = buildDynamic(propsRef.current.state, spinners);
      scene.add(dynamic);
      if (idx >= 0) hitMeshes[idx] = dynamic;
    };

    // 回合/選取高亮框
    const ring = (color: string) => {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(TILE + 0.22, 0.16, TILE + 0.22),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55 }),
      );
      m.position.y = PATH_H + 0.05;
      scene.add(m);
      return m;
    };
    const turnRing = ring("#f2c14e");
    const selRing = ring("#ffffff");
    selRing.visible = false;
    // pointerdown 即時高亮環（點格立刻有回饋，不等放開）
    const previewRing = ring("#ff8a3d");
    previewRing.visible = false;
    let previewTile: number | null = null;
    let previewUntil = 0;

    // 角色
    const pawns = new Map<number, PawnAnim>();
    /* 棋子站位：以格子外側為基準（建築在內側地塊/內側角，棋子
       永遠避開建築佔地）。一般格同格多人 2×2 錯開；四角格建築
       佔內側角，棋子站外側角與兩條外側邊（監獄探監區）。 */
    const pawnPos = (tile: number, k: number, n: number): THREE.Vector3 => {
      const { col, row } = tileCell(tile);
      const p = cellPos(col, row);
      const outX = col === 0 ? -1 : col === COLS - 1 ? 1 : 0;
      const outZ = row === 0 ? -1 : row === ROWS - 1 ? 1 : 0;
      if (outX !== 0 && outZ !== 0) {
        // 角格：(a,b) 沿兩外側軸，建築在 (-0.38,-0.38) 內側角
        const slots: [number, number][] = [
          [0.52, 0.52], [-0.4, 0.58], [0.58, -0.4], [0.04, 0.6],
        ];
        const o = slots[Math.min(k, slots.length - 1)] ?? [0.52, 0.52] as [number, number];
        return new THREE.Vector3(p.x + o[0] * outX, PATH_H, p.z + o[1] * outZ);
      }
      // 一般格：tangent 沿路徑、outward 朝格外（背向建築地塊）
      const tx = outZ !== 0 ? 1 : 0;
      const tz = outX !== 0 ? 1 : 0;
      const slots: [number, number][] = n <= 1
        ? [[0, 0.2]]
        : n === 2
          ? [[-0.44, 0.28], [0.44, 0.28]]
          : [[-0.44, 0.42], [0.44, 0.42], [0, -0.42], [-0.44, -0.42]];
      // n=4 用 2×2：前排兩格＋後排兩格（第三格改後排右）
      const o = (n >= 4 && k === 2 ? [0.44, -0.42] as [number, number]
        : slots[Math.min(k, slots.length - 1)]) ?? [0, 0.2] as [number, number];
      return new THREE.Vector3(
        p.x + tx * o[0] + outX * o[1], PATH_H,
        p.z + tz * o[0] + outZ * o[1]);
    };

    // 3D 物理骰子（Antigravity dice-physics＋cannon-es）：0.4 格寬、
    // 從角色後方拋入前方相鄰格、彈跳 onBounce 接音效、定格裁判點數
    const dicePhysics = new DicePhysics(scene, {
      tileSize: TILE,
      sizeRatio: 0.4,
      floorY: PATH_H,
      arenaHalfSize: 1.5,
      onBounce: (ev) => playDiceBounce(ev.volume),
    });
    /* rollDice(values): Promise<void> —— 固定介面。落點＝角色前方
       相鄰格往棋盤中央偏一點（跟隨鏡頭看得到、不擋角色），行進
       方向＝棋子前進方向；物理預模擬＋對稱預旋轉保證定格點數。 */
    const rollDice = (values: [number, number]): Promise<void> => {
      const pr = propsRef.current;
      const turnTile = pr.displayPos[pr.state.turn] ?? pr.state.players[pr.state.turn]?.pos ?? 0;
      const a = tileCell(turnTile);
      const b = tileCell((turnTile + 1) % 40);
      const pa = cellPos(a.col, a.row);
      const pb = cellPos(b.col, b.row);
      const travel = pb.clone().sub(pa);
      travel.y = 0;
      if (travel.lengthSq() < 0.01) travel.set(0, 0, 1);
      travel.normalize();
      const toCenter = pa.clone().multiplyScalar(-1);
      toCenter.y = 0;
      if (toCenter.lengthSq() > 0.01) toCenter.normalize();
      const center = pa.clone()
        .addScaledVector(travel, CELL)
        .addScaledVector(toCenter, 0.3);
      dicePhysics.setLanding({ x: center.x, z: center.z }, { x: travel.x, z: travel.z });
      return dicePhysics.rollDice(values).then((result) => {
        (window as unknown as { __monoDice?: unknown }).__monoDice = {
          values, actual: result.values, verified: result.verified,
          bounces: result.bounces, durationSec: result.durationSec,
          size: dicePhysics.dieSize,
        };
      });
    };
    // 驗證用：物理骰子點數核對（20 次預模擬全對才算整合完成）
    (window as unknown as { __monoDiceVerify?: unknown }).__monoDiceVerify =
      (n = 20) => {
        const t0 = performance.now();
        const runs = [];
        for (let i = 0; i < n; i++) {
          const pair: [number, number] = [
            Math.floor(Math.random() * 6) + 1,
            Math.floor(Math.random() * 6) + 1,
          ];
          runs.push(dicePhysics.verifySingleSimulation(pair));
        }
        return {
          total: n,
          matched: runs.filter((r) => r.matched).length,
          allBounces23: runs.every((r) => r.bounces.every((b) => b >= 2 && b <= 3)),
          msPerRoll: Number(((performance.now() - t0) / n).toFixed(1)),
          runs,
        };
      };
    diceCtlRef.current = { rollDice };
    (window as unknown as { __monoRollDice?: unknown }).__monoRollDice = rollDice;
    // 驗證用：九隻 3D 人物排排站（公園中央一列、鏡頭拉遠 12 秒）
    let lineupUntil = 0;
    let lineupDist = 21;
    let lineupFront = false;
    let lineupGroup: THREE.Group | null = null;
    (window as unknown as { __monoLineup?: unknown }).__monoLineup = () => {
      if (lineupGroup) scene.remove(lineupGroup);
      lineupGroup = new THREE.Group();
      const baseColors = ["#e74c3c", "#3498db", "#2ecc71", "#f39c12", "#9b59b6",
        "#1abc9c", "#e67e22", "#fd79a8", "#00b894"];
      for (let i = 0; i < 9; i++) {
        const rig = createCharacter(i, baseColors[i] ?? "#e74c3c");
        rig.group.position.set((i - 4) * 1.42, 0.14, 2.6);
        rig.group.rotation.y = 0;
        lineupGroup.add(rig.group);
      }
      scene.add(lineupGroup);
      lineupDist = 21;
      lineupFront = false;
      lineupUntil = performance.now() + 30000;
      return "lineup-9";
    };
    // 驗證用：九隻 3×3 正面排排站（正對鏡頭、同一角度，
    // 與官方實體圖同版式並排對照比例；三列同 z 階梯抬高）
    (window as unknown as { __monoLovelyGrid?: unknown }).__monoLovelyGrid = () => {
      if (lineupGroup) scene.remove(lineupGroup);
      lineupGroup = new THREE.Group();
      const baseColors = ["#e74c3c", "#3498db", "#2ecc71", "#f39c12", "#9b59b6",
        "#1abc9c", "#e67e22", "#fd79a8", "#00b894"];
      for (let i = 0; i < 9; i++) {
        const rig = createCharacter(i, baseColors[i] ?? "#e74c3c");
        const row = Math.floor(i / 3);
        rig.group.position.set(((i % 3) - 1) * 1.7, 0.14 + (2 - row) * 2.25, 2.6);
        rig.group.rotation.y = 0;
        lineupGroup.add(rig.group);
      }
      scene.add(lineupGroup);
      lineupDist = 11.5;
      lineupFront = true;
      lineupUntil = performance.now() + 60000;
      return "lovely-grid-9-front";
    };

    // 鏡頭狀態
    const cam = {
      target: new THREE.Vector3(0, 0, 6),
      dir: FOLLOW_DIR.clone(),
      dist: FOLLOW_DIST,
      manualDist: FOLLOW_DIST,
      panTarget: null as THREE.Vector3 | null,
    };
    camCtlRef.current = {
      resetFollow: () => { cam.panTarget = null; cam.manualDist = FOLLOW_DIST; },
      panTo: (fx, fy) => {
        cam.panTarget = new THREE.Vector3(
          THREE.MathUtils.clamp((fx - 0.5) * COLS * CELL, -11, 11), 0,
          THREE.MathUtils.clamp((fy - 0.5) * ROWS * CELL, -15, 15));
      },
    };

    // 尺寸
    const resize = () => {
      const w = wrap.clientWidth || 1;
      const h = wrap.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    // 指標：拖曳平移/捏合縮放/點選 raycast（pointerdown 即時高亮）
    const pointers = new Map<number, { x: number; y: number }>();
    let pinchDist = 0;
    let downAt = 0;
    let downPos = { x: 0, y: 0 };
    let downTile: number | null = null;
    let panning = false;
    const el = renderer.domElement;
    const pickTile = (clientX: number, clientY: number): number | null => {
      const rect = el.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1,
      );
      const ray = new THREE.Raycaster();
      ray.setFromCamera(ndc, camera);
      // 先打放大命中盒（80 盒、快），沒中才打建築群組
      const hits = ray.intersectObjects(hitBoxMeshes, false);
      if (hits.length === 0) hits.push(...ray.intersectObjects(hitMeshes, true));
      for (const hit of hits) {
        let o: THREE.Object3D | null = hit.object;
        while (o && o.userData.tileIndex === undefined) o = o.parent;
        if (o) return o.userData.tileIndex as number;
      }
      // 保底：投影到路徑頂面平面，找最近格（路徑或地塊中心 2.1 內）
      const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -PATH_H);
      const pt = new THREE.Vector3();
      if (!ray.ray.intersectPlane(plane, pt)) return null;
      let best: number | null = null;
      let bestD = 2.7;
      TILES.forEach((_, i) => {
        const { col, row } = tileCell(i);
        const p = cellPos(col, row);
        const d = Math.hypot(pt.x - p.x, pt.z - p.z);
        if (d < bestD) { bestD = d; best = i; }
        const lot = lotCell(i);
        if (lot) {
          const lp = cellPos(lot.col, lot.row);
          const dl = Math.hypot(pt.x - lp.x, pt.z - lp.z);
          if (dl < bestD) { bestD = dl; best = i; }
        }
      });
      return best;
    };
    const showPreview = (tile: number | null) => {
      previewTile = tile;
      previewUntil = performance.now() + 650;
      if (tile !== null) {
        const { col, row } = tileCell(tile);
        const p = cellPos(col, row);
        previewRing.position.x = p.x;
        previewRing.position.z = p.z;
        previewRing.visible = true;
      } else previewRing.visible = false;
    };
    const onDown = (e: PointerEvent) => {
      const tDown = performance.now();
      try { el.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 1) {
        downAt = tDown;
        downPos = { x: e.clientX, y: e.clientY };
        panning = false;
        // 立刻 raycast＋高亮（不等 pointerup）：回饋 <100ms
        downTile = pickTile(e.clientX, e.clientY);
        showPreview(downTile);
        (window as unknown as { __monoTap?: unknown }).__monoTap = {
          tile: downTile, feedbackMs: performance.now() - tDown, at: tDown,
        };
      }
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinchDist = Math.hypot(a!.x - b!.x, a!.y - b!.y);
        showPreview(null);
      }
    };
    const onMove = (e: PointerEvent) => {
      const prev = pointers.get(e.pointerId);
      if (!prev) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const pr = propsRef.current;
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a!.x - b!.x, a!.y - b!.y);
        if (pinchDist > 0 && pr.zoomMode === "zoom") {
          cam.manualDist = THREE.MathUtils.clamp(
            cam.manualDist * (pinchDist / d), FOLLOW_DIST / 1.6, FOLLOW_DIST / 0.8);
        }
        pinchDist = d;
        return;
      }
      if (pointers.size !== 1 || pr.zoomMode !== "zoom") return;
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      // 拖曳門檻 14px：點選的手指漂移不先把鏡頭拖走
      const disp = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      if (disp > 14) {
        if (!panning) {
          panning = true;
          showPreview(null);
          if (!cam.panTarget) {
            cam.panTarget = cam.target.clone();
            pr.onUserPan();
          }
        }
        const scale = cam.dist * 0.0016;
        const right = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 0);
        right.y = 0; right.normalize();
        const fwd = new THREE.Vector3();
        camera.getWorldDirection(fwd);
        fwd.y = 0; fwd.normalize();
        cam.panTarget!.addScaledVector(right, -dx * scale);
        cam.panTarget!.addScaledVector(fwd, dy * scale);
        cam.panTarget!.x = THREE.MathUtils.clamp(cam.panTarget!.x, -11, 11);
        cam.panTarget!.z = THREE.MathUtils.clamp(cam.panTarget!.z, -15, 15);
        cam.panTarget!.y = 0;
      }
    };
    const onUp = (e: PointerEvent) => {
      const disp = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      const dtMs = performance.now() - downAt;
      // 點選判定：位移 <12px 且 <300ms；慢按但位移 <8px 也算
      const wasTap = pointers.size === 1 && !panning
        && ((disp < 12 && dtMs < 300) || (disp < 8 && dtMs < 650));
      pointers.delete(e.pointerId);
      if (!wasTap) return;
      const tile = pickTile(e.clientX, e.clientY) ?? downTile;
      if (tile !== null) {
        showPreview(tile);
        propsRef.current.onSelectTile(tile);
      }
    };
    const onWheel = (e: WheelEvent) => {
      if (propsRef.current.zoomMode !== "zoom") return;
      e.preventDefault();
      cam.manualDist = THREE.MathUtils.clamp(
        cam.manualDist * (e.deltaY > 0 ? 1.09 : 0.92), FOLLOW_DIST / 1.6, FOLLOW_DIST / 0.8);
    };
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("wheel", onWheel, { passive: false });

    // 主迴圈
    let raf = 0;
    let last = performance.now();
    let frames = 0;
    let fpsT0 = last;
    let viewT0 = 0;
    const tmpV = new THREE.Vector3();
    const project = (world: THREE.Vector3, elx: HTMLDivElement | null, dyPx: number): boolean => {
      if (!elx) return false;
      tmpV.copy(world).project(camera);
      if (tmpV.z > 1 || tmpV.z < -1) { elx.style.opacity = "0"; return false; }
      const x = ((tmpV.x + 1) / 2) * wrap.clientWidth;
      const y = ((1 - tmpV.y) / 2) * wrap.clientHeight + dyPx;
      elx.style.transform = `translate(-50%,-100%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
      elx.style.opacity = "1";
      return true;
    };
    const animate = () => {
      raf = requestAnimationFrame(animate);
      const nowMs = performance.now();
      const rawDt = (nowMs - last) / 1000;
      const dt = Math.min(0.05, rawDt);
      last = nowMs;
      const pr = propsRef.current;
      const st = pr.state;
      try {
        // 角色同步與跳步
        const groups = new Map<number, number[]>();
        st.players.forEach((p, pi) => {
          if (p.bankrupt) return;
          const pos = pr.displayPos[pi] ?? p.pos;
          const arr = groups.get(pos) ?? [];
          arr.push(pi);
          groups.set(pos, arr);
        });
        st.players.forEach((p, pi) => {
          let pawn = pawns.get(pi);
          const avatarIdx = ((p.avatar % pr.avatarImgs.length) + pr.avatarImgs.length) % pr.avatarImgs.length;
          if (!pawn || pawn.color !== p.color || pawn.avatar !== avatarIdx) {
            if (pawn) scene.remove(pawn.group);
            const rig = createPawnCharacter(avatarIdx, p.color, pr.pawnStyle ?? "generic");
            const group = rig.group;
            scene.add(group);
            const pos0 = pr.displayPos[pi] ?? p.pos;
            pawn = {
              group, body: rig.body, shadow: rig.shadow, avatar: avatarIdx,
              happyUntil: 0, owned: -1,
              tile: pos0, from: pawnPos(pos0, 0, 1), to: pawnPos(pos0, 0, 1),
              t0: nowMs, animating: false, squashUntil: 0, color: p.color,
            };
            group.position.copy(pawn.to);
            pawns.set(pi, pawn);
          }
          pawn.group.visible = !p.bankrupt;
          if (p.bankrupt) return;
          const pos = pr.displayPos[pi] ?? p.pos;
          const same = groups.get(pos) ?? [pi];
          const k = same.indexOf(pi);
          const dest = pawnPos(pos, k, same.length);
          if (!pawn.animating && pawn.tile !== pos) {
            pawn.from = pawn.group.position.clone();
            pawn.to = dest;
            pawn.t0 = nowMs;
            pawn.animating = true;
            pawn.tile = pos;
          }
          if (pawn.animating) {
            const t = Math.min(1, (nowMs - pawn.t0) / 170);
            pawn.group.position.lerpVectors(pawn.from, pawn.to, t);
            pawn.group.position.y = PATH_H + Math.sin(t * Math.PI) * 0.55;
            const dirx = pawn.to.x - pawn.from.x;
            const dirz = pawn.to.z - pawn.from.z;
            if (Math.abs(dirx) + Math.abs(dirz) > 0.01) {
              const want = Math.atan2(dirx, dirz);
              let cur = pawn.group.rotation.y;
              let diff = want - cur;
              while (diff > Math.PI) diff -= Math.PI * 2;
              while (diff < -Math.PI) diff += Math.PI * 2;
              cur += diff * Math.min(1, dt * 14);
              pawn.group.rotation.y = cur;
            }
            if (t >= 1) {
              pawn.animating = false;
              pawn.squashUntil = nowMs + 110;
              pawn.group.position.copy(pawn.to);
            }
          } else {
            pawn.group.position.x += (dest.x - pawn.group.position.x) * Math.min(1, dt * 8);
            pawn.group.position.z += (dest.z - pawn.group.position.z) * Math.min(1, dt * 8);
            const isTurn = st.turn === pi && st.phase === "playing";
            pawn.group.position.y = PATH_H + (!reduced && isTurn ? Math.abs(Math.sin(nowMs / 280)) * 0.09 : 0);
          }
          if (nowMs < pawn.squashUntil && !reduced) {
            const s = 1 - (pawn.squashUntil - nowMs) / 110;
            const sy = 0.84 + 0.16 * s;
            pawn.group.scale.set(2 - sy > 1.1 ? 1.1 : 2 - sy, sy, 2 - sy > 1.1 ? 1.1 : 2 - sy);
          } else {
            pawn.group.scale.set(1, 1, 1);
          }
          // 買地開心跳：名下地產變多就跳兩下
          const ownedNow = Object.values(st.owners).filter((o) => o === pi).length;
          if (pawn.owned >= 0 && ownedNow > pawn.owned && !reduced) {
            pawn.happyUntil = nowMs + 720;
          }
          pawn.owned = ownedNow;
          if (!pawn.animating && nowMs < pawn.happyUntil) {
            const hu = 1 - (pawn.happyUntil - nowMs) / 720;
            pawn.group.position.y = PATH_H + Math.abs(Math.sin(hu * Math.PI * 2)) * 0.42;
            pawn.body.rotation.z = Math.sin(hu * Math.PI * 4) * 0.14;
          } else if (!reduced) {
            // 待機呼吸搖擺（每隻相位不同）；跳步時身體前傾
            const ph = pi * 1.7;
            pawn.body.rotation.z = pawn.animating
              ? Math.sin(Math.min(1, (nowMs - pawn.t0) / 170) * Math.PI) * 0.1
              : Math.sin(nowMs / 520 + ph) * 0.045;
            pawn.body.rotation.x = pawn.animating ? 0.16 : Math.sin(nowMs / 640 + ph) * 0.03;
            const breathe = 1 + Math.sin(nowMs / 520 + ph) * 0.018;
            pawn.body.scale.set(1, breathe, 1);
          }
          // 柔影留在地面：反向補償跳躍高度、縮小變淡
          const lift = Math.max(0, pawn.group.position.y - PATH_H);
          pawn.shadow.position.y = 0.02 - lift;
          const shS = Math.max(0.55, 1 - lift * 0.45);
          pawn.shadow.scale.set(shS, shS, 1);
          (pawn.shadow.material as THREE.MeshBasicMaterial).opacity =
            Math.max(0.12, 0.3 - lift * 0.18);
        });
        // 旋轉件（水車/風力）
        if (!reduced) for (const s of spinners) s.rotation.z += dt * 1.6;
        // 高亮框
        const turnPos = pr.displayPos[st.turn] ?? st.players[st.turn]?.pos ?? 0;
        const tc = tileCell(turnPos);
        const tp = cellPos(tc.col, tc.row);
        turnRing.position.x = tp.x;
        turnRing.position.z = tp.z;
        (turnRing.material as THREE.MeshBasicMaterial).opacity = 0.4 + Math.sin(nowMs / 300) * 0.18;
        turnRing.visible = st.phase === "playing";
        if (pr.selectedTile !== null) {
          const sc = tileCell(pr.selectedTile);
          const sp = cellPos(sc.col, sc.row);
          selRing.position.x = sp.x;
          selRing.position.z = sp.z;
          selRing.visible = true;
        } else selRing.visible = false;
        if (previewTile !== null && nowMs < previewUntil) {
          previewRing.visible = true;
          const s = 1 + Math.sin(nowMs / 70) * 0.05;
          previewRing.scale.set(s, 1, s);
          (previewRing.material as THREE.MeshBasicMaterial).opacity = 0.75;
        } else {
          previewRing.visible = false;
          previewTile = null;
        }

        // 鏡頭
        const focusPawn = pawns.get(pr.focusIdx);
        const desiredTarget = new THREE.Vector3();
        let desiredDist = cam.manualDist;
        const desiredDir = new THREE.Vector3();
        // 一頁式棋盤容器較高窄：鏡頭距離依實際容器比例拉遠，
        // 角色不貼邊、橫向視野維持約 8–12 格
        const aspectComp = THREE.MathUtils.clamp(0.85 / (camera.aspect || 0.85), 1, 1.35);
        if (nowMs < lineupUntil) {
          if (lineupFront) {
            // 正對鏡頭：水平視角、注視九隻中央，與實體圖同角度
            desiredTarget.set(0, 2.55, 2.6);
            desiredDist = lineupDist;
            desiredDir.set(0, 0.02, 1).normalize();
          } else {
            desiredTarget.set(0, 0, 1.6);
            desiredDist = lineupDist * aspectComp;
            desiredDir.set(0.1, 0.62, 0.78).normalize();
          }
        } else if (pr.zoomMode === "full") {
          desiredTarget.set(0, 0, 0);
          desiredDist = 37 * aspectComp;
          desiredDir.set(0, 1.15, 0.72).normalize();
        } else if (cam.panTarget && !pr.following) {
          desiredDist = cam.manualDist * aspectComp;
          desiredTarget.copy(cam.panTarget);
          desiredDir.copy(FOLLOW_DIR);
        } else {
          desiredTarget.copy(focusPawn ? focusPawn.group.position : new THREE.Vector3(0, 0, 6));
          desiredTarget.y = 0;
          // 角色在邊/角落時鏡頭目標往棋盤中心收，島外天空不占畫面
          desiredTarget.x = THREE.MathUtils.clamp(desiredTarget.x, -9.8, 9.8);
          desiredTarget.z = THREE.MathUtils.clamp(desiredTarget.z, -9.8, 9.8);
          desiredDist = cam.manualDist * aspectComp;
          desiredDir.copy(FOLLOW_DIR);
        }
        const damp = 1 - Math.exp(-Math.min(0.25, rawDt) * (reduced ? 12 : 4.6));
        cam.target.lerp(desiredTarget, damp);
        cam.dir.lerp(desiredDir, damp).normalize();
        cam.dist += (desiredDist - cam.dist) * damp;
        camera.position.copy(cam.target).addScaledVector(cam.dir, cam.dist);
        const look = cam.target.clone();
        if (pr.zoomMode === "zoom") {
          // 注視點只前移一點：角色在下三分之一、棋盤填滿畫面
          const fwd = new THREE.Vector3(-cam.dir.x, 0, -cam.dir.z).normalize();
          look.addScaledVector(fwd, 0.85);
          look.y += 0.2;
        }
        camera.lookAt(look);
        camera.updateMatrixWorld();
        // 閒置時真 3D 人物緩緩轉向鏡頭（臉看得見）；跳步時面向行進方向
        pawns.forEach((pawn) => {
          if (pawn.animating) return;
          const want = Math.atan2(
            camera.position.x - pawn.group.position.x,
            camera.position.z - pawn.group.position.z);
          let diff = want - pawn.group.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          pawn.group.rotation.y += diff * Math.min(1, dt * 3.5);
        });

        // 物理骰子推進（彈跳回呼音效在模組內觸發）
        dicePhysics.update(dt);

        renderer.render(scene, camera);

        // HTML overlay 投影：地名標籤/頭像徽章/步數氣泡
        TILES.forEach((tile, i) => {
          const elx = labelRefs.current[i];
          if (!elx) return;
          const { col, row } = tileCell(i);
          const p = cellPos(col, row);
          const isCorner = lotCell(i) === null;
          const near = p.distanceTo(cam.target) < 9.6;
          const show = pr.zoomMode === "full" ? isCorner : near;
          if (!show) { elx.style.opacity = "0"; return; }
          project(new THREE.Vector3(p.x, PATH_H + 0.12, p.z), elx, i % 2 === 0 ? 24 : 50);
          void tile;
        });
        st.players.forEach((p, pi) => {
          const elx = badgeRefs.current[pi];
          const pawn = pawns.get(pi);
          if (!elx || !pawn || p.bankrupt) {
            if (elx) elx.style.opacity = "0";
            return;
          }
          const head = pawn.group.position.clone();
          head.y += 2.3;
          project(head, elx, 0);
        });
        const turnPlayer = st.players[st.turn];
        const turnPawn = pawns.get(st.turn);
        if (bubbleRef.current && turnPlayer && turnPawn) {
          const shown = pr.displayPos[st.turn] ?? turnPlayer.pos;
          const remain = (turnPlayer.pos - shown + 40) % 40;
          if (remain > 0 && remain <= 12 && st.phase === "playing") {
            const head = turnPawn.group.position.clone();
            head.y += 2.8;
            project(head, bubbleRef.current, 0);
          } else bubbleRef.current.style.opacity = "0";
        }

        // FPS 量測＋小地圖視口回報
        frames++;
        if (nowMs - fpsT0 >= 1000) {
          const fps = Math.round((frames * 1000) / (nowMs - fpsT0));
          frames = 0;
          fpsT0 = nowMs;
          if (fpsRef.current) fpsRef.current.textContent = `${fps} FPS`;
          (window as unknown as { __monoFps?: number }).__monoFps = fps;
        }
        if (pr.onViewChange && nowMs - viewT0 > 220) {
          viewT0 = nowMs;
          const visW = 2 * cam.dist * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect;
          const visH = 2 * cam.dist * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
          pr.onViewChange({
            cx: cam.target.x / (COLS * CELL) + 0.5,
            cy: cam.target.z / (ROWS * CELL) + 0.5,
            w: Math.min(1, visW / (COLS * CELL)),
            h: Math.min(1, visH / (ROWS * CELL)),
          });
        }
      } catch (err) {
        console.error("Board3D frame error", err);
      }
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("wheel", onWheel);
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          const ms = Array.isArray(o.material) ? o.material : [o.material];
          for (const m of ms) {
            const sm = m as THREE.MeshStandardMaterial;
            if (sm.map) sm.map.dispose();
          }
        }
      });
      dicePhysics.dispose();
      for (const m of matCache.values()) m.dispose();
      matCache.clear();
      disposeCharacterCaches();
      renderer.dispose();
      wrap.removeChild(renderer.domElement);
      rebuildRef.current = null;
      diceCtlRef.current = null;
      camCtlRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const st = props.state;
  const turnPlayer = st.players[st.turn];
  const shownTurn = props.displayPos[st.turn] ?? turnPlayer?.pos ?? 0;
  const remain = turnPlayer ? (turnPlayer.pos - shownTurn + 40) % 40 : 0;
  return (
    <div ref={wrapRef} className="absolute inset-0 overflow-hidden" role="grid" aria-label="地產大亨 3D 棋盤">
      {/* HTML overlay：地名標籤（投影定位） */}
      {TILES.map((tile, i) => (
        <div
          key={i}
          ref={(elx) => { labelRefs.current[i] = elx; }}
          aria-hidden
          className="pointer-events-none absolute left-0 top-0 z-10 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-black shadow"
          style={{
            opacity: 0, color: "#5b4326", background: "rgba(255,248,225,.96)",
            border: `1.5px solid ${tileRim(tile)}`, willChange: "transform,opacity",
          }}
        >
          {tile.n}
          {tile.p ? <span className="ml-1 text-[#b07d10]">${tile.p}</span> : null}
        </div>
      ))}
      {/* HTML overlay：玩家頭像徽章 */}
      {st.players.map((p, pi) => (
        <div
          key={pi}
          ref={(elx) => { badgeRefs.current[pi] = elx; }}
          aria-hidden
          className="pointer-events-none absolute left-0 top-0 z-10"
          style={{ opacity: 0, willChange: "transform,opacity" }}
        >
          <span
            className="relative flex items-center justify-center overflow-hidden rounded-full bg-white shadow"
            style={{ width: 26, height: 26, border: `3px solid ${p.color}` }}
          >
            <img
              src={props.avatarImgs[((p.avatar % props.avatarImgs.length) + props.avatarImgs.length) % props.avatarImgs.length]}
              alt="" draggable={false}
              style={{ width: "100%", height: "100%", objectFit: "contain" }}
            />
          </span>
          {p.aiControlled && (
            <span className="absolute -right-2 -top-1 rounded-full bg-black/65 px-1 text-[9px]">🤖</span>
          )}
        </div>
      ))}
      {/* HTML overlay：步數氣泡 */}
      <div
        ref={bubbleRef}
        aria-hidden
        className="pointer-events-none absolute left-0 top-0 z-10 flex items-center justify-center rounded-full bg-white font-black text-[#1e88e5] shadow-lg"
        style={{
          opacity: 0, width: 34, height: 34, fontSize: 19,
          border: "2px solid #bfe3f7", willChange: "transform,opacity",
        }}
      >
        {remain > 0 && remain <= 12 ? remain : ""}
      </div>
      <div
        ref={fpsRef}
        aria-hidden
        className="pointer-events-none absolute left-2 top-2 z-10 rounded-md bg-black/45 px-1.5 py-0.5 text-[10px] font-bold text-white"
      >
        -- FPS
      </div>
    </div>
  );
}
