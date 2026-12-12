import { greatCircleAngle, type LonLat } from "../globe/ellipsoid";
import type { SiteColumns } from "./catalogueTypes";
import { TAS_TEPELER_TOUR } from "./guidedTours";

type Pins = Pick<SiteColumns, "id" | "name" | "lon" | "lat">;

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
