const width = 232;
const height = 152;
const columns = 8;
const rows = 6;
const frames = columns * rows;
const fps = 16;
const duration = (frames - 1) / fps;
const repeat = duration + 0.38;
const pointerRadiusSquared = 14 ** 2;

const palette = ["#8fa3c3", "#7e94ba", "#6a82a9", "#526e9c", "#405e90", "#304f82", "#263d69"];
type Pointer = { x: number; y: number };
export type SportClip = Uint8Array<ArrayBuffer>;

export async function loadSportClip(src: string): Promise<SportClip> {
  const image = new Image();
  image.crossOrigin = "anonymous";
  image.src = src;
  await image.decode();

  if (image.naturalWidth !== width * columns || image.naturalHeight !== height * rows) {
    throw new Error("Invalid sport illustration dimensions");
  }

  const atlas = document.createElement("canvas");
  atlas.width = image.naturalWidth;
  atlas.height = image.naturalHeight;
  const ctx = atlas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Canvas unavailable");

  ctx.drawImage(image, 0, 0);
  const rgba = ctx.getImageData(0, 0, atlas.width, atlas.height).data;
  const shade = new Uint8Array(rgba.length / 4);
  for (let i = 0; i < shade.length; i++) shade[i] = rgba[i * 4];
  return shade;
}

function frameOffset(frame: number) {
  return Math.floor(frame / columns) * height * width * columns + (frame % columns) * width;
}

export function createSportRenderer(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const points: { x: number; y: number; pixel: number; radius: number; seed: number; value: number; dx: number; dy: number }[] = [];
  let seed = 34251;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  for (let y = 1; y < height - 1; y += 1.6) {
    for (let x = 1; x < width - 1; x += 1.6) {
      const px = x + (random() - .5) * 1.1;
      const py = y + (random() - .5) * 1.1;
      points.push({
        x: px, y: py, pixel: Math.round(py) * width * columns + Math.round(px),
        radius: .23 + random() * .17, seed: random(), value: 0, dx: 0, dy: 0,
      });
    }
  }

  canvas.width = width * 3;
  canvas.height = height * 3;
  ctx.scale(3, 3);

  let hasPainted = false;
  return {
    draw(clip: SportClip, seconds: number, pointer: Pointer | null, immediate: boolean) {
      const time = seconds % repeat;
      const position = Math.min(time, duration) * fps;
      const a = Math.floor(position);
      const b = time >= duration ? 0 : Math.min(a + 1, frames - 1);
      const mix = time >= duration ? (time - duration) / (repeat - duration) : position - a;
      const source = frameOffset(a), target = frameOffset(b);
      const paths = palette.map(() => new Path2D());
      const blend = immediate || !hasPainted ? 1 : .68;
      const cursor = pointer && !immediate ? { x: pointer.x * width, y: pointer.y * height } : null;
      ctx.clearRect(0, 0, width, height);

      for (const point of points) {
        const next = clip[source + point.pixel] * (1 - mix) + clip[target + point.pixel] * mix;
        point.value += (next - point.value) * blend;
        if (point.value < 34) {
          point.dx = point.dy = 0;
          continue;
        }

        let dx = 0, dy = 0;
        if (cursor) {
          const vx = point.x - cursor.x;
          const vy = point.y - cursor.y;
          const distanceSquared = vx * vx + vy * vy;
          if (distanceSquared < pointerRadiusSquared) {
            // Bend the dots around the pointer with a small outward drift.
            const bend = (1 - distanceSquared / pointerRadiusSquared) ** 2 * (.3 + point.seed * .12);
            dx = (.35 * vx - vy) * bend;
            dy = (vx + .35 * vy) * bend;
          }
        }
        point.dx = immediate ? 0 : point.dx + (dx - point.dx) * .42;
        point.dy = immediate ? 0 : point.dy + (dy - point.dy) * .42;

        const ink = Math.min(palette.length - 1, Math.floor((point.value - 34) / 33));
        const radius = point.radius + ink * .035;
        const x = point.x + point.dx, y = point.y + point.dy;
        const path = paths[ink];
        path.moveTo(x + radius, y);
        path.arc(x, y, radius, 0, 2 * Math.PI);
      }
      for (let i = 0; i < paths.length; i++) {
        ctx.fillStyle = palette[i];
        ctx.fill(paths[i]);
      }
      if (!hasPainted) canvas.dataset.painted = "true";
      hasPainted = true;
    },
  };
}
