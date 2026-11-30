/**
 * Pure maths for the passages and chambers inside a pyramid, and for cutting the pyramid open on an upright
 * north–south plane so that they show. A layout file gives the figures and the source of each; nothing here is a
 * measurement. Points are [east, up, south] in metres from the middle of the pyramid's base at pavement level, on the
 * pyramid's own sides (the frame Petrie measures in), not on true north.
 */

import type { PlanPoint, StoneBox } from "./enclosureModel";
import type { LandmarkPlace } from "./landmarks";
import { casingSideAtM, coreSideAtM, courseTopLevelsM, yawOfAzimuthRad, type Pyramid, type PyramidFigures } from "./pyramidModel";
import type { Vec3 } from "./walkMovement";

export type InteriorPoint = readonly [eastM: number, upM: number, southM: number];

/**
 * The right half of a void's cross-section, from the foot of its wall upward: how far the wall stands from the
 * middle at each height above the floor. The left half mirrors it and the roof closes across the top. A void never
 * widens upward.
 */
export type SectionProfile = readonly (readonly [halfWidthM: number, upM: number])[];

/** What a void is lined with or cut in, which only chooses the tone it is drawn in. */
export type InteriorStone = "limestone" | "granite" | "rock";

/**
 * One passage or chamber: its cross-section carried level or sloping from one end of its floor to the other, with
 * upright ends. It must run along the ground one way or another: an upright shaft cannot be written this way.
 */
export type InteriorVoid = {
  id: string;
  name: string;
  /** The middle of the floor at each end. */
  from: InteriorPoint;
  to: InteriorPoint;
  profile: SectionProfile;
  stone: InteriorStone;
  /** What in this void is not a published figure, in words. Absent when every figure is published. */
  estimated?: string;
};

/**
 * A void reported from measurements made outside it, which nobody has entered: a level block, by its middle and its
 * size from east to west, upward, and from north to south. It is drawn as a block and never as a room.
 */
export type DetectedVoid = {
  id: string;
  name: string;
  centre: InteriorPoint;
  size: readonly [eastWestM: number, upM: number, northSouthM: number];
  /** What in this block is not a published figure, in words. */
  estimated: string;
};

export type PyramidInterior = {
  pyramidId: string;
  voids: readonly InteriorVoid[];
  /** The upright north–south plane the pyramid is cut open on stands this far east of its centre. */
  cutEastM: number;
  /** Each landmark card inside the pyramid, by its place id, and the voids it describes. */
  cards: Readonly<Record<string, readonly string[]>>;
};

/** A plain room or passage: upright walls and a flat roof. */
export const boxProfile = (widthM: number, heightM: number): SectionProfile => [[widthM / 2, 0], [widthM / 2, heightM]];

/** Upright walls under two roof slopes that meet in a ridge along the void. */
export const gabledProfile = (widthM: number, wallM: number, ridgeM: number): SectionProfile => [[widthM / 2, 0], [widthM / 2, wallM], [0, ridgeM]];

/** Walls that step inward `laps` times, each by `lapM` and each `lapHeightM` above the last, from `firstLapM` above the floor. */
export function corbelledProfile(baseWidthM: number, firstLapM: number, laps: number, lapM: number, lapHeightM: number): SectionProfile {
  const profile: [number, number][] = [[baseWidthM / 2, 0]];
  for (let lap = 0; lap < laps; lap += 1) {
    const upM = firstLapM + lap * lapHeightM;
    profile.push([baseWidthM / 2 - lap * lapM, upM], [baseWidthM / 2 - (lap + 1) * lapM, upM]);
  }
  profile.push([baseWidthM / 2 - laps * lapM, firstLapM + laps * lapHeightM]);
  return profile;
}

export const profileHalfWidthM = (profile: SectionProfile) => Math.max(...profile.map(([halfWidthM]) => halfWidthM));
export const profileHeightM = (profile: SectionProfile) => Math.max(...profile.map(([, upM]) => upM));

