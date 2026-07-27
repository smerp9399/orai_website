import { useState, type ReactNode } from "react";

import { DIMENSION_BITS } from "@/lib/dimension-data";
import { cn } from "@/lib/utils";

function DashedFrame({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("arcade-dashed-frame", className)}>
      <span className="arcade-dashed-corner arcade-dashed-corner-tl" aria-hidden>
        +
      </span>
      <span className="arcade-dashed-corner arcade-dashed-corner-tr" aria-hidden>
        +
      </span>
      <span className="arcade-dashed-corner arcade-dashed-corner-bl" aria-hidden>
        +
      </span>
      <span className="arcade-dashed-corner arcade-dashed-corner-br" aria-hidden>
        +
      </span>
      <p className="arcade-dashed-frame__label font-display uppercase tracking-[0.12em]">{label}</p>
      {children}
    </div>
  );
}

export function DimensionBitsPanel() {
  const [activeId, setActiveId] = useState(DIMENSION_BITS[0].id);
  const active = DIMENSION_BITS.find((d) => d.id === activeId) ?? DIMENSION_BITS[0];

  return (
    <div className="nes-dimension-panel mt-10 max-w-4xl">
      <DashedFrame label="Dimensions">
        <div className="nes-btn-row">
          {DIMENSION_BITS.map((dimension) => (
            <button
              key={dimension.id}
              type="button"
              className={cn("nes-btn", activeId === dimension.id && "nes-btn--active")}
              onClick={() => setActiveId(dimension.id)}
            >
              {dimension.label}
            </button>
          ))}
        </div>
      </DashedFrame>

      <DashedFrame label={active.label} className="mt-8">
        <p className="nes-definition font-pretendard">{active.definition}</p>

        <div className="nes-terminal">
          <p className="nes-terminal__label font-display uppercase tracking-[0.1em]">Example</p>
          <ul className="nes-terminal__probes">
            {active.probes.map((probe) => (
              <li key={probe} className="font-display">
                {probe}
              </li>
            ))}
          </ul>
        </div>
      </DashedFrame>
    </div>
  );
}
