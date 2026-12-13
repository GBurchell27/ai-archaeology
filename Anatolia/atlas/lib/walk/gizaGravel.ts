/**
 * Seamless sand and gravel tone for Giza. [EST] Random chips with a sunward bevel,
 * a broken outline and a short shadow. All sizes and densities are artistic choices.
 * Generated once. Mipmaps filter the small stones away before they can sparkle.
 */
export const GRAVEL_SIDE = 512;

type Chip = { x: number; z: number; radius: number; tone: number; angle: number };

function scatterChip(pixels: Uint8Array, { x, z, radius, tone, angle }: Chip) {
  const reach = Math.ceil(1.6 * radius);
  const c = Math.cos(angle), s = Math.sin(angle);
  for (let j = -reach; j <= reach; j++) {
    for (let i = -reach; i <= reach; i++) {
      const u = (i * c + j * s) / radius;
      const v = (j * c - i * s) / radius;
      const rim = Math.max(Math.abs(u), Math.abs(v * 1.4), Math.abs(u - v) * 0.94, Math.abs(u + v) * 0.76);
      const sun = (j * 0.6 - i * 0.8) / radius;
      const index = ((z + j + GRAVEL_SIDE) % GRAVEL_SIDE) * GRAVEL_SIDE + (x + i + GRAVEL_SIDE) % GRAVEL_SIDE;
      if (rim <= 1) {
        const bevel = Math.min(1, Math.max(0, rim - 0.5) * 3);
        pixels[index] = Math.min(255, tone * (1 + sun * (0.25 + 0.51 * bevel)) + pixels[index] * 0.12);
      } else if (rim < 1.2 - sun * 0.42) {
        pixels[index] *= 0.54 + 0.16 * rim;
      }
    }
  }
}

export function gravelTone() {
  let seed = 13471;
  const draw = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const pixels = new Uint8Array(GRAVEL_SIDE ** 2);
  for (let i = 0; i < pixels.length; i++) pixels[i] = 87 + draw() * 86;
  for (let n = 0; n < 6800; n++) {
    scatterChip(pixels, {
      x: Math.floor(draw() * GRAVEL_SIDE), z: Math.floor(draw() * GRAVEL_SIDE),
      radius: 1.2 + 8 * draw() ** 7, tone: 75 + 108 * draw(), angle: draw() * 2 * Math.PI,
    });
  }
  return pixels;
}
