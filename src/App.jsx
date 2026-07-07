import { useCallback, useEffect, useRef, useState } from "react";
import ThreeScene from "./scenes/ThreeScene";
import VitalPanel from "./components/VitalPanel";
import ScenarioSidebar from "./components/ScenarioSidebar";
import TopBar from "./components/TopBar";
import { SCENARIOS } from "./scenarios";

const CYCLE_DURATION = 30000;

export default function App() {
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [autoCycle, setAutoCycle] = useState(false);
  const [paused, setPaused] = useState(false);
  const [fps, setFps] = useState(60);
  const cycleRef = useRef(null);
  const fpsRef = useRef({ frames: 0, last: performance.now() });

  const scenario = SCENARIOS[scenarioIndex];

  // FPS counter
  useEffect(() => {
    let animId;
    const tick = () => {
      animId = requestAnimationFrame(tick);
      fpsRef.current.frames++;
      const now = performance.now();
      if (now - fpsRef.current.last > 500) {
        setFps(Math.round((fpsRef.current.frames * 1000) / (now - fpsRef.current.last)));
        fpsRef.current.frames = 0;
        fpsRef.current.last = now;
      }
    };
    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, []);

  // Auto-cycle
  useEffect(() => {
    if (!autoCycle || paused) { clearInterval(cycleRef.current); return; }
    cycleRef.current = setInterval(() => {
      setScenarioIndex((i) => (i + 1) % SCENARIOS.length);
    }, CYCLE_DURATION);
    return () => clearInterval(cycleRef.current);
  }, [autoCycle, paused]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e) => {
      if (e.code === "Space") { e.preventDefault(); setPaused((p) => !p); }
      if (e.key === "d" || e.key === "D") setScenarioIndex((i) => (i + 1) % SCENARIOS.length);
      if (e.key === "a" || e.key === "A") setScenarioIndex((i) => (i - 1 + SCENARIOS.length) % SCENARIOS.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const selectScenario = useCallback((s) => {
    setScenarioIndex(SCENARIOS.indexOf(s));
    setAutoCycle(false);
  }, []);

  return (
    <div className="w-screen h-screen flex flex-col bg-black text-white overflow-hidden">
      <TopBar
        scenario={scenario}
        paused={paused}
        onTogglePause={() => setPaused((p) => !p)}
        onToggleAutoCycle={() => setAutoCycle((a) => !a)}
        autoCycle={autoCycle}
        fps={fps}
      />

      <div className="flex flex-1 overflow-hidden">
        {/* Left: Vital signs panel */}
        <div className="w-52 shrink-0 p-2 overflow-hidden">
          <VitalPanel scenario={scenario} />
        </div>

        {/* Center: 3D scene */}
        <div className="flex-1 relative overflow-hidden">
          <ThreeScene scenario={scenario} paused={paused} />

          {/* Scenario label overlay */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 pointer-events-none">
            <div
              className="font-mono text-xs font-bold px-4 py-1.5 rounded-full"
              style={{ backgroundColor: `${scenario.accentColor}22`, border: `1px solid ${scenario.accentColor}55`, color: scenario.accentColor }}
            >
              {scenario.label}
            </div>
            <div className="text-white/30 font-mono text-[10px]">{scenario.description}</div>
          </div>

          {/* Top-right: scenario number */}
          <div className="absolute top-3 right-3 font-mono text-[10px] text-white/20">
            {String(scenarioIndex + 1).padStart(2, "0")} / {SCENARIOS.length}
          </div>

          {/* Pause overlay */}
          {paused && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="panel-glass rounded-xl px-6 py-3 font-mono text-white/60 text-sm">
                ⏸ PAUSED — Press Space to resume
              </div>
            </div>
          )}
        </div>

        {/* Right: scenario selector */}
        <div className="w-48 shrink-0 p-2 overflow-hidden">
          <ScenarioSidebar current={scenario} onSelect={selectScenario} autoCycle={autoCycle} />
        </div>
      </div>
    </div>
  );
}
