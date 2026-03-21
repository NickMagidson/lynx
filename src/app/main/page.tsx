import fs from "fs";
import path from "path";
import CesiumWrapper from "../Components/CesiumWrapper";
import SatelliteInfoPanel from "../Components/SatelliteInfoPanel";
import { SelectedSatelliteProvider } from "../context/SelectedSatelliteContext";
import { parseTleTextFile } from "../utils/parseTleTextFile";

/** Limit satellites passed to the client for load time and scene performance. */
const MAX_TLE_ENTRIES = 20000;

const tleFilePath = path.join(
  process.cwd(),
  "src/data/TLE_3_21_2026.txt"
);

const tleEntries = parseTleTextFile(
  fs.readFileSync(tleFilePath, "utf-8")
).slice(0, MAX_TLE_ENTRIES);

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
