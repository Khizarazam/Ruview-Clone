import { SCENARIOS, CATEGORIES } from "../scenarios";

export default function ScenarioSidebar({ current, onSelect, autoCycle }) {
  const byCategory = CATEGORIES.map((cat) => ({
    cat,
    items: SCENARIOS.filter((s) => s.category === cat),
  }));

  return (
    <div className="flex flex-col h-full overflow-y-auto" style={{ scrollbarWidth: "none" }}>
      <div className="text-white/40 font-mono text-[10px] tracking-widest mb-3 px-1">SCENARIOS</div>

      {autoCycle && (
        <div className="panel-glass rounded-lg px-3 py-2 mb-3 flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-cyan-400 pulse-dot" />
          <span className="font-mono text-[10px] text-cyan-400">AUTO-CYCLE ACTIVE</span>
        </div>
      )}

      {byCategory.map(({ cat, items }) => (
        <div key={cat} className="mb-3">
          <div className="text-white/20 font-mono text-[9px] tracking-widest mb-1.5 px-1 uppercase">{cat}</div>
          <div className="flex flex-col gap-1">
            {items.map((s) => {
              const isActive = s.id === current.id;
              return (
                <button
                  key={s.id}
                  onClick={() => onSelect(s)}
                  className={`text-left px-3 py-2 rounded-lg transition-all duration-200 font-mono text-xs ${
                    isActive
                      ? "text-black font-bold"
                      : "text-white/50 hover:text-white/80 hover:bg-white/5"
                  }`}
                  style={isActive ? { backgroundColor: s.accentColor } : {}}
                >
                  <div className={isActive ? "text-black" : ""}>{s.label}</div>
                  {isActive && (
                    <div className="text-[9px] text-black/60 mt-0.5">{s.description}</div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
