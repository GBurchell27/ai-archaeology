import { greatCircleAngle, type GlobeLook, type LonLat } from "../globe/ellipsoid";
import { ENTER_ATLAS_ALTITUDE, isInsideAtlasBounds } from "../globe/handoff";
import { altitudeToSee, spanOfSites } from "../globe/siteSpan";
import { MAX_GLOBE_ALTITUDE } from "../globe/viewUrl";
import type { SiteColumns } from "./catalogueTypes";
import { TAS_TEPELER_TOUR } from "./guidedTours";

type Pins = Pick<SiteColumns, "id" | "name" | "lon" | "lat">;

/** Same arrival as a site card (`siteArrivalLook`): regional view, held above the Turkey handoff. */
const ARRIVAL_ALTITUDE = 1_400_000;
const LOWEST_OVER_ATLAS = ENTER_ATLAS_ALTITUDE + 60_000;

export function cataloguePoint(core: Pins, id: string) {
  const index = core.id.indexOf(id);
  if (index < 0) return null;
  return { id, name: core.name[index], longitude: core.lon[index], latitude: core.lat[index] };
}

function direction(from: LonLat, to: LonLat) {
  const radians = Math.PI / 180;
  const delta = (to.longitude - from.longitude) * radians;
  const a = from.latitude * radians;
  const b = to.latitude * radians;
  const east = Math.sin(delta) * Math.cos(b);
  const north = Math.cos(a) * Math.sin(b) - Math.sin(a) * Math.cos(b) * Math.cos(delta);
  const sector = Math.round(Math.atan2(east, north) * 4 / Math.PI);
  return ["N", "NE", "E", "SE", "S", "SW", "W", "NW"][(sector + 8) % 8];
}

/** Only published stops already on the globe. No location-dependent catalogue requests. */
export function nearbyStops(core: Pins, from: LonLat) {
  return TAS_TEPELER_TOUR.stops.flatMap(({ siteId }) => {
    const site = cataloguePoint(core, siteId);
    if (!site) return [];
    const km = 6371 * greatCircleAngle(from, site);
    if (!(km <= 150)) return [];
    return [{ id: site.id, name: site.name, km, bearing: km < 0.1 ? "" : direction(from, site) }];
  }).sort((a, b) => a.km - b.km);
}

function arrivalLook(place: LonLat, currentAltitude: number): GlobeLook {
  const altitude = Math.min(ARRIVAL_ALTITUDE, currentAltitude);
  return {
    longitude: place.longitude,
    latitude: place.latitude,
    altitude: isInsideAtlasBounds(place) ? Math.max(altitude, LOWEST_OVER_ATLAS) : altitude,
  };
}

/** Where the globe looks after a town or a position: the origin and the listed stops, as the theory lens frames several sites. */
export function nearbyArrivalLook(core: Pins, from: LonLat, currentAltitude = Number.POSITIVE_INFINITY): GlobeLook {
  const stops = nearbyStops(core, from);
  if (!stops.length) return arrivalLook(from, currentAltitude);
  const places: LonLat[] = [from];
  for (const stop of stops) {
    const site = cataloguePoint(core, stop.id);
    if (site) places.push(site);
  }
  const span = spanOfSites(places);
  const arrival = arrivalLook(span ?? from, currentAltitude);
  if (!span) return arrival;
  return { ...arrival, altitude: Math.min(MAX_GLOBE_ALTITUDE, Math.max(arrival.altitude, altitudeToSee(span))) };
}
