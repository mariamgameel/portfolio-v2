import { Compass } from 'lucide-react';
import { JOURNEY_DESTINATIONS } from '../three/journeyPath';

interface DestinationIndicatorProps {
  activeIndex: number;
  calmMode: boolean;
  onJumpToSection: (sectionId: string) => void;
}

export function DestinationIndicator({
  activeIndex,
  calmMode,
  onJumpToSection,
}: DestinationIndicatorProps) {
  const dest = JOURNEY_DESTINATIONS[activeIndex] ?? JOURNEY_DESTINATIONS[0];
  const visible = activeIndex > 0;

  return (
    <div
      aria-label="3D Island Waypoint"
      className={`fixed bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-3 rounded-full px-3.5 py-2 glass-pill transition-all duration-500 ${
        visible
          ? 'pointer-events-auto translate-y-0 opacity-100'
          : 'pointer-events-none translate-y-3 opacity-0'
      }`}
    >
      <Compass className="h-3.5 w-3.5 shrink-0 theme-accent" />
      <div className="flex items-center gap-2 whitespace-nowrap text-[11px] font-medium theme-text-primary">
        <span className="tabular-nums theme-accent">
          {String(dest.index + 1).padStart(2, '0')} / {String(JOURNEY_DESTINATIONS.length).padStart(2, '0')}
        </span>
        <span className="opacity-40">·</span>
        <span>{dest.name}</span>
      </div>

      <div className="hidden items-center gap-1 pl-1 sm:flex">
        {JOURNEY_DESTINATIONS.map((item) => {
          const isActive = item.index === activeIndex;
          return (
            <button
              key={item.id}
              type="button"
              title={`${item.subtitle}: ${item.name}`}
              aria-label={`Travel to ${item.name} (${item.subtitle})`}
              onClick={() => onJumpToSection(item.id)}
              className={`h-1.5 rounded-full transition-all ${
                isActive
                  ? 'w-4 bg-[#e6d3b3]'
                  : 'w-1.5 bg-white/35 hover:bg-white/65'
              }`}
            />
          );
        })}
      </div>

      {calmMode && (
        <span className="hidden text-[10px] theme-text-muted sm:inline">(Calm)</span>
      )}
    </div>
  );
}
