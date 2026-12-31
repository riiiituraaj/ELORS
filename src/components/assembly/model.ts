import * as T from "three";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { glassTexture, grilleTexture, screenTexture } from "./textures";
import type { Part } from "./parts";

type Parent = T.Group;
type Finish = T.Material;
const paint = (color: number, metalness = 0.3, roughness = 0.4) =>
  new T.MeshStandardMaterial({ color, metalness, roughness });

function rectangle(w: number, h: number, r: number) {
  const path = new T.Shape();
  const x = w / 2,
    y = h / 2;
  path.moveTo(-x + r, -y);
  path.lineTo(x - r, -y);
  path.quadraticCurveTo(x, -y, x, -y + r);
  path.lineTo(x, y - r);
  path.quadraticCurveTo(x, y, x - r, y);
  path.lineTo(-x + r, y);
  path.quadraticCurveTo(-x, y, -x, y - r);
  path.lineTo(-x, -y + r);
  path.quadraticCurveTo(-x, -y, -x + r, -y);
  return path;
}

function attach<M extends Finish>(
  parent: Parent,
  geometry: T.BufferGeometry,
  material: M,
  x: number,
  y: number,
  z: number,
) {
  const mesh = new T.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function box(
  parent: Parent,
  mat: Finish,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  r = 0,
) {
  return attach(
    parent,
    r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d),
    mat,
    x,
    y,
    z,
  );
}

function plate(
  parent: Parent,
  mat: Finish,
  w: number,
  h: number,
  r: number,
  d: number,
  y: number,
  z: number,
  hole?: T.Shape,
) {
  const outline = rectangle(w, h, r);
  if (hole) outline.holes.push(hole);
  const geometry = new T.ExtrudeGeometry(outline, {
    depth: d,
    bevelEnabled: true,
    bevelSegments: 3,
    bevelSize: 0.48,
    bevelThickness: 0.48,
    curveSegments: 7,
  });
  return attach(parent, toCreasedNormals(geometry, Math.PI * 0.27), mat, 0, y, z - d / 2);
}

function disc(parent: Parent, mat: Finish, r: number, d: number, x: number, y: number, z: number) {
  const mesh = attach(parent, new T.CylinderGeometry(r, r, d, 32), mat, x, y, z);
  mesh.rotation.x = Math.PI / 2;
  return mesh;
}

function face(parent: Parent, map: T.Texture, w: number, h: number, y: number, z: number, lit = false) {
  const mat = lit
    ? new T.MeshBasicMaterial({ map, toneMapped: false })
    : new T.MeshStandardMaterial({ map, metalness: 0.55, roughness: 0.34 });
  return attach(parent, new T.PlaneGeometry(w, h), mat, 0, y, z);
}

