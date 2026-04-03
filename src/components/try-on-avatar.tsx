import type { TryOnAvatar as TryOnAvatarModel } from "@/types/store";

function transparentize(hex: string, opacity: string) {
  const normalized = hex.replace("#", "");

  if (normalized.length !== 6) {
    return hex;
  }

  return `#${normalized}${opacity}`;
}

export function TryOnAvatar({
  accent,
  avatar,
  productLabel,
}: {
  accent: string;
  avatar: TryOnAvatarModel;
  productLabel: string;
}) {
  const shoulderWidth = 86 * avatar.shoulderScale;
  const waistWidth = 60 * avatar.waistScale;
  const torsoTop = 100;
  const torsoBottom = 212;
  const hipsWidth = Math.max(waistWidth + 18, 72);
  const legLength = 122 * avatar.legScale;
  const headY = 52;
  const centerX = 160;
  const leftShoulder = centerX - shoulderWidth / 2;
  const rightShoulder = centerX + shoulderWidth / 2;
  const leftWaist = centerX - waistWidth / 2;
  const rightWaist = centerX + waistWidth / 2;
  const leftHip = centerX - hipsWidth / 2;
  const rightHip = centerX + hipsWidth / 2;
  const hemY = torsoBottom + legLength;
  const bodyFill = "#40373b";
  const accentSoft = transparentize(accent, "55");
  const accentMuted = transparentize(accent, "99");

  return (
    <svg
      aria-label={`${productLabel} try-on avatar`}
      className="mx-auto h-auto w-full max-w-[26rem]"
      viewBox="0 0 320 460"
    >
      <defs>
        <linearGradient id="avatar-stage" x1="0%" x2="100%" y1="0%" y2="100%">
          <stop offset="0%" stopColor="#171717" />
          <stop offset="100%" stopColor="#101010" />
        </linearGradient>
      </defs>

      <rect fill="url(#avatar-stage)" height="460" rx="22" width="320" />
      <circle cx="160" cy="410" fill="rgba(0,0,0,0.35)" rx="78" ry="16" />

      <g transform={`translate(0 ${((1 - avatar.heightScale) * 42).toFixed(1)})`}>
        <circle cx={160} cy={headY} fill="#77696d" r={28} />
        {avatar.garmentZone === "headwear" ? (
          <rect fill={accent} height="10" rx="5" width="50" x="135" y="40" />
        ) : null}
        <rect fill="#6d5f63" height="16" rx="8" width="20" x="150" y="76" />

        <path
          d={`M ${leftShoulder} ${torsoTop} C ${leftShoulder - 10} ${torsoTop + 40}, ${leftHip - 5} ${torsoBottom - 18}, ${leftHip} ${torsoBottom}
             L ${rightHip} ${torsoBottom}
             C ${rightHip + 5} ${torsoBottom - 18}, ${rightShoulder + 10} ${torsoTop + 40}, ${rightShoulder} ${torsoTop}
             Z`}
          fill={bodyFill}
        />

        <path
          d={`M ${leftHip} ${torsoBottom} L ${centerX - 18} ${hemY} L ${centerX - 2} ${hemY} L ${centerX - 14} ${torsoBottom} Z`}
          fill={bodyFill}
        />
        <path
          d={`M ${rightHip} ${torsoBottom} L ${centerX + 18} ${hemY} L ${centerX + 2} ${hemY} L ${centerX + 14} ${torsoBottom} Z`}
          fill={bodyFill}
        />

        <path d={`M ${leftShoulder} 108 L ${leftShoulder - 26} 220 L ${leftShoulder - 12} 224 L ${leftWaist - 8} 150 Z`} fill={bodyFill} />
        <path d={`M ${rightShoulder} 108 L ${rightShoulder + 26} 220 L ${rightShoulder + 12} 224 L ${rightWaist + 8} 150 Z`} fill={bodyFill} />

        {avatar.garmentZone === "top" || avatar.garmentZone === "bra" || avatar.garmentZone === "set" ? (
          <path
            d={`M ${leftShoulder + 8} ${torsoTop + 8}
               L ${rightShoulder - 8} ${torsoTop + 8}
               C ${rightWaist - 2} 146, ${rightWaist - 6} 160, ${rightWaist - 4} ${
              avatar.garmentZone === "bra" ? 150 : 186
            }
               L ${leftWaist + 4} ${avatar.garmentZone === "bra" ? 150 : 186}
               C ${leftWaist + 6} 160, ${leftWaist + 2} 146, ${leftShoulder + 8} ${torsoTop + 8}
               Z`}
            fill={avatar.garmentZone === "bra" ? accent : accentSoft}
            stroke={accent}
            strokeWidth="2"
          />
        ) : null}

        {avatar.garmentZone === "leggings" || avatar.garmentZone === "set" ? (
          <>
            <path
              d={`M ${leftHip - 4} ${torsoBottom - 2} L ${centerX - 18} ${hemY - 16} L ${centerX - 4} ${
                hemY - 16
              } L ${centerX - 10} ${torsoBottom - 8} Z`}
              fill={accentMuted}
              stroke={accent}
              strokeWidth="2"
            />
            <path
              d={`M ${rightHip + 4} ${torsoBottom - 2} L ${centerX + 18} ${hemY - 16} L ${centerX + 4} ${
                hemY - 16
              } L ${centerX + 10} ${torsoBottom - 8} Z`}
              fill={accentMuted}
              stroke={accent}
              strokeWidth="2"
            />
          </>
        ) : null}

        {avatar.garmentZone === "shorts" ? (
          <path
            d={`M ${leftHip - 4} ${torsoBottom - 2} L ${rightHip + 4} ${torsoBottom - 2} L ${rightHip - 10} ${
              torsoBottom + 34
            } L ${centerX} ${torsoBottom + 26} L ${leftHip + 10} ${torsoBottom + 34} Z`}
            fill={accentSoft}
            stroke={accent}
            strokeWidth="2"
          />
        ) : null}

        {avatar.garmentZone === "footwear" || avatar.garmentZone === "socks" ? (
          <>
            <ellipse cx={centerX - 28} cy={hemY + 6} fill={accent} rx="22" ry="9" />
            <ellipse cx={centerX + 28} cy={hemY + 6} fill={accent} rx="22" ry="9" />
          </>
        ) : null}

        {avatar.garmentZone === "socks" ? (
          <>
            <rect fill={accent} height="22" rx="6" width="18" x={centerX - 32} y={hemY - 28} />
            <rect fill={accent} height="22" rx="6" width="18" x={centerX + 14} y={hemY - 28} />
          </>
        ) : null}

        {avatar.garmentZone === "handheld" ? (
          <g transform="translate(224 170)">
            <rect fill={accentSoft} height="84" rx="16" stroke={accent} strokeWidth="2" width="34" x="0" y="12" />
            <path d="M 10 12 Q 17 0 24 12" fill="none" stroke={accent} strokeWidth="3" />
          </g>
        ) : null}
      </g>
    </svg>
  );
}
