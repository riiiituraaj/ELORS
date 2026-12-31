import * as T from "three";

export function surface(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  draw(ctx);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function screenTexture() {
  return surface(1000, 600, (ctx) => {
    const gradient = ctx.createLinearGradient(0, 0, 860, 600);
    gradient.addColorStop(0, "#202226");
    gradient.addColorStop(0.45, "#07080a");
    gradient.addColorStop(1, "#020305");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1000, 600);
    ctx.fillStyle = "#eff1f3";
    ctx.font = "36px Arial";
    ctx.fillText("09:41", 45, 60);
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#eee";
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(930, 62, 8 + i * 11, -2.36, -0.78);
      ctx.stroke();
    }
    ctx.textAlign = "center";
    ctx.font = "64px Arial";
    ctx.fillText("Good morning.", 500, 237);
    for (let i = 0; i < 68; i++) {
      ctx.beginPath();
      const p = i / 67;
      for (let x = -10; x <= 1010; x += 4) {
        const a = (x - 480) / 500;
        const y = 401 + 55 * Math.sin(a * 4.5 + p * 2.8) * Math.cos(a * 2 - p) + p * 56 - 28;
        ctx.lineTo(x, y);
      }
      ctx.lineWidth = i % 8 === 0 ? 2.6 : 1.2;
      ctx.strokeStyle = "rgba(238,241,255," + (0.22 + 0.65 * Math.pow(Math.sin(p * 4), 2)) + ")";
      ctx.stroke();
    }
    ctx.fillStyle = "#a6abb2";
    ctx.fillRect(432, 556, 136, 5);
  });
}

export function grilleTexture() {
  return surface(1680, 300, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 1680, 260);
    g.addColorStop(0, "#eeeeef");
    g.addColorStop(0.65, "#999b9f");
    g.addColorStop(1, "#c0c3c7");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1680, 300);
    for (let j = 0; j < 9; j++) {
      for (let i = 0; i < 73; i++) {
        const x = 114 + i * 20 + (j % 2) * 10,
          y = 70 + j * 20;
        ctx.fillStyle = "white";
        ctx.beginPath();
        ctx.arc(x, y + 1.5, 6.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#161719";
        ctx.beginPath();
        ctx.arc(x, y, 6.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });
}

export function glassTexture() {
  return surface(1000, 600, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 890, 590);
    for (const [at, color] of [
      [0, "#323338"],
      [0.28, "#18191c"],
      [0.3, "#111215"],
      [0.78, "#050508"],
      [1, "#191b1f"],
    ] as const)
      g.addColorStop(at, color);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1000, 600);
  });
}

// Neutral softboxes for off-screen reflections. One low-resolution PMREM per renderer.
export function studio(gl: T.WebGLRenderer) {
  const room = new T.Scene();
  room.background = new T.Color(0x27282a);
  const plane = new T.PlaneGeometry();
  const lights = [
    [-3, 5, 1, 6, 4, 5],
    [5, 2, 2, 2, 6, 4],
    [2, -3, 4, 8, 2, 1.6],
    [-4, 0, 2, 1, 9, 2.7],
    [0, 3, -5, 9, 2, 6],
    [0, -5, -3, 6, 3, 1.3],
    [0, 1, 6, 5, 3, 0.8],
    [4, -2, -4, 1, 8, 3],
  ];
  const panels = lights.map(([x, y, z, w, h, power]) => {
    const m = new T.MeshBasicMaterial({ color: new T.Color(power, power, power * 1.015) });
    const light = new T.Mesh(plane, m);
    light.position.set(x, y, z);
    light.scale.set(w, h, 1);
    light.lookAt(0, 0, 0);
    room.add(light);
    return m;
  });
  const generator = new T.PMREMGenerator(gl);
  const map = generator.fromScene(room, 0.045, 0.1, 30, { size: 128 });
  generator.dispose();
  plane.dispose();
  panels.forEach((m) => m.dispose());
  return map;
}
