"use client";

import React from "react";
import { useSelectedSatellite } from "../context/SelectedSatelliteContext";

export default function SatelliteInfoPanel() {
  const { selectedSatellite, setSelectedSatellite } = useSelectedSatellite();

  if (selectedSatellite === null) {
    return null;
  }

  const { OBJECT_NAME, TLE_LINE1, TLE_LINE2 } = selectedSatellite;

  return (
    <div
      className="absolute bottom-6 left-6 z-10 max-w-md rounded-lg border border-slate-700/80 bg-black/80 p-4 shadow-lg backdrop-blur-sm"
      role="region"
      aria-label="Selected satellite information"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold text-slate-100">
            {OBJECT_NAME ?? "Unnamed satellite"}
          </h3>
          {TLE_LINE1 && (
            <pre className="mt-2 overflow-x-auto text-xs text-slate-400">
              {TLE_LINE1}
            </pre>
          )}
          {TLE_LINE2 && (
            <pre className="mt-0.5 overflow-x-auto text-xs text-slate-400">
              {TLE_LINE2}
            </pre>
          )}
        </div>
        <button
          type="button"
          onClick={() => setSelectedSatellite(null)}
          className="shrink-0 rounded px-2 py-1 text-xs text-slate-400 transition-colors hover:bg-slate-700/50 hover:text-slate-200"
          aria-label="Clear selection"
        >
          Close
        </button>
      </div>
    </div>
  );
}
