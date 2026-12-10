import Svg, { G, Line, Polygon, Text as SvgText } from 'react-native-svg';

import { Fonts, Palette } from '@/constants/theme';
import { PILLARS, Pillar } from '@/domain/types';

/** Radar des six piliers (niveaux 0-100). */
export function PillarRadar({ levels, labels, size = 300 }: { levels: Record<Pillar, number>; labels: Record<Pillar, string>; size?: number }) {
  const c = 150;
  const R = 92;
  const point = (i: number, value: number) => {
    const angle = (Math.PI * 2 * i) / PILLARS.length - Math.PI / 2;
    return [c + Math.cos(angle) * R * value, c + Math.sin(angle) * R * value] as const;
  };
  const ring = (v: number) => PILLARS.map((_, i) => point(i, v).join(',')).join(' ');
  const shape = PILLARS.map((p, i) => point(i, Math.max(0.04, levels[p] / 100)).join(',')).join(' ');
  return (
    <Svg width="100%" height={size} viewBox="0 0 300 300" accessibilityLabel="Radar des piliers">
      <G>
        {[0.25, 0.5, 0.75, 1].map((v) => (
          <Polygon key={v} points={ring(v)} fill="none" stroke={Palette.linen} strokeWidth={1} />
        ))}
        {PILLARS.map((p, i) => {
          const [x, y] = point(i, 1);
          return <Line key={p} x1={c} y1={c} x2={x} y2={y} stroke={Palette.linen} strokeWidth={1} />;
        })}
        <Polygon points={shape} fill="rgba(110,30,43,0.16)" stroke={Palette.oxblood} strokeWidth={2} />
        {PILLARS.map((p, i) => {
          const [x, y] = point(i, 1.24);
          return (
            <SvgText key={p} x={x} y={y + 4} fontSize={11.5} fontFamily={Fonts.bodyMedium} fill={Palette.ink} textAnchor="middle">
              {`${labels[p]} ${levels[p]}`}
            </SvgText>
          );
        })}
      </G>
    </Svg>
  );
}
