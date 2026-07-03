import type { Archetype } from "../content/types";
import { publicAsset } from "../content/assets";
import { normalizeNickname } from "./nickname";

export interface PosterInput {
  nickname: string;
  archetype: Archetype;
}

interface LoadedImage {
  source: CanvasImageSource;
  width: number;
  height: number;
}

export interface PosterEnvironment {
  createCanvas: () => HTMLCanvasElement;
  loadImage: (source: string) => Promise<LoadedImage>;
  fontReady: Promise<unknown>;
}

const POSTER_WIDTH = 1080;
const POSTER_HEIGHT = 1440;
const BACKGROUND_SOURCE = publicAsset("assets/mohai-star-gate-bg.png");

function browserLoadImage(source: string): Promise<LoadedImage> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () =>
      resolve({
        source: image,
        width: image.naturalWidth,
        height: image.naturalHeight,
      });
    image.onerror = () => reject(new Error(`无法载入海报图像：${source}`));
    image.src = source;
  });
}

function browserEnvironment(): PosterEnvironment {
  return {
    createCanvas: () => document.createElement("canvas"),
    loadImage: browserLoadImage,
    fontReady: document.fonts?.ready ?? Promise.resolve(),
  };
}

function drawImageCover(
  context: CanvasRenderingContext2D,
  image: LoadedImage,
  width: number,
  height: number,
): void {
  const sourceRatio = image.width / image.height;
  const targetRatio = width / height;
  let sourceWidth = image.width;
  let sourceHeight = image.height;
  let sourceX = 0;
  let sourceY = 0;

  if (sourceRatio > targetRatio) {
    sourceWidth = image.height * targetRatio;
    sourceX = image.width - sourceWidth;
  } else {
    sourceHeight = image.width / targetRatio;
    sourceY = (image.height - sourceHeight) / 2;
  }

  context.drawImage(
    image.source,
    sourceX,
    sourceY,
    sourceWidth,
    sourceHeight,
    0,
    0,
    width,
    height,
  );
}

function wrapText(
  context: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const characters = Array.from(text);
  const lines: string[] = [];
  let current = "";
  for (const character of characters) {
    const candidate = current + character;
    if (current && context.measureText(candidate).width > maxWidth) {
      lines.push(current);
      current = character;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawLabel(
  context: CanvasRenderingContext2D,
  label: string,
  value: string,
  y: number,
): number {
  context.fillStyle = "rgba(223, 200, 145, 0.72)";
  context.font = '500 24px "Noto Serif SC", "Songti SC", serif';
  context.fillText(label, 96, y);
  context.fillStyle = "#f0e5cb";
  context.font = '500 31px "Noto Serif SC", "Songti SC", serif';
  const lines = wrapText(context, value, 740);
  lines.forEach((line, index) => context.fillText(line, 96, y + 52 + index * 48));
  return y + 76 + lines.length * 48;
}

export async function renderPoster(
  input: PosterInput,
  environment: PosterEnvironment = browserEnvironment(),
): Promise<Blob> {
  const canvas = environment.createCanvas();
  canvas.width = POSTER_WIDTH;
  canvas.height = POSTER_HEIGHT;
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("当前浏览器无法绘制命星海报。");
  }

  await environment.fontReady;
  const [background, emblem] = await Promise.all([
    environment.loadImage(BACKGROUND_SOURCE),
    environment.loadImage(input.archetype.emblem),
  ]);

  drawImageCover(context, background, POSTER_WIDTH, POSTER_HEIGHT);
  context.fillStyle = "rgba(2, 5, 10, 0.46)";
  context.fillRect(0, 0, POSTER_WIDTH, POSTER_HEIGHT);
  context.fillStyle = "rgba(2, 4, 8, 0.55)";
  context.fillRect(0, 0, 650, POSTER_HEIGHT);

  context.strokeStyle = "rgba(203, 167, 91, 0.48)";
  context.lineWidth = 2;
  context.strokeRect(44, 44, POSTER_WIDTH - 88, POSTER_HEIGHT - 88);
  context.strokeStyle = "rgba(203, 167, 91, 0.18)";
  context.strokeRect(57, 57, POSTER_WIDTH - 114, POSTER_HEIGHT - 114);

  context.fillStyle = "#d8b96d";
  context.font = '600 26px "Noto Serif SC", "Songti SC", serif';
  context.fillText("命 星 档 案 · MING XING", 88, 112);

  context.save();
  context.globalAlpha = 0.97;
  context.shadowColor = input.archetype.glow;
  context.shadowBlur = 40;
  context.drawImage(emblem.source, 620, 88, 360, 360);
  context.restore();

  const nickname = normalizeNickname(input.nickname);
  context.fillStyle = "#f2e5c9";
  context.font = '500 40px "Noto Serif SC", "Songti SC", serif';
  context.fillText(nickname, 88, 226);
  context.fillStyle = "rgba(236, 222, 190, 0.58)";
  context.font = '400 22px "Noto Serif SC", "Songti SC", serif';
  context.fillText("于墨海星门前，照见其命星", 88, 274);

  context.fillStyle = "#f4e8cd";
  context.font = '700 124px "Noto Serif SC", "Songti SC", serif';
  context.fillText(input.archetype.name, 82, 438);
  context.fillStyle = input.archetype.accent;
  context.font = '600 44px "Noto Serif SC", "Songti SC", serif';
  context.fillText(input.archetype.epithet, 90, 510);

  context.strokeStyle = "rgba(216, 185, 109, 0.42)";
  context.beginPath();
  context.moveTo(90, 556);
  context.lineTo(960, 556);
  context.stroke();

  context.fillStyle = "#d8b96d";
  context.font = '500 25px "Noto Serif SC", "Songti SC", serif';
  context.fillText(input.archetype.keywords.join("  ·  "), 92, 612);

  let y = drawLabel(context, "天赋", input.archetype.gift, 702);
  y = drawLabel(context, "影面", input.archetype.shadow, y + 16);
  y = drawLabel(context, "当下星谕", `“${input.archetype.oracle}”`, y + 16);
  drawLabel(context, "今日一事", input.archetype.action, y + 16);

  context.fillStyle = "rgba(230, 216, 184, 0.54)";
  context.font = '400 19px "Noto Serif SC", "Songti SC", serif';
  context.fillText("仅供娱乐与自我探索 · 不构成现实决策建议", 88, 1340);
  context.textAlign = "right";
  context.fillText("星河不问来处，只照见此刻的你", 992, 1340);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("命星海报生成失败，请稍后再试。"));
    }, "image/png");
  });
}

export function posterFilename(
  nickname: string,
  archetype: Archetype,
): string {
  const safeNickname =
    normalizeNickname(nickname).replace(/[<>:"/\\|?*\u0000-\u001f]/gu, "") ||
    "旅人";
  return `命星-${safeNickname}-${archetype.name}.png`;
}
