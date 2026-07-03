import { describe, expect, it, vi } from "vitest";
import { ARCHETYPES } from "../content/destiny";
import {
  posterFilename,
  renderPoster,
  type PosterEnvironment,
} from "./poster";

function createPosterHarness() {
  const calls: string[] = [];
  const context = {
    clearRect: vi.fn(),
    drawImage: vi.fn(),
    fillRect: vi.fn(),
    strokeRect: vi.fn(),
    fillText: vi.fn((text: string) => calls.push(text)),
    measureText: vi.fn((text: string) => ({ width: text.length * 34 })),
    save: vi.fn(),
    restore: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    stroke: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    setTransform: vi.fn(),
    createLinearGradient: vi.fn(() => ({
      addColorStop: vi.fn(),
    })),
    globalAlpha: 1,
    globalCompositeOperation: "source-over",
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    font: "",
    textAlign: "left",
    textBaseline: "alphabetic",
    letterSpacing: "0px",
    shadowColor: "",
    shadowBlur: 0,
  };
  const canvas = document.createElement("canvas");
  vi.spyOn(canvas, "getContext").mockReturnValue(
    context as unknown as CanvasRenderingContext2D,
  );
  vi.spyOn(canvas, "toBlob").mockImplementation((callback) => {
    callback(new Blob(["mingxing"], { type: "image/png" }));
  });
  const environment: PosterEnvironment = {
    createCanvas: () => canvas,
    loadImage: vi.fn(async () => ({
      source: {} as CanvasImageSource,
      width: 1536,
      height: 864,
    })),
    fontReady: Promise.resolve(),
  };

  return { calls, canvas, context, environment };
}

describe("renderPoster", () => {
  it("renders a 1080 by 1440 PNG containing the selected result", async () => {
    const harness = createPosterHarness();

    const blob = await renderPoster(
      { nickname: "长安", archetype: ARCHETYPES.moshu },
      harness.environment,
    );

    expect(harness.canvas.width).toBe(1080);
    expect(harness.canvas.height).toBe(1440);
    expect(blob.type).toBe("image/png");
    expect(harness.calls).toEqual(
      expect.arrayContaining(["长安", "墨枢", "破旧启新", "当下星谕"]),
    );
    expect(harness.context.drawImage).toHaveBeenCalledTimes(2);
  });

  it("fails clearly when the browser cannot encode a PNG", async () => {
    const harness = createPosterHarness();
    vi.spyOn(harness.canvas, "toBlob").mockImplementation((callback) => {
      callback(null);
    });

    await expect(
      renderPoster(
        { nickname: "旅人", archetype: ARCHETYPES.zichen },
        harness.environment,
      ),
    ).rejects.toThrow(/海报/);
  });
});

describe("posterFilename", () => {
  it("removes filename control characters", () => {
    expect(posterFilename("星/河:*?", ARCHETYPES.chiyao)).toBe(
      "命星-星河-赤曜.png",
    );
  });
});
