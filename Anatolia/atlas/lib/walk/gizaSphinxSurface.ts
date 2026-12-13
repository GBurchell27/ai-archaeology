/**
 * Great Sphinx, CC BY-SA 4.0. Adapted from Mark Lehner, Archaeology of an Image (1991),
 * https://doi.org/10.5281/zenodo.1203620, §§5.3–5.10 and Figs 5.1, 5.5.
 * See gizaSphinx.ts for the measured envelope and https://creativecommons.org/licenses/by-sa/4.0/.
 * [EST] All intermediate sections, facial relief, wear and shading below are drawn by eye.
 * Visual checks against the five Commons views listed in docs/data-sources.md under Great Sphinx visual references.
 * No restoration of the nose, beard or cobra. Local +x faces east, +z south, origin at paw tips.
 */
import { SPHINX_PRINTED_M as size, SPHINX_PARTS } from "./gizaSphinx";

type Surface = { positions: number[]; colours: number[]; triangles: number[] };
type Vertex = [x: number, y: number, z: number, light: number];
type Section = [along: number, low: number, high: number, radius: number];
const chin = size.height - size.headHeight;
const mouth = SPHINX_PARTS.find(part => part.id === "face")!.fromPawTipsM[0];
const bell = (distance: number, width: number) => Math.exp(-((distance / width) ** 2));
const rounded = (v: number, exponent: number) => Math.sign(v) * Math.pow(Math.abs(v), exponent);

function loft(mesh: Surface, rings: number, sides: number, vertex: (t: number, c: number, s: number) => Vertex, upright = false, foldedTip = false) {
  const start = mesh.positions.length / 3;
  for (let row = 0; row <= rings; row++) {
    for (let side = 0; side < sides; side++) {
      const angle = side * 2 * Math.PI / sides;
      const [x, y, z, light] = vertex(row / rings, Math.cos(angle), Math.sin(angle));
      mesh.positions.push(x, y, z);
      mesh.colours.push(light, light, light);
      if (row === rings) continue;
      const a = start + row * sides + side;
      const b = start + row * sides + (side + 1) % sides;
      if (upright) mesh.triangles.push(a, a + sides, b, b, a + sides, b + sides);
      else mesh.triangles.push(a, b, a + sides, b, b + sides, a + sides);
    }
  }
  for (const end of [0, rings]) {
    const base = start + end * sides;
    // Pair upper and lower vertices across the toe relief. A triangle fan would bridge the grooves.
    if (foldedTip && end === 0) {
      for (let i = 0; i < sides / 2; i++) {
        const lower = (sides - i) % sides;
        if (i > 0) mesh.triangles.push(base + i, base + lower, base + i + 1);
        if (i + 1 < sides / 2) mesh.triangles.push(base + i + 1, base + lower, base + sides - i - 1);
      }
      continue;
    }
    for (let i = 1; i < sides - 1; i++) {
      if ((end === 0) === upright) mesh.triangles.push(base, base + i, base + i + 1);
      else mesh.triangles.push(base, base + i + 1, base + i);
    }
  }
}

function sectionAt(sections: Section[], t: number) {
  const position = t * (sections.length - 1);
  const index = Math.min(Math.floor(position), sections.length - 2);
  return sections[index].map((v, k) => v + (sections[index + 1][k] - v) * (position - index));
}