/** How high the void is this far to one side of its middle, or 0 outside it. */
export function profileHeightAtM(profile: SectionProfile, asideM: number): number {
  const aside = Math.abs(asideM);
  const outline = [...profile, [0, profile[profile.length - 1][1]] as const];
  let heightM = 0;
  for (let index = 1; index < outline.length; index += 1) {
    const [[outerM, lowM], [innerM, highM]] = [outline[index - 1], outline[index]];
    if (aside > outerM || aside < innerM) continue;
    heightM = Math.max(heightM, outerM === innerM ? highM : lowM + ((outerM - aside) / (outerM - innerM)) * (highM - lowM));
  }
  return heightM;
}

/** The whole cross-section as [aside, up] corners, anticlockwise from the foot of the right wall. The floor closes it. */
export function profileOutline(profile: SectionProfile): [number, number][] {
  const right = profile.map(([asideM, upM]) => [asideM, upM] as [number, number]);
  const left = [...right].reverse().filter(([asideM]) => asideM > 0).map(([asideM, upM]) => [-asideM, upM] as [number, number]);
  return [...right, ...left];
}

/** A void's run on the plan: its length, the way it heads as [east, south], and how much its floor rises. */
export function voidRun({ from, to }: Pick<InteriorVoid, "from" | "to">): { lengthM: number; heading: PlanPoint; riseM: number } {
  const lengthM = Math.hypot(to[0] - from[0], to[2] - from[2]);
  return { lengthM, heading: [(to[0] - from[0]) / lengthM, (to[2] - from[2]) / lengthM], riseM: to[1] - from[1] };
}

/** The slope of a void's floor from level, in degrees. Positive rises from `from` to `to`. */
export function voidSlopeDeg(interiorVoid: Pick<InteriorVoid, "from" | "to">): number {
  const { lengthM, riseM } = voidRun(interiorVoid);
  return (Math.atan2(riseM, lengthM) * 180) / Math.PI;
}

const runsNorthSouth = (interiorVoid: Pick<InteriorVoid, "from" | "to">) => Math.abs(voidRun(interiorVoid).heading[1]) >= Math.abs(voidRun(interiorVoid).heading[0]);

/** The cross-section's corners in place at one end of a void. */
function ringAt(interiorVoid: InteriorVoid, end: InteriorPoint): Vec3[] {
  const [headEast, headSouth] = voidRun(interiorVoid).heading;
  return profileOutline(interiorVoid.profile).map(([asideM, upM]) => [end[0] + headSouth * asideM, end[1] + upM, end[2] - headEast * asideM]);
}

/**
 * How light each kind of face is drawn, as a share of the stone's tone. [EST] a rendering choice: the rooms are dark
 * in reality, and these shares only let a floor, a wall and a roof be told apart with no lamp in the scene.
 */
export const FACE_SHADE = { floor: 0.5, roof: 0.7, sideWall: 0.88, endWall: 1 } as const;

/** Triangles of every void, with the shade of each corner and the number of the void it belongs to. */
export type InteriorMesh = { positions: number[]; shades: number[]; voidNumbers: number[] };

function sideShade([fromAside, fromUp]: readonly [number, number], [toAside, toUp]: readonly [number, number]): number {
  if (fromUp === 0 && toUp === 0) return FACE_SHADE.floor;
  return Math.abs(toUp - fromUp) > Math.abs(toAside - fromAside) ? FACE_SHADE.sideWall : FACE_SHADE.roof;
}

function addTriangle(mesh: InteriorMesh, corners: readonly [Vec3, Vec3, Vec3], shade: number, voidNumber: number): void {
  for (const corner of corners) {
    mesh.positions.push(...corner);
    mesh.shades.push(shade);
    mesh.voidNumbers.push(voidNumber);
  }
}

