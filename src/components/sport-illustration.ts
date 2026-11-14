import type { Athlete, Point, Pose } from "@/content/sport-poses";
type Pair = readonly [Point, Point];

function mix(from: Point, to: Point, amount: number): Point {
  return [from[0] + (to[0] - from[0]) * amount, from[1] + (to[1] - from[1]) * amount];
}

function normal(from: Point, to: Point): Point {
  const x = to[0] - from[0], y = to[1] - from[1];
  const length = Math.hypot(x, y) || 1;
  return [-y / length, x / length];
}

function shift(point: Point, direction: Point, distance: number): Point {
  return [point[0] + direction[0] * distance, point[1] + direction[1] * distance];
}

export function blendPose(from: Pose, to: Pose, amount: number): Pose {
  function athlete(start: Athlete, end: Athlete): Athlete {
    const pair = (key: keyof Omit<Athlete, "head" | "kit">): Pair =>
      [mix(start[key][0], end[key][0], amount), mix(start[key][1], end[key][1], amount)];
    return {
      head: mix(start.head, end.head, amount), kit: amount < .5 ? start.kit : end.kit,
      shoulders: pair("shoulders"), elbows: pair("elbows"), hands: pair("hands"),
      hips: pair("hips"), knees: pair("knees"), feet: pair("feet"),
    };
  }
  return [athlete(from[0], to[0]), athlete(from[1], to[1])];
}

function weave(
  ctx: CanvasRenderingContext2D,
  [start, bend, end]: readonly [Point, Point, Point],
  [upper, middle, lower]: readonly [number, number, number],
  count = 12,
) {
  const first = normal(start, bend), last = normal(bend, end);
  const across = mix(first, last, .5);
  for (let strand = 0; strand <= count; strand++) {
    const position = 2 * strand / count - 1;
    const a = shift(start, first, upper * position);
    const b = shift(bend, across, middle * position);
    const c = shift(end, last, lower * position);
    ctx.globalAlpha = strand === 0 || strand === count ? .82 : .41 + .21 * Math.sin(strand * 2.1) ** 2;
    ctx.beginPath();
    ctx.moveTo(...a);
    ctx.lineTo(...mix(a, b, .64));
    ctx.quadraticCurveTo(...b, ...mix(b, c, .33));
    ctx.lineTo(...c);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawAthlete(ctx: CanvasRenderingContext2D, athlete: Athlete, ink: string, facing: number) {
  const { head, shoulders, elbows, hands, hips, knees, feet, kit } = athlete;
  const gi = kit === "gi";
  const gloves = kit === "gloves";
  const neck = mix(...shoulders, .5);
  ctx.strokeStyle = ink;
  ctx.lineWidth = .96;

  function arm(side: 0 | 1) {
    weave(ctx, [mix(shoulders[side], neck, .18), elbows[side], hands[side]], gi ? [10, 8, 5.5] : [8, 6, 4.5]);
    const [x, y] = hands[side];
    ctx.beginPath();
    ctx.ellipse(x, y, gloves ? 9 : 6.5, gloves ? 8 : 4.5, .35 * facing, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(x, y, gloves ? 6.8 : 4.2, gloves ? 5.5 : 2.5, .35 * facing, 0, Math.PI * 2);
    ctx.stroke();
  }

  function leg(side: 0 | 1) {
    const rise = mix(hips[side], shoulders[side], .13);
    weave(ctx, [rise, knees[side], feet[side]], gi ? [12, 10, 7] : [11, 8.5, 4.5]);
    const [x, y] = feet[side];
    ctx.beginPath();
    ctx.ellipse(x + 5 * facing, y + 1, 11, 4, .1 * facing, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(x + 5 * facing, y + 1, 8, 2, .1 * facing, 0, Math.PI * 2);
    ctx.stroke();
  }

  leg(0);
  arm(0);
  for (let strand = 0; strand <= 25; strand++) {
    const fraction = strand / 25;
    const top = mix(...shoulders, fraction);
    const bottom = mix(...hips, fraction);
    const waist = mix(top, bottom, .61);
    ctx.globalAlpha = strand === 0 || strand === 25 ? .9 : .45 + .19 * Math.cos(strand * .9) ** 2;
    ctx.beginPath();
    ctx.moveTo(...top);
    ctx.quadraticCurveTo(waist[0] + (fraction - .5) * -9, waist[1], ...bottom);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  if (gi) {
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(...mix(...shoulders, .24));
    ctx.lineTo(...mix(...hips, .77));
    ctx.moveTo(...mix(...shoulders, .73));
    ctx.lineTo(...mix(...hips, .33));
    ctx.moveTo(...mix(shoulders[0], hips[0], .86));
    ctx.lineTo(...mix(shoulders[1], hips[1], .86));
    ctx.stroke();
    ctx.lineWidth = .96;
  }

  leg(1);
  arm(1);
  weave(ctx, [head, mix(head, neck, .65), neck], [6, 6, 7], 7);

  ctx.save();
  ctx.translate(...head);
  ctx.rotate(Math.atan2(neck[1] - head[1], neck[0] - head[0]) - Math.PI / 2);
  ctx.beginPath();
  ctx.ellipse(0, 0, 13, 16.5, 0, 0, Math.PI * 2);
  ctx.stroke();
  for (let strand = -5; strand <= 5; strand++) {
    const y = strand * 2.75;
    const width = 13 * Math.sqrt(1 - (y / 16.5) ** 2);
    ctx.globalAlpha = .53;
    ctx.beginPath();
    ctx.moveTo(-width, y);
    ctx.quadraticCurveTo(1.5 * facing, y + 3.2, width, y);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawSport(canvas: HTMLCanvasElement, pose: Pose) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const top = Math.min(...pose.map(({ head, hands, feet }) =>
    Math.min(head[1] - 18, hands[0][1] - 10, hands[1][1] - 10, feet[0][1] - 5, feet[1][1] - 5),
  ));
  const scale = canvas.width / 480;
  ctx.resetTransform();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, -20 * scale, (145 - (top + 329) / 2) * scale);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#a8b3cd";
  ctx.lineWidth = .7;
  ctx.beginPath();
  ctx.ellipse(262, 306, 199, 21, 0, 0, Math.PI * 2);
  ctx.moveTo(82, 318);
  ctx.lineTo(440, 318);
  ctx.stroke();
  drawAthlete(ctx, pose[1], "#405273", -1);
  drawAthlete(ctx, pose[0], "#2343bd", 1);
}