// [EST] Horizontal beds recede by different amounts. Keep the more resistant rims light.
function body(mesh: Surface, sections: Section[], offset = 0, power = 0.54) {
  loft(mesh, (sections.length - 1) * 6, 56, (t, c, s) => {
    const [d, bottom, top, radius] = sectionAt(sections, t);
    const h = 0.5 + 0.5 * rounded(s, power);
    const y = bottom + h * (top - bottom);
    const bed = y + 0.09 * Math.sin(d * 0.8) + 0.04 * Math.sin(3 * d + c);
    const cliff = Math.min(1, Math.max(0, (top - 4) / 5));
    const wear = 0.5 + 0.3 * Math.sin(3.68 * bed + 0.8 * Math.cos(bed)) + 0.2 * Math.cos(8 * bed);
    const recess = cliff * wear * Math.max(0, Math.min(1, (y - 2) / 2));
    const chest = Math.max(0, Math.min(1, (26 - d) / 5));
    const taper = 1 - h * (top > 8 ? 0.31 : 0.1);
    const z = offset + radius * rounded(c, power) * taper * (1 - 0.17 * recess + 0.023 * wear);
    return [-d - chest * recess * 0.95, y, z, (0.73 + 0.36 * Math.min(y / 2, 1)) * (1 - 0.31 * recess)];
  });
}

// Lehner pp. 211–212 gives the paw dimensions and describes four front toes on the south.
// [EST] Low rounded divisions in the masonry, mirrored on the north. No exposed claws.
// Keep the sole flat across most of its width, with a much softer turn over the top.
function forepaw(mesh: Surface, side: number) {
  const paw = side > 0 ? size.southPaw : size.northPaw;
  const start = side > 0 ? 0 : size.northPaw.shortOfSouthPaw;
  const radius = paw.width / 2;
  const centre = side * (size.betweenPaws / 2 + radius);
  // [EST] Distance behind tip, sole, upper surface, half-width.
  const sections: Section[] = [
    [0, 0.55, 0.86, radius - 0.34], [0.045, 0.045, 1.41, radius - 0.23],
    [0.23, 0, 1.83, radius - 0.12], [0.58, 0, 2.12, radius - 0.04],
    [1.32, 0, paw.heightAtToes, radius], [2.4, 0, paw.heightAtToes, radius - 0.02],
    [4.1, 0, 2.26, radius - 0.19], [6.8, 0, 2.39, radius - 0.38],
    [10, 0, 2.63, radius - 0.39], [13.5, 0, 2.94, radius - 0.24],
    [paw.length, 0, paw.heightAtChest, radius], [20, 0, 3.46, radius],
  ];
  loft(mesh, 66, 128, (t, c, s) => {
    const [d, bottom, top, width] = sectionAt(sections, t);
    const across = Math.sin(c * Math.PI / 2);
    const rise = 0.5 + 0.5 * rounded(s, s > 0 ? 0.74 : 0.16);
    const u = side * across;
    const seam = bell(u, 0.055) + bell(u - 0.5, 0.059) + bell(u + 0.5, 0.064);
    const division = seam * bell(d, 1.68);
    const setback = 0.46 * Math.max(0, u * u - 0.07) + 0.19 * Math.max(0, seam - 0.001) + 0.04 * Math.max(0, u);
    const x = start + d + setback * bell(d, 1.45);
    const height = top - Math.min(1, d * 6) * (0.19 * division + 0.12 * u * u * bell(d, 2.5));
    const z = centre + width * across * (1 - 0.12 * Math.min(1, d * 1.6) * Math.max(0, 2 * rise - 1) ** 2);
    return [-x, bottom + rise * (height - bottom), z, (0.54 + 0.5 * Math.min(1, rise * 2)) * (1 - 0.32 * division)];
  }, false, true);
}