function addVoid(mesh: InteriorMesh, interiorVoid: InteriorVoid, voidNumber: number): void {
  const outline = profileOutline(interiorVoid.profile);
  const [near, far] = [ringAt(interiorVoid, interiorVoid.from), ringAt(interiorVoid, interiorVoid.to)];
  outline.forEach((corner, index) => {
    const next = (index + 1) % outline.length;
    const shade = sideShade(corner, outline[next]);
    addTriangle(mesh, [near[index], near[next], far[next]], shade, voidNumber);
    addTriangle(mesh, [near[index], far[next], far[index]], shade, voidNumber);
    // Each end is a fan from the middle of the floor, which sees every corner because no void widens upward.
    if (next !== 0) for (const [ring, end] of [[near, interiorVoid.from], [far, interiorVoid.to]] as const) addTriangle(mesh, [[...end], ring[index], ring[next]], FACE_SHADE.endWall, voidNumber);
  });
}

/** Every void as triangles, in the pyramid's own frame. Faces are not wound one way: draw both sides. */
export function interiorMesh(voids: readonly InteriorVoid[]): InteriorMesh {
  const mesh: InteriorMesh = { positions: [], shades: [], voidNumbers: [] };
  voids.forEach((interiorVoid, voidNumber) => addVoid(mesh, interiorVoid, voidNumber));
  return mesh;
}

/** Turned so that the triangle faces east, which is the side a cut is looked at from. */
function facingEast([first, second, third]: readonly [Vec3, Vec3, Vec3]): number[] {
  const eastward = (second[1] - first[1]) * (third[2] - first[2]) - (second[2] - first[2]) * (third[1] - first[1]);
  return eastward >= 0 ? [...first, ...second, ...third] : [...first, ...third, ...second];
}

/** A flat shape on the cut, as a fan of east-facing triangles about its middle. */
function fanOnCut(cutEastM: number, corners: readonly (readonly [upM: number, southM: number])[]): number[] {
  const middle: Vec3 = [cutEastM, corners.reduce((sum, [upM]) => sum + upM, 0) / corners.length, corners.reduce((sum, [, southM]) => sum + southM, 0) / corners.length];
  return corners.flatMap((corner, index) => {
    const next = corners[(index + 1) % corners.length];
    return facingEast([middle, [cutEastM, corner[0], corner[1]], [cutEastM, next[0], next[1]]]);
  });
}

/** Where the cut passes through one void, as [up, south] corners, or null when it misses it. */
export function voidOnCut(interiorVoid: InteriorVoid, cutEastM: number): [number, number][] | null {
  const { from, to, profile } = interiorVoid;
  if (runsNorthSouth(interiorVoid)) {
    // A passage along the cut: its drift east or west along its run is a few centimetres and is taken at its middle.
    const heightM = profileHeightAtM(profile, cutEastM - (from[0] + to[0]) / 2);
    return heightM > 0 ? [[from[1], from[2]], [to[1], to[2]], [to[1] + heightM, to[2]], [from[1] + heightM, from[2]]] : null;
  }
  const along = (cutEastM - from[0]) / (to[0] - from[0]);
  if (along <= 0 || along >= 1) return null;
  const [upM, southM] = [from[1] + along * (to[1] - from[1]), from[2] + along * (to[2] - from[2])];
  return profileOutline(profile).map(([asideM, aboveM]) => [upM + aboveM, southM + asideM]);
}

/** The openings the cut makes in the masonry: where it passes through each void, as east-facing triangles. */
export function cutOpenings({ voids, cutEastM }: Pick<PyramidInterior, "voids" | "cutEastM">): number[] {
  return voids.flatMap((interiorVoid) => {
    const corners = voidOnCut(interiorVoid, cutEastM);
    return corners ? fanOnCut(cutEastM, corners) : [];
  });
}

/** An upright rectangle on the cut between two levels and two distances south, as east-facing triangles. */
export function rectangleOnCut(cutEastM: number, [lowM, highM]: readonly [number, number], [northEdgeM, southEdgeM]: readonly [number, number]): number[] {
  return fanOnCut(cutEastM, [[lowM, northEdgeM], [lowM, southEdgeM], [highM, southEdgeM], [highM, northEdgeM]]);
}

/** Each rectangle of a cut face reaches this far down over the one below: two edges of different lengths on one line leave pinholes. */
const COURSE_OVERLAP_M = 0.02;

