import { CAMERA_STOPS, CameraStop, StopId } from '../scene/cameraPath';

interface ScrollHUDProps {
  activeStop: CameraStop;
  progress: number;
  onJumpToStop: (id: StopId) => void;
}

export function ScrollHUD({ activeStop, progress, onJumpToStop }: ScrollHUDProps) {
  return (
    <aside
      aria-label="Battlefield waypoints"
      style={{
        position: 'fixed',
        right: 'clamp(14px, 3vw, 32px)',
        top: '50%',
        transform: 'translateY(-50%)',
        zIndex: 22,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: '14px',
      }}
    >
      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
          padding: '14px 24px 14px 14px',
          background: 'rgba(9, 10, 12, 0.58)',
          border: '1px solid rgba(180, 190, 200, 0.14)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            right: '13px',
            top: '18px',
            bottom: '18px',
            width: '1px',
            background: 'rgba(200, 210, 220, 0.24)',
          }}
        >
          <div
            style={{
              width: '100%',
              height: `${Math.max(4, Math.min(100, progress * 100))}%`,
              background: 'linear-gradient(to bottom, var(--ember), var(--cold-green))',
              transition: 'height 0.12s linear',
            }}
          />
        </div>

        {CAMERA_STOPS.map((stop) => {
          const isActive = stop.id === activeStop.id;
          return (
            <button
              key={stop.id}
              type="button"
              onClick={() => onJumpToStop(stop.id)}
              aria-current={isActive ? 'step' : undefined}
              style={{
                position: 'relative',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '10px',
                background: 'transparent',
                border: 'none',
                padding: '2px 0',
                cursor: 'pointer',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.68rem',
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                color: isActive ? '#f2f4f6' : 'rgba(180, 188, 196, 0.56)',
                transition: 'color 0.2s ease',
              }}
            >
              <span className="hide-sm">
                {stop.index} · {stop.label}
              </span>
              <span
                style={{
                  position: 'absolute',
                  right: '-10.5px',
                  transform: 'translateX(50%)',
                  width: isActive ? '7px' : '5px',
                  height: isActive ? '7px' : '5px',
                  borderRadius: '50%',
                  background: isActive ? stop.accent : 'rgba(180, 188, 196, 0.45)',
                  boxShadow: isActive ? `0 0 10px ${stop.accent}` : 'none',
                  transition: 'all 0.2s ease',
                }}
              />
            </button>
          );
        })}
      </div>
    </aside>
  );
}
