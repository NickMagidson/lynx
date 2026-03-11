import CesiumWrapper from "../Components/CesiumWrapper";

const DEMO_TLE_LINE1 =
  "1 25544U 98067A   24070.51782407  .00006484  00000-0  12035-3 0  9993";
const DEMO_TLE_LINE2 =
  "2 25544  51.6439  32.1281 0006008  76.8618  58.0505 15.50079139442263";

export default function MainPage() {
  return (
    <CesiumWrapper
      positions={[]}
      tleLine1={DEMO_TLE_LINE1}
      tleLine2={DEMO_TLE_LINE2}
    />
  );
}
