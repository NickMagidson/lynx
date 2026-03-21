"use client";

import { useCesiumControls } from "../context/CesiumControlsContext";

export default function Header() {
  const { controls } = useCesiumControls();
  const { resetView } = controls;

  return (
    <header className="fixed top-0 inset-x-0 z-50 h-14 px-10 flex items-center justify-between bg-black/70 backdrop-blur-md">
      <div className="text-sm font-semibold tracking-wide uppercase">
        Logo
      </div>
      <nav className="flex items-center gap-6 text-sm">
        <a href="#menu-item-1" className="hover:text-slate-200 transition-colors">
          Live
        </a>
        <a href="#menu-item-2" className="hover:text-slate-200 transition-colors">
          Sandbox
        </a>
      </nav>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => resetView && resetView()}
          className="rounded-md border border-slate-700/70 bg-black/40 px-3 py-1.5 text-xs font-medium text-slate-100 shadow-sm transition-colors hover:border-slate-500 hover:bg-slate-900/60 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!resetView}
        >
          Reset view
        </button>
      </div>
    </header>
  );
}

