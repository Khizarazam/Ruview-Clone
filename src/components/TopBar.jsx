import { useEffect, useState } from "react";

export default function TopBar({ scenario, paused, onTogglePause, onToggleAutoCycle, autoCycle, fps }) {
  return (
    <header className="panel-glass flex items-center justify-between px-4 py-2 shrink-0">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full pulse-dot" style={{ backgroundColor: "#22d3ee" }} />
          <span className="font-mono text-sm font-bold tracking-tight">
            <span className="text-cyan-400">π</span>
            <span className="text-white"> RuView</span>
          </span>
        </div>
        <div className="text-white/20 text-xs">·</div>
        <span className="text-white/40 font-mono text-xs">WiFi DensePose Sensing Observatory</span>
      </div>

      <div className="flex items-center gap-3">
        <span className="font-mono text-xs text-white/30">{fps} FPS</span>

        <button
          onClick={onToggleAutoCycle}
          className={`font-mono text-[10px] px-2.5 py-1 rounded border transition-colors ${
            autoCycle
              ? "border-cyan-400/60 text-cyan-400 bg-cyan-400/10"
              : "border-white/15 text-white/40 hover:text-white/60"
          }`}
        >
          ▶ AUTO-CYCLE
        </button>

        <button
          onClick={onTogglePause}
          className="font-mono text-[10px] px-2.5 py-1 rounded border border-white/15 text-white/40 hover:text-white/60 transition-colors"
        >
          {paused ? "▶ RESUME" : "⏸ PAUSE"}
        </button>

        <div className="hidden md:flex items-center gap-2 text-white/20 font-mono text-[10px]">
          <span>[A] Orbit</span>
          <span>[D] Scenario</span>
          <span>[Space] Pause</span>
        </div>
      </div>
    </header>
  );
}
