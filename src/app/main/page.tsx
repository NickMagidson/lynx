import CesiumWrapper from "../Components/CesiumWrapper";
import mainData from "@/data/main.json";
import type { TleObject } from "../utils/sgp4FromTle";

const tleEntries = mainData.slice(0, 20) as TleObject[];

export default function MainPage() {
  return (
    <CesiumWrapper
      positions={[]}
      tleEntries={tleEntries}
    />
  );
}
