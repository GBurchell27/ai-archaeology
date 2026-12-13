import type { PhotoViewpoint } from "./photoViewpoints";

/** [EST] Viewing positions chosen in the published splat's local frame. These are not training cameras. */
export const SPHINX_ANGLES: readonly (PhotoViewpoint & { label: string })[] = [
  { label: "Face", positionM: [16, 8, -34], lookAtM: [-2, 8, -43] },
  { label: "Profile", positionM: [-9, 6, -23], lookAtM: [-2, 6, -43] },
  { label: "Paws", positionM: [34, 5, -19], lookAtM: [8, 0, -38] },
  { label: "Rear", positionM: [-62, 9, -70], lookAtM: [-19, 0, -52] },
  { label: "Far side", positionM: [9, 8, -86], lookAtM: [-14, 1, -49] },
  { label: "From above", positionM: [-16, 37, -24], lookAtM: [-13, 0, -49] },
];
