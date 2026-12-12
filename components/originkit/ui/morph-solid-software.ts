import type { SolidForm } from "./morph-solid";

type Vec = [number, number, number];
type Material = "shell" | "pad" | "trim" | "grille";
type Face = { points: Vec[]; normal: Vec; surface: Material; detail: number };
type Pose = { x: number; y: number; pitch: number; yaw: number; roll: number; zoom: number };

const TAU = 2 * Math.PI;
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (v: Vec): Vec => {
  const n = Math.hypot(...v) || 1;
  return [v[0] / n, v[1] / n, v[2] / n];
};
const color = (v: number) => Math.round(Math.min(255, Math.max(0, v)));

function makeFaces(form: SolidForm) {
  const faces: Face[] = [];
  function surface(
    rows: number,
    cols: number,
    sample: (u: number, v: number) => [Vec, Vec],
    surface: Material,
  ) {
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const u = row / rows, v = col / cols;
        const nextU = (row + 1) / rows, nextV = (col + 1) / cols;
        faces.push({
          points: [sample(u, v)[0], sample(nextU, v)[0], sample(nextU, nextV)[0], sample(u, nextV)[0]],
          normal: unit(sample((u + nextU) / 2, (v + nextV) / 2)[1]),
          surface,
          detail: Math.sin(row * 7.7 + col * 4.1),
        });
      }
    }
  }

  function chain(radius: number, from: number, to: number, depth: number, thickness: number, material: Material) {
    surface(34, 12, (u, v) => {
      const a = from + (to - from) * u, b = TAU * v;
      const x = Math.cos(a), y = Math.sin(a);
      const n: Vec = [Math.cos(b) * x, Math.cos(b) * y, Math.sin(b)];
      const r = radius + Math.cos(b) * thickness;
      return [[r * x, r * y - .06, depth * Math.sin(b)], n];
    }, material);
  }

  function cup(side: number, rings: [number, number, Material][], y: number, x: number, shape = 1.23) {
    const angle = side * .18, c = Math.cos(angle), s = Math.sin(angle);
    function orient(px: number, py: number, pz: number, normal: boolean): Vec {
      return [
        side * px * c - py * s + (normal ? 0 : side * x),
        side * px * s + py * c + (normal ? 0 : y),
        pz,
      ];
    }
    for (let r = 0; r < rings.length - 1; r++) {
      const [a, ra, material] = rings[r];
      const [b, rb] = rings[r + 1];
      surface(1, 32, (u, v) => {
        const angle = v * TAU, ct = Math.cos(angle), st = Math.sin(angle);
        const radius = ra + (rb - ra) * u;
        return [
          orient(a + (b - a) * u, ct * radius * shape, st * radius, false),
          orient(ra - rb, (b - a) * ct / shape, (b - a) * st, true),
        ];
      }, material);
    }
  }

  if (form === "headphones") {
    chain(.686, -.1, Math.PI + .1, .061, .055, "shell");
    chain(.615, .44, Math.PI - .44, .075, .034, "pad");
    for (const side of [-1, 1]) {
      cup(side, [[-.038, 0, "trim"], [-.038, .041, "trim"], [.038, .041, "trim"], [.038, 0, "trim"]], -.207, .682, 4.9);
      cup(side, [
        [-.16, 0, "pad"], [-.165, .128, "pad"], [-.157, .176, "pad"], [-.119, .216, "pad"],
        [-.050, .229, "pad"], [-.013, .215, "trim"], [.005, .209, "shell"],
        [.074, .225, "shell"], [.116, .215, "shell"], [.136, .192, "trim"],
        [.148, .169, "shell"], [.155, .151, "shell"], [.161, 0, "shell"],
      ], -.435, .655);
    }
  } else if (form === "speaker") {
    function box(rx: number, ry: number, rz: number, zOffset: number, surfaceName: Material) {
      const squircle = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), .34);
      surface(16, 28, (u, v) => {
        const a = (u - .5) * Math.PI, b = v * TAU;
        const q: Vec = [squircle(Math.cos(a)) * squircle(Math.cos(b)), squircle(Math.sin(a)), squircle(Math.cos(a)) * squircle(Math.sin(b))];
        return [[q[0] * rx, q[1] * ry, q[2] * rz + zOffset], [q[0] ** 3, q[1] ** 3, q[2] ** 3]];
      }, surfaceName);
    }
    box(.64, .35, .234, 0, "shell");
    box(.589, .303, .065, .208, "pad");
    box(.552, .273, .041, .25, "grille");
  } else {
    chain(.52, 0, TAU, .22, .22, "shell");
  }

  return faces;
}

const keyLight = unit([-.62, .75, .65]);
const specularLight = unit([-.30, .47, 1.38]);
const edgeLight = unit([.9, -.15, .53]);

export function createSoftwareSolid(canvas: HTMLCanvasElement, form: SolidForm) {
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return null;
  const faces = makeFaces(form);

  return (pose: Pose) => {
    const { width, height } = canvas;
    const cx = Math.cos(pose.pitch), sx = Math.sin(pose.pitch);
    const cy = Math.cos(pose.yaw), sy = Math.sin(pose.yaw);
    const cz = Math.cos(pose.roll), sz = Math.sin(pose.roll);
    const scale = height * 1.9 * pose.zoom;

    function rotate([x, y, z]: Vec): Vec {
      const y1 = cx * y + sx * z, z1 = cx * z - sx * y;
      const x2 = cy * x - sy * z1, z2 = cy * z1 + sy * x;
      return [cz * x2 - sz * y1, sz * x2 + cz * y1, z2];
    }

    const visible = faces.flatMap((face) => {
      const normal = rotate(face.normal);
      if (normal[2] < -.015) return [];
      let depth = 0;
      const points = face.points.map((point) => {
        const [x, y, z] = rotate(point);
        depth += z;
        const perspective = scale / (3.5 - z);
        return [width * .5 + (x + pose.x) * perspective, height * .5 - (y + pose.y) * perspective] as const;
      });
      return [{ ...face, points, normal, depth }];
    }).sort((a, b) => a.depth - b.depth);

    ctx.clearRect(0, 0, width, height);
    ctx.lineWidth = .85;
    ctx.lineJoin = "round";
    for (const { points, normal, surface, detail } of visible) {
      const diffuse = Math.max(0, dot(normal, keyLight));
      const shine = Math.max(0, dot(normal, specularLight)) ** 20;
      const rim = (1 - Math.max(0, normal[2])) ** 3 * .38 + Math.max(0, dot(normal, edgeLight)) ** 7 * .33;
      const palette = surface === "pad" ? [26, 23, 33]
        : surface === "trim" ? [136, 123, 174]
          : surface === "grille" ? [54 + detail * 8, 69 + detail * 8, 65 + detail * 8]
            : form === "speaker" ? [66, 126, 111] : [119, 78, 197];
      const paint = palette.map((v, i) => color(v * (.46 + diffuse * .79) + shine * 115 + rim * [116, 100, 173][i]));
      ctx.fillStyle = ctx.strokeStyle = `rgb(${paint.join(",")})`;
      ctx.beginPath();
      ctx.moveTo(points[0][0], points[0][1]);
      for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  };
}
