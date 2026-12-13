/** One Gaussian in the `.splat` file drei reads: position, scale, colour and rotation, 32 bytes. */
export const SPLAT_RECORD_BYTES = 32;

/**
 * drei 10's sort worker compares the raw Gaussian radius with camera depth in world units.
 * Convert both centres and radii to metres once before loading, leaving RGBA and quaternion bytes alone.
 * The mesh must then use unit scale. Scaling the mesh alone loses small Gaussians at a distance.
 */
export function splatInMetres(bytes: ArrayBuffer, metresPerUnit: number): Blob {
  if (splatRecordCount(bytes.byteLength) === null) throw new Error("Splat file was not a splat");
  const records = new DataView(bytes);
  for (let start = 0; start < bytes.byteLength; start += SPLAT_RECORD_BYTES) {
    for (let offset = start; offset < start + 24; offset += 4) {
      records.setFloat32(offset, records.getFloat32(offset, true) * metresPerUnit, true);
    }
  }
  return new Blob([bytes], { type: "application/octet-stream" });
}

/**
 * How many Gaussians a file of this length holds. Null when the length is empty or not a whole number of records,
 * which is what an error page or a truncated download looks like.
 */
export function splatRecordCount(byteLength: number): number | null {
  if (!Number.isInteger(byteLength) || byteLength < SPLAT_RECORD_BYTES) return null;
  if (byteLength % SPLAT_RECORD_BYTES !== 0) return null;
  return byteLength / SPLAT_RECORD_BYTES;
}
