import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg';

import { Fonts, Palette } from '@/constants/theme';

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI'];

/**
 * L'insigne de rang : un écusson encre frappé du chiffre romain du rang,
 * entouré d'un anneau de laiton qui se remplit vers le rang suivant.
 */
export function RankCrest({ level, ratio, size = 168, light = false }: { level: number; ratio: number; size?: number; light?: boolean }) {
  const stroke = 6;
  const r = 80 - stroke;
  const circumference = 2 * Math.PI * r;
  const filled = Math.max(0.001, Math.min(1, ratio)) * circumference;
  const track = light ? 'rgba(233,220,198,0.25)' : Palette.linen;
  return (
    <Svg width={size} height={size} viewBox="0 0 160 160" accessibilityLabel={`Rang ${level}`}>
      <Circle cx={80} cy={80} r={r} stroke={track} strokeWidth={stroke} fill="none" />
      <Circle
        cx={80}
        cy={80}
        r={r}
        stroke={Palette.brass}
        strokeWidth={stroke}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={`${filled} ${circumference}`}
        transform="rotate(-90 80 80)"
      />
      <Path
        d="M80 34 L114 46 C114 80 104 104 80 122 C56 104 46 80 46 46 Z"
        fill={Palette.ink}
        stroke={Palette.brass}
        strokeWidth={2}
      />
      <Path d="M80 41 L108 51 C108 80 99 100 80 115 C61 100 52 80 52 51 Z" fill="none" stroke="rgba(184,146,90,0.45)" strokeWidth={1} />
      <SvgText x={80} y={92} fontSize={34} fontFamily={Fonts.display} fill={Palette.brassLight} textAnchor="middle">
        {ROMAN[level - 1] ?? level}
      </SvgText>
    </Svg>
  );
}
