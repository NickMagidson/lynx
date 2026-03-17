"use client";

import React from "react";
import type { TleObject } from "../utils/sgp4FromTle";

export type SelectedSatelliteContextValue = {
  selectedSatellite: TleObject | null;
  setSelectedSatellite: (sat: TleObject | null) => void;
};

const SelectedSatelliteContext =
  React.createContext<SelectedSatelliteContextValue | null>(null);

export function SelectedSatelliteProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [selectedSatellite, setSelectedSatellite] =
    React.useState<TleObject | null>(null);

  const value: SelectedSatelliteContextValue = React.useMemo(
    () => ({ selectedSatellite, setSelectedSatellite }),
    [selectedSatellite]
  );

  return (
    <SelectedSatelliteContext.Provider value={value}>
      {children}
    </SelectedSatelliteContext.Provider>
  );
}

export function useSelectedSatellite(): SelectedSatelliteContextValue {
  const context = React.useContext(SelectedSatelliteContext);
  if (context === null) {
    throw new Error(
      "useSelectedSatellite must be used within a SelectedSatelliteProvider"
    );
  }
  return context;
}
