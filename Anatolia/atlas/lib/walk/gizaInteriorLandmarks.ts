/**
 * Text for the landmark cards inside the three main pyramids: one for each main chamber, and one for the Great
 * Pyramid's gallery. Each figure is in `gizaKhufuInterior.ts`, `gizaKhafreInterior.ts` or `gizaMenkaureInterior.ts`
 * with its section or page; measurements are stated as their authors', and a figure this model reckoned is called
 * that. `placeId` is a key of that interior's cards. `gizaLandmarks.ts` adds these to the site's cards.
 */

import { KHAFRE_INTERIOR_SOURCES } from "./gizaKhafreInterior";
import { KHUFU_INTERIOR_SOURCES } from "./gizaKhufuInterior";
import { MENKAURE_INTERIOR_SOURCES } from "./gizaMenkaureInterior";
import type { Landmark } from "./landmarks";

const KHUFU_CARDS: readonly Landmark[] = [
  {
    id: "khufu-kings-chamber",
    name: "King's Chamber",
    enclosureId: "khufu",
    placeId: "khufu-kings-chamber",
    description:
      "A flat-roofed room of red granite, which Petrie measured at about 412.3 inches from east to west and 206.1 from north to south, some 10.47 m by 5.24 m, with its floor 1692.8 inches above the pavement, about 43.0 m, and its ceiling about 5.84 m above that. " +
      "It lies south of the pyramid's centre and mostly west of the passages: its north wall is 8.40 m south of the centre and its east wall 7.75 m east of it. " +
      "Petrie found every one of its nine roof beams cracked across near the south side. " +
      "Above it are five low spaces, the top one roofed with sloping slabs: Perring, measuring for Vyse in 1837, put that roof 69 ft 3 in above the chamber floor, and the model shares out the levels between, which no source read gives.",
    source: KHUFU_INTERIOR_SOURCES.kings,
  },
  {
    id: "khufu-queens-chamber",
    name: "Queen's Chamber",
    enclosureId: "khufu",
    placeId: "khufu-queens-chamber",
    description:
      "A limestone room with a pointed roof, which Petrie measured at 205.85 inches from north to south and 226.47 from east to west, about 5.23 m by 5.75 m, 184.47 inches high at the side walls and 245.1 to the ridge, about 6.23 m. " +
      "Its floor is 834.4 inches above the pavement, about 21.2 m, and he found the ridge of its roof in the middle plane of the pyramid from north to south, to within his error of measuring. " +
      "The name is a later one and says nothing about who or what the room was for. " +
      "The niche in its east wall and the two narrow channels in its north and south walls are not drawn.",
    source: KHUFU_INTERIOR_SOURCES.queens,
  },
  {
    id: "khufu-grand-gallery",
    name: "Grand Gallery",
    enclosureId: "khufu",
    placeId: "khufu-grand-gallery",
    description:
      "The ascending passage opens into this tall sloping hall, which Petrie measured at 1883.6 inches from wall to wall along the slope, about 47.8 m, rising at about 26°17′. " +
      "Its walls close in by seven overhanging laps of stone, so that it is about 2.09 m wide at the foot of the walls and 1.04 m at the roof; half its height varies from 167 to 172 inches, which makes it about 8.6 m high. " +
      "The model draws the seven laps alike and leaves out the ramps along the floor and the great step at the head.",
    source: KHUFU_INTERIOR_SOURCES.gallery,
  },
  {
    id: "khufu-subterranean-chamber",
    name: "Subterranean Chamber",
    enclosureId: "khufu",
    placeId: "khufu-subterranean-chamber",
    description:
      "A room cut in the rock under the pyramid and never finished: Petrie measured it at 553.5 inches from east to west and about 326 from north to south, some 14.1 m by 8.3 m, with its roof 1056 inches below the pavement, about 26.8 m. " +
      "The entrance passage runs down to it at 26°31′ for 4140 inches, about 105 m. " +
      "Its floor has no one level: he found the western half left as ridges of rock reaching to within 10 inches of the roof, and a pit sunk in the eastern part. " +
      "The model draws one floor 163 inches below the roof, which is its own choice, and the blind passage that runs on southward for about 16.4 m.",
    source: KHUFU_INTERIOR_SOURCES.subterranean,
  },
];

