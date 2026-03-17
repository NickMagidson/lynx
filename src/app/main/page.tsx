import CesiumWrapper from "../Components/CesiumWrapper";
import SatelliteInfoPanel from "../Components/SatelliteInfoPanel";
import { SelectedSatelliteProvider } from "../context/SelectedSatelliteContext";
import mainData from "@/data/main.json";
import type { TleObject } from "../utils/sgp4FromTle";

const tleEntries = mainData.filter(
  (e: { TLE_LINE1?: string; TLE_LINE2?: string }) => e.TLE_LINE1 && e.TLE_LINE2
) as TleObject[];

export default function MainPage() {
  return (
    <SelectedSatelliteProvider>
      <div className="relative">
        <CesiumWrapper positions={[]} tleEntries={tleEntries} />
        <SatelliteInfoPanel />
      </div>
      {/* Future search UI: render under SelectedSatelliteProvider and on result pick call:
          setSelectedSatellite(selectedResult) from useSelectedSatellite(). */}
    </SelectedSatelliteProvider>
  );
}
