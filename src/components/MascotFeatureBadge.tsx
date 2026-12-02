import type { CSSProperties } from 'react';

export type MascotSceneKind =
  | 'classes'
  | 'boards'
  | 'gatetap'
  | 'saved'
  | 'rfid'
  | 'offline';

interface MascotFeatureBadgeProps {
  scene: MascotSceneKind;
  size?: number;
  className?: string;
  style?: CSSProperties;
}

/**
 * Un-stroked 2D flat/cel-shaded mascot vignettes for the 6-card EverydayGrid.
 * Replaces generic small UI icons with dominant character-led illustrations.
 */
export function MascotFeatureBadge({
  scene,
  size = 88,
  className = '',
  style,
}: MascotFeatureBadgeProps) {
  const white = '#FFFFFF';
  const shade = '#DDE0E6';
  const goggle = '#CFCFD4';
  const ink = '#111111';
  const amber = '#E9A92A';
  const easytrip = '#168052';
  const autosweep = '#1677B8';

  const renderBaseHead = (
    cx: number,
    cy: number,
    sleeping = false,
    pupilShiftX = 0
  ) => (
    <g>
      {/* Dual-color RFID crest */}
      <path
        d={`M${cx - 6} ${cy - 22}C${cx - 6} ${cy - 28} ${cx - 1} ${cy - 31} ${cx + 2} ${cy - 28}C${cx + 4} ${cy - 26} ${cx + 3} ${cy - 22} ${cx} ${cy - 19}H${cx - 6}V${cy - 22}Z`}
        fill={easytrip}
      />
      <path
        d={`M${cx + 1} ${cy - 20}C${cx + 3} ${cy - 25} ${cx + 8} ${cy - 27} ${cx + 10} ${cy - 24}C${cx + 12} ${cy - 21} ${cx + 8} ${cy - 17} ${cx + 5} ${cy - 16}H${cx + 1}V${cy - 20}Z`}
        fill={autosweep}
      />
      {/* Chubby body */}
      <rect x={cx - 26} y={cy - 20} width="52" height="52" rx="25" fill={white} />
      <path
        d={`M${cx - 25} ${cy + 12}C${cx - 20} ${cy + 24} ${cx - 10} ${cy + 29} ${cx} ${cy + 29}C${cx + 10} ${cy + 29} ${cx + 20} ${cy + 24} ${cx + 25} ${cy + 12}C${cx + 24} ${cy + 24} ${cx + 13} ${cy + 32} ${cx} ${cy + 32}C${cx - 13} ${cy + 32} ${cx - 24} ${cy + 24} ${cx - 25} ${cy + 12}Z`}
        fill={shade}
      />
      {/* Driving goggles */}
      <circle cx={cx - 11} cy={cy - 2} r="13" fill={goggle} />
      <circle cx={cx + 11} cy={cy - 2} r="13" fill={goggle} />
      <rect x={cx - 4} y={cy - 5} width="8" height="5" rx="2.5" fill={goggle} />
      <circle cx={cx - 11} cy={cy - 2} r="9.6" fill={white} />
      <circle cx={cx + 11} cy={cy - 2} r="9.6" fill={white} />
      {/* Eyes */}
      {sleeping ? (
        <g>
          <path
            d={`M${cx - 15} ${cy - 1}C${cx - 13} ${cy + 2} ${cx - 9} ${cy + 2} ${cx - 7} ${cy - 1}`}
            stroke={ink}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d={`M${cx + 7} ${cy - 1}C${cx + 9} ${cy + 2} ${cx + 13} ${cy + 2} ${cx + 15} ${cy - 1}`}
            stroke={ink}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>
      ) : (
        <g>
          <circle cx={cx - 10 + pupilShiftX} cy={cy - 2} r="3.2" fill={ink} />
          <circle cx={cx + 10 + pupilShiftX} cy={cy - 2} r="3.2" fill={ink} />
          <circle cx={cx - 11 + pupilShiftX} cy={cy - 3.3} r="1.1" fill={white} />
          <circle cx={cx + 9 + pupilShiftX} cy={cy - 3.3} r="1.1" fill={white} />
        </g>
      )}
      {/* Amber beak */}
      <path
        d={`M${cx - 4.5} ${cy + 5.5}C${cx - 4.5} ${cy + 3} ${cx - 2} ${cy + 1.5} ${cx} ${cy + 1.5}C${cx + 2} ${cy + 1.5} ${cx + 4.5} ${cy + 3} ${cx + 4.5} ${cy + 5.5}C${cx + 4.5} ${cy + 8} ${cx + 2} ${cy + 10.5} ${cx} ${cy + 10.5}C${cx - 2} ${cy + 10.5} ${cx - 4.5} ${cy + 8} ${cx - 4.5} ${cy + 5.5}Z`}
        fill={amber}
      />
    </g>
  );

  return (
    <svg
      width={Math.round(size * 1.25)}
      height={size}
      viewBox="0 0 120 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={style}
      aria-hidden="true"
    >
      {/* Soft ground shadow */}
      <ellipse cx="52" cy="88" rx="34" ry="4.5" fill="rgb(17 17 17 / 0.08)" />

      {scene === 'classes' && (
        <g>
          {renderBaseHead(46, 48, false, 1)}
          {/* Steering wheel */}
          <circle cx="46" cy="70" r="15" stroke={ink} strokeWidth="4.5" fill="none" />
          <path d="M33 70H59M46 70V84" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
          {/* C1-2-3 badge */}
          <rect x="74" y="24" width="38" height="20" rx="10" fill={ink} />
          <text
            x="93"
            y="37.5"
            textAnchor="middle"
            fill={white}
            fontSize="9.5"
            fontWeight="700"
            fontFamily="sans-serif"
          >
            1·2·3
          </text>
        </g>
      )}

      {scene === 'boards' && (
        <g>
          {renderBaseHead(42, 46, false, 2)}
          {/* Mini 2026 TRB Fare Board card */}
          <rect x="64" y="28" width="46" height="52" rx="10" fill={white} />
          <rect x="70" y="36" width="16" height="5" rx="2.5" fill={easytrip} />
          <rect x="89" y="36" width="15" height="5" rx="2.5" fill={autosweep} />
          <rect x="70" y="48" width="34" height="4" rx="2" fill="#E2E2E2" />
          <rect x="70" y="57" width="26" height="4" rx="2" fill="#E2E2E2" />
          <rect x="70" y="66" width="30" height="4" rx="2" fill={ink} opacity="0.75" />
        </g>
      )}

      {scene === 'gatetap' && (
        <g>
          {renderBaseHead(42, 48, false, 2)}
          {/* Concentric pulse + bold map pin */}
          <ellipse cx="90" cy="79" rx="18" ry="5" fill={easytrip} opacity="0.22" />
          <ellipse cx="90" cy="79" rx="10" ry="3" fill={autosweep} opacity="0.35" />
          <path
            d="M90 25C80.6 25 73 32.6 73 42C73 54.5 90 74 90 74C90 74 107 54.5 107 42C107 32.6 99.4 25 90 25Z"
            fill={ink}
          />
          <circle cx="90" cy="42" r="6.5" fill={white} />
        </g>
      )}

      {scene === 'saved' && (
        <g>
          {renderBaseHead(44, 48, false, 1)}
          {/* Golden Amber Bookmark Star */}
          <path
            d="M89 24L93.8 34.4L105.2 35.8L96.8 43.7L99 55L89 49.4L79 55L81.2 43.7L72.8 35.8L84.2 34.4L89 24Z"
            fill={amber}
          />
          <circle cx="105" cy="24" r="3" fill={easytrip} opacity="0.85" />
        </g>
      )}

      {scene === 'rfid' && (
        <g>
          {/* Layered Easytrip & Autosweep broadcast arcs */}
          <path
            d="M34 15C44 8 58 8 68 15"
            stroke={easytrip}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M26 8C41 -1 61 -1 76 8"
            stroke={autosweep}
            strokeWidth="3"
            strokeLinecap="round"
          />
          {renderBaseHead(51, 52, false, 0)}
          {/* Chirp accent lines */}
          <rect x="85" y="42" width="12" height="3.5" rx="1.75" fill={easytrip} />
          <rect x="87" y="50" width="14" height="3.5" rx="1.75" fill={autosweep} />
        </g>
      )}

      {scene === 'offline' && (
        <g>
          {renderBaseHead(44, 48, true, 0)}
          {/* Offline Shield + Emerald Check */}
          <path
            d="M89 28L104 34V46C104 56 97.5 64.5 89 68C80.5 64.5 74 56 74 46V34L89 28Z"
            fill={ink}
          />
          <path
            d="M83 47.5L87 51.5L95.5 43"
            stroke={easytrip}
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}
    </svg>
  );
}