/** The cut face of the core: one rectangle to each course the plane passes through, as east-facing triangles. */
export function coreOnCut(pyramid: PyramidFigures, cutEastM: number): number[] {
  const tops = courseTopLevelsM(pyramid);
  return tops.flatMap((topM, course) => {
    const footM = course === 0 ? 0 : tops[course - 1];
    const halfSideM = coreSideAtM(pyramid, footM) / 2;
    return halfSideM > Math.abs(cutEastM) ? rectangleOnCut(cutEastM, [course === 0 ? 0 : footM - COURSE_OVERLAP_M, topM], [-halfSideM, halfSideM]) : [];
  });
}

/**
 * The cut face of casing that still stands over a core, which the courses stop under: one four-sided shape from
 * where the casing begins to the top, or to where the plane passes out through the east face. Empty for a pyramid
 * with no standing casing, or one the plane misses.
 */
export function standingCasingOnCut(pyramid: PyramidFigures, cutEastM: number): number[] {
  if (pyramid.casingStandsFromM === undefined) return [];
  const halfSideAtM = (heightM: number) => casingSideAtM(pyramid, heightM) / 2;
  const footM = pyramid.casingStandsFromM;
  if (halfSideAtM(footM) <= Math.abs(cutEastM)) return [];
  const leavesAtM = pyramid.originalHeightM * (1 - (2 * Math.abs(cutEastM)) / pyramid.casingBaseM);
  const topM = Math.min(pyramid.presentHeightM, leavesAtM);
  return fanOnCut(cutEastM, [[footM - COURSE_OVERLAP_M, -halfSideAtM(footM)], [footM - COURSE_OVERLAP_M, halfSideAtM(footM)], [topM, halfSideAtM(topM)], [topM, -halfSideAtM(topM)]]);
}

/**
 * The courses of a core with everything east of the cut taken off: each block ends on the plane, and one that lies
 * wholly east of it is left out. The blocks are cut and not clipped in the shader, so that their treads end in a true
 * edge on the cut face. A course is square, centred on the pyramid, and turned as the pyramid is.
 */
export function coursesWestOfCut(courses: readonly StoneBox[], cutEastM: number): StoneBox[] {
  return courses.flatMap((course) => {
    const halfSideM = course.size[0] / 2;
    if (halfSideM <= cutEastM) return [course];
    if (cutEastM <= -halfSideM) return [];
    // The middle of what is left lies this far along the block's own east.
    const shiftM = (cutEastM - halfSideM) / 2;
    const centre: StoneBox["centre"] = [course.centre[0] + shiftM * Math.cos(course.yawRad), course.centre[1], course.centre[2] - shiftM * Math.sin(course.yawRad)];
    return [{ ...course, centre, size: [halfSideM + cutEastM, course.size[1], course.size[2]] }];
  });
}

/** The lowest floor of an interior, which is below the pavement when it has rooms in the rock. */
export const lowestFloorM = (voids: readonly InteriorVoid[]) => Math.min(...voids.flatMap(({ from, to }) => [from[1], to[1]]));

/** The box a group of voids fills, as its least and greatest corner. */
export function voidsExtent(voids: readonly InteriorVoid[]): { least: Vec3; greatest: Vec3 } {
  const corners = voids.flatMap((interiorVoid) => [...ringAt(interiorVoid, interiorVoid.from), ...ringAt(interiorVoid, interiorVoid.to)]);
  const along = (axis: 0 | 1 | 2) => corners.map((corner) => corner[axis]);
  return { least: [Math.min(...along(0)), Math.min(...along(1)), Math.min(...along(2))], greatest: [Math.max(...along(0)), Math.max(...along(1)), Math.max(...along(2))] };
}

/** A point of a pyramid's own frame in walk metres, on a pyramid whose base is at y = 0. */
export function interiorToWalk(pyramid: Pick<Pyramid, "centre" | "azimuthArcmin">, [eastM, upM, southM]: InteriorPoint): Vec3 {
  const yawRad = yawOfAzimuthRad(pyramid.azimuthArcmin);
  return [pyramid.centre[0] + eastM * Math.cos(yawRad) + southM * Math.sin(yawRad), upM, pyramid.centre[1] - eastM * Math.sin(yawRad) + southM * Math.cos(yawRad)];
}

