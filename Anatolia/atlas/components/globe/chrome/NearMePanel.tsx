import { useState } from "react";
import type { GlobeLook } from "@/lib/globe/ellipsoid";
import type { SiteColumns } from "@/lib/world/catalogueTypes";
import { TAS_TEPELER_TOUR } from "@/lib/world/guidedTours";
import { cataloguePoint, nearbyArrivalLook, nearbyStops } from "@/lib/world/nearMe";
import { PanelShell } from "./PanelShell";
import ui from "./chrome.module.css";
import styles from "./WondersPanel.module.css";

type Props = {
  core: SiteColumns;
  onVisit(id: string): void;
  onStartTour(id: string, stop?: string): void;
  onFlyToLook(look: GlobeLook): void;
  onBack(): void;
  onClose(): void;
};

function useNearby(core: SiteColumns, onFlyToLook: (look: GlobeLook) => void) {
  const [origin, setOrigin] = useState("");
  const [rows, setRows] = useState<ReturnType<typeof nearbyStops>>([]);
  const pending = origin === "Locating…";
  function showFrom(from: { longitude: number; latitude: number }, label: string) {
    setOrigin(label);
    setRows(nearbyStops(core, from));
    onFlyToLook(nearbyArrivalLook(core, from));
  }
  function locate() {
    const failed = () => setOrigin("Location unavailable. Choose a town below.");
    if (!navigator.geolocation) return failed();
    setRows([]);
    setOrigin("Locating…");
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      showFrom(coords, "Your location");
    }, failed, { timeout: 10000 });
  }
  function town(id: string) {
    const point = cataloguePoint(core, id);
    if (!point) return;
    showFrom(point, point.name);
  }
  return { rows, origin, pending, locate, town };
}

export function NearMePanel(props: Props) {
  const { rows, origin, pending, locate, town } = useNearby(props.core, props.onFlyToLook);
  const far = origin === "Your location" && !rows.length;
  return (
    <PanelShell dataRole="near-me" eyebrow="Taş Tepeler" title="Near me" closeName="Near me" onClose={props.onClose}>
      <p>Near me covers the Taş Tepeler tour stops in south-east Türkiye.</p>
      {!rows.length && <p>The atlas never saves or sends your position.</p>}
      <div className={styles.actions}>
        <button type="button" className={ui.button} disabled={pending} onClick={locate}>Use my location</button>
        <button type="button" className={ui.button} onClick={props.onBack}>Back to Wonders</button>
      </div>
      <p role="status">{far ? "No tour stops within 150 km." : origin}</p>
      {far && <button className={ui.button} onClick={() => props.onStartTour(TAS_TEPELER_TOUR.id)}>Take the tour</button>}
      {!!rows.length && <Results {...props} rows={rows} />}
      <p>Pick a town instead</p>
      <div className={styles.actions}>
        <button className={ui.chip} disabled={pending} onClick={() => town("Q14544632")}>Şanlıurfa Castle</button>
        <button className={ui.chip} disabled={pending} onClick={() => town("658427")}>Harran</button>
      </div>
    </PanelShell>
  );
}

function Results({ rows, onVisit, onStartTour }: Props & { rows: ReturnType<typeof nearbyStops> }) {
  return <>
    <p className={styles.why}>Straight-line distances. Check access and use official entrances.</p>
    <ol className={styles.list}>
      {rows.map(({ id, name, km, bearing }) => (
        <li key={id} className={styles.actions} data-near={id}>
          <button type="button" className={ui.button} onClick={() => onVisit(id)}>
            {name} · {km.toFixed(1)} km {bearing}
          </button>
          <button type="button" className={ui.chip} aria-label={`Start tour at ${name}`}
            onClick={() => onStartTour(TAS_TEPELER_TOUR.id, id)}>Tour from here</button>
          {id === "Q1151606" && <span>Submerged</span>}
        </li>
      ))}
    </ol>
  </>;
}