function lion(mesh: Surface) {
  const back = size.backHeight;
  const shoulder = chin - size.shouldersBelowChin;
  const waist = size.waistAtBase / 2;
  const rump = mouth + size.headLength + size.backTopLength;
  body(mesh, [
    [size.length - size.chestToTail, 0, 3.8, 3.8], [18.12, 0, 7.6, 6.1],
    [19.7, 0, shoulder, size.acrossChest / 2], [23, 0, shoulder + 0.3, 6.35],
    [26, 0, 11.9, 6.3], [30, 0, back, waist], [35, 0, 11.9, waist],
    [42, 0, 11.3, waist], [48, 0, 11.7, waist], [54, 0, 12, 5.7],
    [rump, 0, 11.6, size.acrossRumpTop / 2 + 1.5], [65, 0, 9.8, 5.4],
    [69, 0, 7.4, 4.9], [71.8, 0, 4, 3.5], [size.length, 0, 1.6, 1.3],
  ]);
  for (const side of [-1, 1]) {
    forepaw(mesh, side);
    body(mesh, [[12, 0, 1, 1], [16, 0, 3.5, 2.3], [21, 0, 4.5, 3.25], [24, 0, 4, 2.8], [26, 0, 1, 1]], side * 6);
    body(mesh, [[46.5, 0, 1, 1], [49, 0, 3, 3], [54, 0, 4, 3.9], [62, 0, 5.8, 4.55],
      [66, 0, 6, 4.3], [70, 0, 4, 3.2], [71.8, 0, 1, 1]], side * 5);
  }
}

// [EST] Model recessed sockets, worn lids, cheek planes and the broken central ridge in the same skin.
function features(h: number, z: number) {
  const w = Math.abs(z);
  const eye = w - 1.05;
  const lid = h - 3.32 - 0.05 * eye;
  const socket = bell(eye, 0.67) * bell(lid, 0.34);
  const brow = bell(eye, 0.85) * bell(lid - 0.39 + 0.21 * eye * eye, 0.17);
  const slit = bell(eye, 0.56) * bell(lid - 0.16 + 0.49 * eye * eye, 0.071);
  const lower = bell(eye, 0.62) * bell(lid + 0.14 - 0.12 * eye, 0.049);
  const lip = h - 1.13 - 0.09 * w * w + 0.026 * Math.sin(z * 6);
  const lips = bell(w, 0.76) * (bell(lip - 0.14, 0.17) + bell(lip + 0.13, 0.14));
  const split = bell(w, 0.9) * bell(lip, 0.043);
  const bridge = bell(w, 0.36) * bell(h - 3.47, 0.38);
  const missing = Math.max(0, 1 - Math.abs(z + 0.14 * (h - 2.7)) / 0.53 - Math.abs(h - 2.65) / 0.98);
  const chip = Math.sin(h * 19 + z * 9) * Math.cos(z * 17 - h * 5);
  const breakage = Math.min(1, missing * 3) * (0.65 + chip * 0.35 + 0.2 * Math.sin(z * 23));
  const cleft = bell(z + 0.09, 0.085) * bell(h - 3.28, 0.43);
  const cheek = bell(w - 1.23, 0.58) * bell(h - 2.23, 0.53);
  const relief = 0.22 * brow - 0.32 * socket + 0.24 * bell(eye, 0.43) * bell(lid, 0.21)
    - 0.09 * slit - 0.046 * lower + 0.13 * lips - 0.08 * split + 0.23 * bridge - 0.37 * breakage + 0.21 * cheek - 0.21 * cleft;
  return [relief, 1 - 0.38 * socket - 0.34 * slit - 0.52 * split - 0.45 * breakage - 0.39 * cleft - 0.19 * lower];
}

function portrait(mesh: Surface) {
  const r = size.faceWidth / 2;
  const profile: Section[] = [[0, 0.45, 3.8, 1.16], [0.17, 0.08, 4.1, 1.31], [0.48, 0.11, 4.4, 1.47],
    [1.12, 0.15, 4.6, 1.66], [2.35, 0.36, 4.9, 2.07], [3.38, 0.54, 4.8, r],
    [3.87, 0.55, 4.7, r], [4.1, 0.61, 4.7, r], [5.1, 1.04, 4.6, 2.18],
    [5.53, 1.32, 4.5, 1.98], [5.56, 1.65, 4.4, 1.76]];
  loft(mesh, 130, 144, (t, c, s) => {
    const [h, front, rear, width] = sectionAt(profile, t);
    const z = width * s;
    const [depth, tone] = features(h, z);
    const x = (rear - front) * (0.5 * rounded(c, 0.49) - 0.5) - front;
    const seam = bell(h - 2.1 - z * 0.077, 0.03) + bell(h - 1.06 + z * 0.028, 0.025);
    return [-mouth + x + (c > 0 ? depth : 0) - 0.025 * seam, chin + h, z, 0.77 * (c > 0 ? tone : 1) - 0.12 * seam];
  }, true);
}

