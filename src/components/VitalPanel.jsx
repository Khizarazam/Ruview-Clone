import { useEffect, useState } from "react";

function AnimatedValue({ target, unit, decimals = 0 }) {
  const [val, setVal] = useState(target ?? 0);
  useEffect(() => {
    if (target === null || target === undefined) { setVal(null); return; }
    const step = (target - val) / 12;
    if (Math.abs(step) < 0.05) { setVal(target); return; }
    const id = setInterval(() => {
      setVal((v) => {
        const next = v + step;
        if (Math.abs(next - target) < 0.1) { clearInterval(id); return target; }
        return next;
      });
    }, 30);
    return () => clearInterval(id);
  }, [target]);

  if (val === null) return <span className="text-white/30">--</span>;
  return <span>{decimals ? val.toFixed(decimals) : Math.round(val)} <span className="text-xs text-white/40">{unit}</span></span>;
}

function HeartWave({ bpm, color }) {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    const interval = bpm ? 60000 / bpm : 1000;
    const id = setInterval(() => setPhase((p) => p + 1), interval / 10);
    return () => clearInterval(id);
  }, [bpm]);

  const points = Array.from({ length: 60 }, (_, i) => {
    const x = (i / 59) * 100;
    const t = (i + phase * 0.1) * 0.3;
    const beat = Math.sin(t * 6) * Math.exp(-((t % (Math.PI)) ** 2) * 2);
    const y = 50 - beat * 30;
    return `${x},${y}`;
  }).join(" ");

  return (
    <svg viewBox="0 0 100 100" className="w-full h-10" preserveAspectRatio="none">
      <polyline points={points} fill="none" stroke={color || "#f43f5e"} strokeWidth="1.5" />
    </svg>
  );
}

export default function VitalPanel({ scenario }) {
  const { heartRate, respiration, confidence, rssi, variance, motion, persons, presence, fallDetected, accentColor } = scenario;

  return (
    <div className="flex flex-col gap-3 h-full overflow-y-auto" style={{ scrollbarWidth: "none" }}>

      {/* Fall alert */}
      {fallDetected && (
        <div className="panel-glass rounded-lg p-3 border-red-500/60 border animate-pulse">
          <div className="flex items-center gap-2">
            <span className="text-red-400 text-lg">⚠</span>
            <div>
              <div className="font-mono text-red-400 text-xs font-bold tracking-widest">FALL DETECTED</div>
              <div className="text-white/50 text-[11px]">Emergency alert active</div>
            </div>
          </div>
        </div>
      )}

      {/* Vital Signs */}
      <div className="panel-glass rounded-lg p-3">
        <div className="text-white/40 font-mono text-[10px] tracking-widest mb-2">VITAL SIGNS</div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <div className="flex items-center gap-1 mb-1">
              <span className="text-red-400 text-xs">♡</span>
              <span className="text-white/40 font-mono text-[10px]">HEART RATE</span>
            </div>
            <div className="font-mono text-xl font-bold text-white">
              <AnimatedValue target={heartRate} unit="BPM" />
            </div>
            <HeartWave bpm={heartRate} color="#f43f5e" />
          </div>
          <div>
            <div className="flex items-center gap-1 mb-1">
              <span className="text-blue-400 text-xs">☼</span>
              <span className="text-white/40 font-mono text-[10px]">RESPIRATION</span>
            </div>
            <div className="font-mono text-xl font-bold text-white">
              <AnimatedValue target={respiration} unit="RPM" />
            </div>
            <HeartWave bpm={respiration ? respiration * 4 : null} color="#60a5fa" />
          </div>
        </div>

        <div className="mt-2">
          <div className="flex justify-between text-[10px] font-mono mb-1">
            <span className="text-white/40">⚖ CONFIDENCE</span>
            <span className="text-white/60">{confidence}%</span>
          </div>
          <div className="w-full bg-white/10 rounded-full h-1">
            <div
              className="h-1 rounded-full transition-all duration-700"
              style={{ width: `${confidence}%`, backgroundColor: accentColor }}
            />
          </div>
        </div>
      </div>

      {/* WiFi Signal */}
      <div className="panel-glass rounded-lg p-3">
        <div className="text-white/40 font-mono text-[10px] tracking-widest mb-2">WIFI SIGNAL</div>
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: "RSSI", value: `${rssi}`, unit: "dBm" },
            { label: "VARIANCE", value: variance.toFixed(2), unit: "" },
            { label: "MOTION", value: motion.toFixed(2), unit: "" },
          ].map(({ label, value, unit }) => (
            <div key={label} className="bg-white/5 rounded p-2 text-center">
              <div className="text-white/30 font-mono text-[9px] tracking-wider">{label}</div>
              <div className="font-mono text-sm font-bold text-white mt-0.5">
                {value}<span className="text-[10px] text-white/30"> {unit}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Presence */}
      <div className="panel-glass rounded-lg p-3">
        <div className="text-white/40 font-mono text-[10px] tracking-widest mb-2">DETECTION</div>
        <div className="grid grid-cols-2 gap-2">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full pulse-dot ${presence ? "bg-green-400" : "bg-white/20"}`} />
            <div>
              <div className="text-white/30 text-[9px] font-mono">PRESENCE</div>
              <div className={`font-mono text-xs font-bold ${presence ? "text-green-400" : "text-white/40"}`}>
                {presence ? "PRESENT" : "ABSENT"}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full flex items-center justify-center"
              style={{ backgroundColor: `${accentColor}22`, border: `1px solid ${accentColor}66` }}>
              <span className="font-mono text-xs font-bold" style={{ color: accentColor }}>{persons}</span>
            </div>
            <div>
              <div className="text-white/30 text-[9px] font-mono">PERSONS</div>
              <div className="font-mono text-xs font-bold text-white">{persons === 0 ? "NONE" : `${persons} TRACKED`}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Mode badges */}
      <div className="panel-glass rounded-lg p-3">
        <div className="text-white/40 font-mono text-[10px] tracking-widest mb-2">ACTIVE MODES</div>
        <div className="flex flex-col gap-1">
          {[
            { icon: "⚪", label: "Human Pose Estimation", active: persons > 0 },
            { icon: "♥", label: "Vital Sign Monitoring", active: !!heartRate },
            { icon: "☸", label: "Presence Detection", active: true },
          ].map(({ icon, label, active }) => (
            <div key={label} className="flex items-center gap-2">
              <span className={`text-xs ${active ? "opacity-100" : "opacity-20"}`}>{icon}</span>
              <span className={`font-mono text-[10px] ${active ? "text-white/70" : "text-white/20"}`}>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
