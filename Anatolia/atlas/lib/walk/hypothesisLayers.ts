/**
 * Conjectural layers a modelled reconstruction can offer: what the place might have looked like, never what was found.
 * A model lists the layers it supports; the scene knows how to draw each id.
 */

import type { ModelSource } from "./enclosureModel";

export type HypothesisLayerId = "roofs" | "surroundings" | "backfill" | "casing" | "section" | "muonVoids" | "osiris";

/** A place to stand and a point to look at, in walk metres from the walker's start. Only a camera position, never a find. */
export type LayerViewpoint = {
  /** The target height is relative to the terrain at the target. */
  relativeToGround?: boolean;
  standAt: readonly [x: number, z: number];
  lookAt: readonly [x: number, y: number, z: number];
};

export type HypothesisLayer = {
  id: HypothesisLayerId;
  label: string;
  /** One line: whose hypothesis this is and how contested. */
  note: string;
  sources: readonly ModelSource[];
  /** Which part of the model the layer changes, for a layer that does not show everywhere. */
  where?: string;
  /** Where to stand to see it, for a layer that is out of sight from the walker's start. */
  viewpoint?: LayerViewpoint;
  /**
   * A way of showing what was measured, such as a cut through a building, and not a conjecture. It is listed apart
   * from the hypotheses, under its own heading, and the footer does not call it one.
   */
  measured?: boolean;
};

export const HYPOTHESIS_STANDING_NOTE = "These layers are hypotheses drawn for comparison. They are not findings.";

export function toggledLayers(active: readonly HypothesisLayerId[], id: HypothesisLayerId): HypothesisLayerId[] {
  return active.includes(id) ? active.filter((other) => other !== id) : [...active, id];
}

/** The sentence the footer adds while any layer is on, or an empty string. */
export function hypothesisFootnote(layers: readonly HypothesisLayer[], active: readonly HypothesisLayerId[]): string {
  const shown = layers.filter((layer) => !layer.measured && active.includes(layer.id)).map((layer) => layer.label);
  return shown.length === 0 ? "" : `Hypothesis layers shown: ${shown.join("; ")}. They are conjecture, not something excavated.`;
}

export const MEASURED_STANDING_NOTE = "A drawing of what was measured, not a hypothesis. Its note says what in it is approximate.";

export const conjecturalLayers = (layers: readonly HypothesisLayer[]) => layers.filter((layer) => !layer.measured);
export const measuredLayers = (layers: readonly HypothesisLayer[]) => layers.filter((layer) => layer.measured);

/** The sentence the footer adds while a measured drawing is on, or an empty string. */
export function measuredFootnote(layers: readonly HypothesisLayer[], active: readonly HypothesisLayerId[]): string {
  const shown = measuredLayers(layers).filter((layer) => active.includes(layer.id)).map((layer) => layer.label);
  return shown.length === 0 ? "" : `Shown cut open: ${shown.join("; ")}. A drawing from published measurements; no one has cut the building.`;
}
