"use client";

import React from "react";

export type CesiumControls = {
  resetView?: () => void;
};

type CesiumControlsContextValue = {
  controls: CesiumControls;
  setControls: React.Dispatch<React.SetStateAction<CesiumControls>>;
};

const CesiumControlsContext =
  React.createContext<CesiumControlsContextValue | null>(null);

export function CesiumControlsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [controls, setControls] = React.useState<CesiumControls>({});

  const value = React.useMemo(
    () => ({ controls, setControls }),
    [controls]
  );

  return (
    <CesiumControlsContext.Provider value={value}>
      {children}
    </CesiumControlsContext.Provider>
  );
}

export function useCesiumControls(): CesiumControlsContextValue {
  const context = React.useContext(CesiumControlsContext);
  if (context === null) {
    throw new Error(
      "useCesiumControls must be used within a CesiumControlsProvider"
    );
  }
  return context;
}

