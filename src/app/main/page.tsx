import CesiumWrapper from "../Components/CesiumWrapper";
import mainData from "@/data/main.json";

const firstObject = mainData[0] as {
  TLE_LINE1: string;
  TLE_LINE2: string;
};

export default function MainPage() {
  return (
    <CesiumWrapper
      positions={[]}
      tleLine1={firstObject.TLE_LINE1}
      tleLine2={firstObject.TLE_LINE2}
    />
  );
}