// [EST] Projecting ears sit in front of the nearly vertical leading edges of the headcloth.
function ears(mesh: Surface) {
  for (const side of [-1, 1]) {
    loft(mesh, 36, 40, (t, c, s) => {
      const along = 2 * t - 1;
      const rim = Math.sqrt(1.001 - along * along);
      const hollow = bell(along, 0.49) * bell(c + 0.09, 0.6);
      const outer = s * side > 0;
      const notch = bell(along + 0.34, 0.24) * bell(c - 0.32, 0.31);
      const shell = bell(along - 0.15, 0.48) * bell(s * side - 0.36, 0.42) * Math.max(c, 0);
      const z = side * (2.15 + 0.21 * along) + rim * s * (0.74 - (outer ? 0.32 * hollow + 0.19 * notch : 0));
      return [-23.19 + 0.68 * c * rim - 0.2 * along - 0.35 * shell, 17.26 + 0.98 * along, z, 0.8 - 0.3 * hollow - 0.31 * shell];
    }, true);
  }
}

// [EST] A nearly flat front to each wing. The widest ledge is level with the lower face.
// The back rounds away toward the crown. The neck narrows sharply under the projecting chin.
function headdress(mesh: Surface) {
  const end = mouth + size.headLength;
  const front = mouth + size.headdressBehindFace;
  const cloth: Section[] = [[11.3, 22.9, 29.7, 4.13], [12.4, 23.3, 30, 4.26],
    [13.45, 23.72, 30.1, 4.16], [14.23, 23.91, 30.37, 4.36], [14.52, front, end, 4.94],
    [14.86, front, end, size.headWidth / 2], [15.48, front, 30.63, 5.08],
    [16.58, front, 30.15, 4.47], [17.82, front, 29.21, 3.68],
    [19.25, front, 27.77, 2.71], [19.87, front, 26.3, 2.23], [19.91, front, 25.3, 1.84]];
  loft(mesh, 88, 112, (t, c, s) => {
    const [y, a, b, radius] = sectionAt(cloth, t);
    const z = radius * rounded(s, 0.65);
    const x = a + (b - a) * (1 - rounded(c, c > 0 ? 0.065 : 0.58)) / 2;
    const under = bell(y - 14.19, 0.25);
    return [-x, y + z * 0.016, z, 0.82 - 0.25 * under];
  }, true);
}

function head(mesh: Surface) {
  const neck: Section[] = [[9.5, 19.8, 31, 5.14], [11.1, 20.54, 30.2, 4.83],
    [11.93, 21.41, 30, 3.24], [12.75, 22.15, 29, 2.45], [13.63, 22.25, 28, 2.05],
    [14.27, 21.99, 27, 1.98], [15.23, 22.06, 26, 1.96]];
  loft(mesh, 42, 64, (t, c, s) => {
    const [y, a, b, radius] = sectionAt(neck, t);
    return [-a - (b - a) * (1 - c) / 2, y, radius * s, 0.97 - 0.4 * bell(y - chin, 0.75)];
  }, true);
  headdress(mesh);
  ears(mesh);
  portrait(mesh);
  // [EST] Low broken remnant on the forehead.
  body(mesh, [[21.79, 18.49, 19.06, 0.14], [22.13, 18.66, 19.86, 0.23], [22.54, 19.1, size.height, 0.26], [23.9, 19.4, 19.93, 0.35]]);
}

export function sphinxSurface(): Surface {
  const mesh: Surface = { positions: [], colours: [], triangles: [] };
  lion(mesh);
  head(mesh);
  return mesh;
}