/** [EST] A card inside a pyramid shows this far beyond its rooms, on the plan and in height. A convenience, not a find. */
const CARD_BEYOND_ROOM_M = 4;
/** [EST] The name of a room floats this far east of the cut face, at the room's own height, so it shows on the open cut. */
const NAME_EAST_OF_CUT_M = 1.5;
/** [EST] The card of rooms below the pavement also shows to someone this far above the pavement over them: no one can go down. */
const CARD_ABOVE_PAVEMENT_M = 12;

/** Where the card of a group of voids shows: within reach of the box they fill. A flyer inside any of them is in range. */
export function interiorLandmarkPlace(pyramid: Pick<Pyramid, "centre" | "azimuthArcmin">, voids: readonly InteriorVoid[], cutEastM: number): LandmarkPlace {
  const { least, greatest } = voidsExtent(voids);
  const middle: InteriorPoint = [(least[0] + greatest[0]) / 2, (least[1] + greatest[1]) / 2, (least[2] + greatest[2]) / 2];
  // The name floats beside the first void named, which is the room the card is called after.
  const first = voidsExtent(voids.slice(0, 1));
  return {
    positionM: interiorToWalk(pyramid, middle),
    markerM: interiorToWalk(pyramid, [cutEastM + NAME_EAST_OF_CUT_M, (first.least[1] + first.greatest[1]) / 2, (first.least[2] + first.greatest[2]) / 2]),
    rangeM: Math.hypot(greatest[0] - least[0], greatest[2] - least[2]) / 2 + CARD_BEYOND_ROOM_M,
    surrounds: true,
    insideAnother: true,
    reachHeightM: Math.max((greatest[1] - least[1]) / 2 + CARD_BEYOND_ROOM_M, CARD_ABOVE_PAVEMENT_M - middle[1]),
  };
}

/** A place for every card of an interior, by its place id. A card naming a void the interior lacks is left out. */
export function interiorLandmarkPlaces(pyramid: Pick<Pyramid, "centre" | "azimuthArcmin">, interior: PyramidInterior): Record<string, LandmarkPlace> {
  const places = Object.entries(interior.cards).flatMap(([placeId, voidIds]) => {
    const voids = interior.voids.filter((interiorVoid) => voidIds.includes(interiorVoid.id));
    return voids.length > 0 ? [[placeId, interiorLandmarkPlace(pyramid, voids, interior.cutEastM)] as const] : [];
  });
  return Object.fromEntries(places);
}

/** [EST] The opened ground goes this far below the lowest room, so that room's floor shows. */
export const PIT_BELOW_FLOOR_M = 2;

/**
 * The level a flyer may go down to under a plan point while the pyramids are cut open: the floor of the opened
 * ground inside the core's square of a pyramid that has rooms, and null anywhere else. The square is taken on the
 * walk's axes; a pyramid's turn of a few arcminutes moves its edge by centimetres.
 */
export function openedFloorUnder(pyramids: readonly Pick<Pyramid, "id" | "centre" | "coreBaseM">[], interiors: readonly PyramidInterior[], baseOffsetM: Readonly<Record<string, number>>): (east: number, south: number) => number | null {
  const opened = interiors.flatMap((interior) => {
    const pyramid = pyramids.find((candidate) => candidate.id === interior.pyramidId);
    return pyramid ? [{ pyramid, floorM: (baseOffsetM[pyramid.id] ?? 0) + lowestFloorM(interior.voids) - PIT_BELOW_FLOOR_M }] : [];
  });
  return (east, south) => {
    const under = opened.find(({ pyramid: { centre, coreBaseM } }) => Math.max(Math.abs(east - centre[0]), Math.abs(south - centre[1])) < coreBaseM / 2);
    return under ? under.floorM : null;
  };
}