const KHAFRE_CARDS: readonly Landmark[] = [
  {
    id: "khafre-great-chamber",
    name: "Great chamber of the Second Pyramid",
    enclosureId: "khafre",
    placeId: "khafre-great-chamber",
    description:
      "A room cut in the rock and roofed with a pointed gable of limestone beams, which Petrie measured at 557.9 and 557.4 inches from east to west and 195.8 and 195.9 from north to south, about 14.16 m by 4.97 m, with walls 206.4 inches high and 244.4 to the ridge, about 6.21 m. " +
      "He fixed the passage that leads to it 490.3 inches east of the middle of the north face, and the chamber wholly east of the pyramid's centre, by about 47 inches; Perring, measuring for Vyse in 1837, has 43 ft 10 in and 8 ft. " +
      "Neither prints the level of its floor: the model reckons it at about 2.5 m below the base, from Perring's entrance 37 ft 8 in up and his passage of 104 ft 10 in at 25°55′, and puts its south wall his 3 ft 10 in north of the centre. " +
      "Perring's table calls it Belzoni's Chamber.",
    source: KHAFRE_INTERIOR_SOURCES.petrie,
  },
  {
    id: "khafre-lower-chamber",
    name: "Lower chamber of the Second Pyramid",
    enclosureId: "khafre",
    placeId: "khafre-lower-chamber",
    description:
      "A chamber cut in the rock on the west side of the lower passage, which Petrie measured at 411.9 and 411.2 inches from east to west and 123.1 and 123.6 from north to south, about 10.45 m by 3.13 m. " +
      "Perring gives it 6 ft high at the sides and 8 ft 5 in in the centre, and its sloping entrance 22 ft long at 20°50′. " +
      "No floor level is printed: by the model's reckoning down Perring's slopes it lies about 15.7 m below the base, and that figure is the model's own. " +
      "It lies west of the cut, so it does not show in the cut face.",
    source: KHAFRE_INTERIOR_SOURCES.perring,
  },
];

const MENKAURE_CARDS: readonly Landmark[] = [
  {
    id: "menkaure-large-apartment",
    name: "Large apartment of the Third Pyramid",
    enclosureId: "menkaure",
    placeId: "menkaure-large-apartment",
    description:
      "A room cut in the rock under the pyramid, which Petrie calls the second chamber and measured at 560.2 and 559.5 inches from east to west and 151.6 to 152.5 from north to south, about 14.22 m by 3.86 m, with its ceiling 191.8 inches over the floor at the door, about 4.87 m. " +
      "Perring, measuring for Vyse in 1837, put its floor 34 ft 8 in below the base, its north side 3 ft 3 in south of the centre and its east end 10 ft 4 in east of it. " +
      "Above its doorway opens an earlier passage that runs up at 27°34′ and ends blind in the masonry. " +
      "From the middle of its floor another passage goes down westward to the granite chamber; the pilasters that divide the room are not drawn.",
    source: MENKAURE_INTERIOR_SOURCES.petrie,
  },
  {
    id: "menkaure-granite-chamber",
    name: "Granite chamber of the Third Pyramid",
    enclosureId: "menkaure",
    placeId: "menkaure-granite-chamber",
    description:
      "The lowest room, lined with granite, which Petrie measured at 260.75 and 258.83 inches from north to south and 104.06 to 103.25 from east to west, about 6.60 m by 2.63 m; its roof blocks lean on each other and are cut to a round barrel underneath, which the model draws as a ridge. " +
      "Perring put its floor 51 ft below the base. " +
      "No source read gives the slope of the passage down to it, so its place here is reckoned by the model from Perring's floor levels and lengths, and is an estimate. " +
      "Beside the passage, down a flight of steps, is a chamber with six loculi, 3 ft 3 in lower, whose place along the passage is estimated too; both lie west of the cut and do not show in it.",
    source: MENKAURE_INTERIOR_SOURCES.petrie,
  },
];

/** Every card inside a pyramid, the Great Pyramid's first. */
export const GIZA_INTERIOR_LANDMARKS: readonly Landmark[] = [...KHUFU_CARDS, ...KHAFRE_CARDS, ...MENKAURE_CARDS];