export function prototype() {
  const root = new T.Group();
  function part(name: Part) {
    const group = new T.Group();
    group.name = name;
    group.userData.part = name;
    root.add(group);
    return group;
  }
  const platinum = paint(0xb8bac0, 0.82, 0.3),
    silver = paint(0xbfc1c6, 0.84, 0.21);
  // Soft studio falloff and a fine layered finish in object space, including the sleeve interior.
  platinum.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec3 shellPoint;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n shellPoint=position;",
      );
    shader.fragmentShader =
      "varying vec3 shellPoint;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
      float height = shellPoint.y/55.0;
      float seam = smoothstep(0.32,0.45,abs(normal.x));
      float band = .12+.92*pow(abs(height+.1),2.);
      float edge = smoothstep(.68,.96,height);
      float grain = .017*sin(shellPoint.y*15.)*(1.-smoothstep(.06,.22,fwidth(shellPoint.y)));
      float sheen = smoothstep(-65.,40.,-shellPoint.x+shellPoint.y*.6);
      outgoingLight *= max(.1,mix(.51+sheen*.56,band,seam)+edge*.16+grain);
      #include <opaque_fragment>
    `,
      );
  };
  const iron = paint(0x646871, 0.65, 0.38),
    black = paint(0x0c0d10, 0.14, 0.35),
    pcb = paint(0x303238, 0.48, 0.48);
  const dark = paint(0x030305, 0.08, 0.5),
    trim = paint(0x050507, 0.18, 0.3);
  const shell = part("shell"),
    mounts = part("mounts");
  plate(shell, platinum, 149, 109, 10, 60, 0, 0, rectangle(141, 101, 7));
  for (const x of [-64, 64]) {
    box(mounts, iron, 7, 91, 5, x, 0, -22, 1);
    box(mounts, silver, 5, 95, 3, x, 0, 12, 0.8);
    for (const y of [-44, 44]) {
      disc(mounts, iron, 4.3, 53, x, y, -3);
      disc(mounts, black, 1.8, 1, x, y, 23.6);
    }
    box(mounts, iron, 10, 7, 6, x > 0 ? 59 : -59, 0, -22);
  }
  for (const y of [41, -21]) {
    box(mounts, iron, 124, 4, 4, 0, y, -22, 1);
    for (const x of [-44, -7]) disc(mounts, silver, 2.6, 4, x, y, -18);
  }
  // A removable lower cross rail holds audio parts clear of the display board.
  box(mounts, iron, 132, 5, 6, 0, -43, 4, 1);
  box(mounts, iron, 10, 8, 9, 49, -40, 11.5, 0.8);
  for (const x of [-49, 49]) {
    box(mounts, iron, 17, 4, 6, x, 15, 17, 1);
    box(mounts, iron, 18, 5, 5, x > 0 ? 55 : -55, 15, 12, 1);
  }
  const brain = part("brain");
  box(brain, pcb, 46, 70, 2, -25.5, 10, -15.5, 0.8);
  box(brain, black, 31, 35, 2.6, -25.5, 18, -13);
  box(brain, silver, 25, 23, 2, -25.5, 16, -11, 1);
  for (let i = 0; i < 8; i++) box(brain, iron, 1, 4, 0.7, -36 + i * 3, 32, -11);
  box(brain, black, 14, 11, 3, -25, -7, -12);
  box(brain, silver, 11, 7, 4, -25, -22, -12, 0.65);
  for (const x of [-44, -7]) {
    for (const y of [41, -21]) disc(brain, silver, 1.8, 1, x, y, -14);
    for (let i = 0; i < 16; i++) box(brain, silver, 2, 1.8, 2, x, -16 + i * 3.45, -13.5);
  }
  const speaker = part("speaker"),
    mic = part("mic");
  box(speaker, black, 54, 29, 6, -14, -33, 11, 2);
  {
    const x = -24;
    disc(speaker, iron, 12.6, 5, x, -33, 15);
    disc(speaker, dark, 10.8, 2, x, -33, 18);
    disc(speaker, pcb, 6.3, 2.5, x, -33, 19);
    disc(speaker, iron, 4.3, 2, x, -33, 21);
  }
  box(speaker, pcb, 15, 23, 2, 3, -33, 15, 1);
  box(speaker, iron, 9, 12, 2, 3, -33, 17, 0.6);
  for (let i = 0; i < 4; i++) box(speaker, silver, 2, 2, 1, -2 + i * 3.3, -42, 16.5);
  box(mic, pcb, 19, 19, 2, 49, -35, 17, 0.9);
  disc(mic, silver, 6.2, 6, 49, -35, 20);
  disc(mic, black, 1.6, 1, 49, -35, 23);
  const carrier = part("pcb");
  box(carrier, pcb, 110, 65, 2, 0, 14, 21, 0.8);
  for (const x of [-50, 50]) {
    for (const y of [-13, 41]) disc(carrier, silver, 2, 2, x, y, 22);
    for (let i = 0; i < 11; i++) box(carrier, silver, 3, 1.4, 1, x, -6 + i * 3.8, 22.5);
  }
  const panel = part("display");
  box(panel, trim, 83, 51, 6, 0, 14, 26, 1.2);
  box(panel, black, 77, 47, 3, 0, 14, 30, 0.8);
  const screen = face(panel, screenTexture(), 76.2, 45.72, 14, 33.56, true);
  const bezel = part("bezel");
  plate(bezel, platinum, 148.9, 108.9, 10, 2.4, 0, 31.9, rectangle(136, 94, 7));
  // The bezel aperture is centred on the display. The removable grille sits below.
  plate(bezel, trim, 140, 73, 6, 2.6, 14, 32, rectangle(77.4, 47, 2));
  const glass = glassTexture();
  const surround = face(bezel, glass, 134, 69, 14, 33.48, true);
  // Mask the physical screen opening instead of drawing decal text across the trim.
  const g = (glass.image as HTMLCanvasElement).getContext("2d")!;
  g.clearRect(218, 101, 564, 398);
  glass.needsUpdate = true;
  surround.material.alphaTest = 0.5;
  box(bezel, platinum, 139.6, 26.4, 3.5, 0, -36.8, 31.5, 1.7);
  face(bezel, grilleTexture(), 135, 24, -36.5, 33.29).userData.part = "speaker";
  const rear = part("rear");
  plate(rear, platinum, 148.9, 108.9, 10, 2.4, 0, -31.9);
  for (let i = 0; i < 23; i++) box(rear, black, 2.1, 15, 1, -44 + i * 4, 32, -33.35, 0.48);
  box(rear, iron, 15, 7, 1, 0, -39, -33.55, 0.5);
  box(rear, dark, 12.5, 4.5, 1, 0, -39, -33.85, 0.5);
  box(rear, silver, 8, 0.7, 0.3, 0, -39, -34.35);
  const fasteners = part("fasteners");
  for (const x of [-64, 64])
    for (const y of [-44, 44]) {
      disc(fasteners, iron, 1.5, 12, x, y, -26);
      disc(fasteners, iron, 3, 1.5, x, y, -33.35);
      box(fasteners, black, 3.8, 0.65, 0.5, x, y, -34);
      box(fasteners, black, 0.65, 3.8, 0.5, x, y, -34);
    }

  // Group coordinates are in proposed millimetres, front facing +Z.
  function pose(progress: number, reduced: boolean) {
    const between = (a: number, b: number) => T.MathUtils.smootherstep(progress, a, b);
    function seat(group: Parent, start: number, end: number, x: number, y: number, z: number) {
      group.visible = progress > start;
      const remaining = 1 - between(start, end);
      group.position.set(x * remaining, y * remaining, z * remaining);
      group.scale.setScalar(0.01 + 0.99 * between(start, start + (end - start) * 0.22));
    }
    seat(brain, 0.02, 0.99, -20, 14, 94);
    seat(speaker, 1.01, 1.92, -24, -10, 72);
    seat(mic, 1.15, 2, 18, -10, 69);
    seat(carrier, 2.01, 2.66, 0, 0, 94);
    seat(panel, 2.18, 2.82, 0, 0, 105);
    seat(bezel, 2.4, 3, 0, 0, 110);
    seat(rear, 3.22, 3.88, 0, 0, -76);
    seat(fasteners, 3.61, 4, 0, 0, -72);
    screen.visible = progress > 4.57;
    screen.material.color.setScalar(between(4.57, 4.96));
    const turn = 0.76 * between(0, 1) - 0.85 * between(1, 2);
    root.rotation.set(
      0.21 + turn * 0.06,
      -0.46 + turn - 0.26 * between(2, 3) - 2.1 * between(3, 4) + 2.43 * between(4, 5),
      0,
      "YXZ",
    );
    root.scale.setScalar(1 - (reduced ? 0 : 0.13) * Math.sin(Math.PI * (progress % 1)) ** 2);
  }

  function dispose() {
    const materials = new Set<T.Material>();
    root.traverse((obj) => {
      if (obj instanceof T.Mesh) {
        obj.geometry.dispose();
        materials.add(obj.material);
      }
    });
    materials.forEach((mat) => {
      if ("map" in mat && mat.map instanceof T.Texture) mat.map.dispose();
      mat.dispose();
    });
  }
  return { root, pose, dispose };
}
