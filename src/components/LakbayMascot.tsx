import type { CSSProperties } from 'react';

export type MascotPose =
  | 'coasting'
  | 'awake'
  | 'pointing'
  | 'peeking'
  | 'cruising'
  | 'mini';

interface LakbayMascotProps {
  pose: MascotPose;
  size?: number;
  onDark?: boolean;
  className?: string;
  label?: string;
  style?: CSSProperties;
}

/**
 * Un-stroked 2D flat/cel-shaded cutout mascot inspired by Clucky.
 * Designed to float directly on #fafafa, #f2f2f2, or #0a0a0a without any box frame.
 */
export function LakbayMascot({
  pose,
  size = 96,
  onDark = false,
  className = '',
  label,
  style,
}: LakbayMascotProps) {
  const isDecorative = !label;
  const bodyWhite = '#FFFFFF';
  const bodyShade = onDark ? '#D8DCE2' : '#E2E4E8';
  const wingShade = onDark ? '#CDD2DA' : '#D5D8DD';
  const goggleFrame = onDark ? '#CBD0D8' : '#CFCFD2';
  const goggleInner = '#FFFFFF';
  const eyeInk = '#111111';
  const amber = '#E9A92A';
  const amberDeep = '#D48F14';
  const easytrip = '#168052';
  const autosweep = '#1677B8';
  const shadowFill = onDark ? 'rgb(255 255 255 / 0.14)' : 'rgb(17 17 17 / 0.1)';

  if (pose === 'mini') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 80 80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        style={style}
        aria-hidden={isDecorative}
        role={label ? 'img' : undefined}
        aria-label={label}
      >
        {/* Dual-color RFID crest */}
        <path
          d="M34 15C34 10 38 7 42 10C43 11 43 15 41 18H35C34 17 34 16 34 15Z"
          fill={easytrip}
        />
        <path
          d="M41 17C42 12 47 10 50 13C51 15 49 18 46 20H41V17Z"
          fill={autosweep}
        />
        {/* Chubby rounded head */}
        <rect x="14" y="16" width="52" height="50" rx="25" fill={bodyWhite} />
        <path
          d="M16 47C22 57 32 62 44 62C54 62 62 56 65 46C65 58 55 66 40 66C26 66 16 58 16 47Z"
          fill={bodyShade}
        />
        {/* Oversized driving goggles */}
        <circle cx="29" cy="40" r="14" fill={goggleFrame} />
        <circle cx="51" cy="40" r="14" fill={goggleFrame} />
        <rect x="36" y="36" width="8" height="6" rx="3" fill={goggleFrame} />
        <circle cx="29" cy="40" r="10.2" fill={goggleInner} />
        <circle cx="51" cy="40" r="10.2" fill={goggleInner} />
        {/* Alert eyes */}
        <circle cx="31.5" cy="40" r="3.6" fill={eyeInk} />
        <circle cx="48.5" cy="40" r="3.6" fill={eyeInk} />
        <circle cx="30.5" cy="38.5" r="1.3" fill="#FFFFFF" />
        <circle cx="47.5" cy="38.5" r="1.3" fill="#FFFFFF" />
        {/* Beak */}
        <path
          d="M36 48C36 45.5 38 44 40 44C42 44 44 45.5 44 48C44 50.5 42 53 40 53C38 53 36 50.5 36 48Z"
          fill={amber}
        />
      </svg>
    );
  }

  if (pose === 'cruising') {
    return (
      <svg
        width={size}
        height={Math.round(size * 0.85)}
        viewBox="0 0 140 118"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`mascot-cruise ${className}`}
        style={style}
        aria-hidden={isDecorative}
        role={label ? 'img' : undefined}
        aria-label={label}
      >
        {/* Subtle expressway wind streaks */}
        <rect x="6" y="38" width="24" height="4" rx="2" fill={easytrip} opacity="0.7" />
        <rect x="12" y="52" width="18" height="4" rx="2" fill={autosweep} opacity="0.7" />
        <rect x="8" y="66" width="26" height="4" rx="2" fill={onDark ? '#FFFFFF' : '#111111'} opacity="0.18" />

        {/* Swept-back amber feet */}
        <path
          d="M42 78L27 84C24 85 23 89 26 91C29 93 34 91 37 89L48 83Z"
          fill={amberDeep}
        />
        <path
          d="M48 84L33 92C30 94 30 98 33 99C36 100 41 97 44 95L54 88Z"
          fill={amber}
        />

        {/* Dynamic side-profile body */}
        <path
          d="M44 44C46 28 60 18 78 18C98 18 112 32 112 52C112 72 95 86 72 86C54 86 41 75 36 62C31 58 29 52 33 47C36 43 41 44 44 44Z"
          fill={bodyWhite}
        />
        {/* Soft cel-shaded underbelly */}
        <path
          d="M41 64C49 77 62 82 78 81C94 80 106 70 111 56C110 73 95 86 72 86C56 86 45 77 41 64Z"
          fill={bodyShade}
        />
        {/* Swept wing */}
        <path
          d="M54 52C62 47 74 49 78 56C81 62 75 68 65 68C56 68 49 62 50 56C50 54 52 53 54 52Z"
          fill={wingShade}
        />

        {/* Dual-color RFID crest */}
        <path
          d="M78 19C78 11 85 6 90 10C92 12 91 17 87 21H78V19Z"
          fill={easytrip}
        />
        <path
          d="M87 21C90 14 97 12 100 16C102 19 98 24 93 26L87 21Z"
          fill={autosweep}
        />

        {/* Forward driving goggles */}
        <circle cx="94" cy="44" r="18" fill={goggleFrame} />
        <circle cx="94" cy="44" r="13.2" fill={goggleInner} />
        <circle cx="97" cy="44" r="4.6" fill={eyeInk} />
        <circle cx="95.5" cy="42" r="1.6" fill="#FFFFFF" />

        {/* Amber beak pointing forward */}
        <path
          d="M110 47L125 52C127 53 127 56 125 57L110 61C107 61 106 47 110 47Z"
          fill={amber}
        />
      </svg>
    );
  }

  // Shared front/3-quarter chubby body for coasting, awake, pointing, peeking
  const isCoasting = pose === 'coasting';
  const isAwake = pose === 'awake';
  const isPointing = pose === 'pointing';
  const isPeeking = pose === 'peeking';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${isCoasting ? 'mascot-breathe' : ''} ${className}`.trim()}
      style={style}
      aria-hidden={isDecorative}
      role={label ? 'img' : undefined}
      aria-label={label}
    >
      {/* Ground shadow */}
      {!isPeeking && (
        <ellipse cx="60" cy="106" rx={isAwake ? 26 : 30} ry="5.5" fill={shadowFill} />
      )}

      {/* RFID signal waves when awake */}
      {isAwake && (
        <g opacity="0.9">
          <path
            d="M49 11C55 6 65 6 71 11"
            stroke={easytrip}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M43 6C53 -1 67 -1 77 6"
            stroke={autosweep}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Dual-color Philippine RFID crest */}
      <path
        d="M52 24C52 16 57 12 62 16C64 18 63 23 60 27H52V24Z"
        fill={easytrip}
      />
      <path
        d="M60 26C62 19 69 17 72 21C74 24 70 29 66 30H60V26Z"
        fill={autosweep}
      />

      {/* Feet */}
      {isCoasting ? (
        <g>
          <ellipse cx="47" cy="99" rx="7.5" ry="5" fill={amber} />
          <ellipse cx="73" cy="99" rx="7.5" ry="5" fill={amber} />
        </g>
      ) : (
        <g>
          <path
            d="M44 95V102M44 102H38M44 102H49"
            stroke={amber}
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M76 95V102M76 102H71M76 102H82"
            stroke={amber}
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}

      {/* Chubby rounded body */}
      <rect
        x="24"
        y="25"
        width="72"
        height={isCoasting ? 72 : 74}
        rx="34"
        fill={bodyWhite}
      />
      {/* Warm-grey cel-shaded lower curve */}
      <path
        d="M25 69C31 85 45 93 60 93C75 93 89 85 95 69C94 87 79 99 60 99C41 99 26 87 25 69Z"
        fill={bodyShade}
      />

      {/* Wings */}
      {isAwake ? (
        <g>
          <path
            d="M25 56C14 52 11 63 17 70C21 74 26 73 28 69Z"
            fill={wingShade}
          />
          <path
            d="M95 56C106 52 109 63 103 70C99 74 94 73 92 69Z"
            fill={wingShade}
          />
        </g>
      ) : isPointing ? (
        <g>
          <path
            d="M25 63C19 67 20 77 26 80C29 81 32 76 30 70Z"
            fill={wingShade}
          />
          <path
            d="M93 57L110 49C113 48 115 51 113 54L96 68Z"
            fill={wingShade}
          />
          {/* Tiny RFID pass tag */}
          <rect x="103" y="42" width="12" height="8" rx="2.5" fill={autosweep} />
          <rect x="105" y="44" width="4" height="4" rx="1" fill="#FFFFFF" opacity="0.85" />
        </g>
      ) : (
        <g>
          <path
            d="M25 62C19 66 20 78 27 81C30 82 32 77 30 70Z"
            fill={wingShade}
          />
          <path
            d="M95 62C101 66 100 78 93 81C90 82 88 77 90 70Z"
            fill={wingShade}
          />
        </g>
      )}

      {/* Iconic oversized round driving goggles */}
      <circle cx="44" cy="54" r="19" fill={goggleFrame} />
      <circle cx="76" cy="54" r="19" fill={goggleFrame} />
      <rect x="54" y="49" width="12" height="7" rx="3.5" fill={goggleFrame} />
      <circle cx="44" cy="54" r="14.2" fill={goggleInner} />
      <circle cx="76" cy="54" r="14.2" fill={goggleInner} />

      {/* Eyes */}
      {isCoasting ? (
        <g>
          <path
            d="M38 55C39.5 58 43 59.5 46.5 58.5C48 58 49.5 56.5 50 55"
            stroke={eyeInk}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M70 55C71.5 58 75 59.5 78.5 58.5C80 58 81.5 56.5 82 55"
            stroke={eyeInk}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </g>
      ) : (
        <g>
          <circle cx={isPeeking ? 42 : 47} cy="54" r="4.6" fill={eyeInk} />
          <circle cx={isPeeking ? 74 : 73} cy="54" r="4.6" fill={eyeInk} />
          <circle cx={isPeeking ? 40.5 : 45.5} cy="52.2" r="1.6" fill="#FFFFFF" />
          <circle cx={isPeeking ? 72.5 : 71.5} cy="52.2" r="1.6" fill="#FFFFFF" />
        </g>
      )}

      {/* Warm amber beak */}
      <path
        d="M54 64C54 60.5 56.8 58.5 60 58.5C63.2 58.5 66 60.5 66 64C66 67.5 63.2 71 60 71C56.8 71 54 67.5 54 64Z"
        fill={amber}
      />
      <ellipse cx="60" cy="67.5" rx="4.2" ry="2.2" fill={amberDeep} opacity="0.45" />
    </svg>
  );
}
