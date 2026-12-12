import React from 'react';
import { Image } from 'react-native';
import Svg, { Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import type { SectorId } from '../model/sectors';

/** Prize art cut from the wheel itself (scripts/wheel-art/build.py). */
export const TILES: Record<SectorId, number> = {
  hotel7: require('../../../../assets/wheel/prize_hotel7.jpg'),
  twa1: require('../../../../assets/wheel/prize_twa1.jpg'),
  twa001: require('../../../../assets/wheel/prize_twa001.jpg'),
  twa5: require('../../../../assets/wheel/prize_twa5.jpg'),
  tour3: require('../../../../assets/wheel/prize_tour3.jpg'),
  excursion: require('../../../../assets/wheel/prize_excursion.jpg'),
  gift: require('../../../../assets/wheel/prize_gift.jpg'),
  free_spin: require('../../../../assets/wheel/prize_free_spin.jpg'),
  empty: require('../../../../assets/wheel/prize_empty.jpg'),
};

/** Prize picture: the tile cut from the wheel, or the vector cross for "empty". */
export function PrizeTile({ id, size, radius }: { id: SectorId; size: number; radius: number }) {
  if (id === 'empty') return <EmptyTile size={size} radius={radius} />;
  return <Image source={TILES[id]} style={{ width: size, height: size, borderRadius: radius }} />;
}

/**
 * "Крути ещё" tile (the empty wedge since 09.11), drawn as vectors so it stays
 * sharp at any size: a round "again" arrow, the same mark as on the wheel.
 */
function EmptyTile({ size, radius }: { size: number; radius: number }) {
  const c = 66;
  const r = 32;
  const at = (deg: number) => {
    const t = (deg * Math.PI) / 180;
    return [c + r * Math.cos(t), c + r * Math.sin(t)];
  };
  // arc clockwise from -60° to 230°, arrow head at the 230° end
  const [sx, sy] = at(-60);
  const [ex, ey] = at(230);
  const arc = `M ${sx} ${sy} A ${r} ${r} 0 1 1 ${ex} ${ey}`;
  const t = (230 * Math.PI) / 180;
  const tang = [-Math.sin(t), Math.cos(t)];
  const norm = [Math.cos(t), Math.sin(t)];
  const L = 17;
  const head =
    `M ${ex + norm[0] * L} ${ey + norm[1] * L} ` +
    `L ${ex + tang[0] * L * 1.05} ${ey + tang[1] * L * 1.05} ` +
    `L ${ex - norm[0] * L} ${ey - norm[1] * L} Z`;
  const mark = (stroke: string, width: number, dy = 0, opacity = 1) => (
    <G translateY={dy} opacity={opacity}>
      <Path d={arc} stroke={stroke} strokeWidth={width} strokeLinecap="round" fill="none" />
      <Path
        d={head}
        fill={stroke}
        stroke={stroke}
        strokeWidth={width - 14}
        strokeLinejoin="round"
      />
    </G>
  );
  return (
    <Svg width={size} height={size} viewBox="0 0 132 132" style={{ borderRadius: radius }}>
      <Defs>
        <LinearGradient id="etBg" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FFFDF8" />
          <Stop offset="1" stopColor="#EFE8DC" />
        </LinearGradient>
      </Defs>
      <Rect x={0} y={0} width={132} height={132} rx={21} fill="url(#etBg)" />
      {mark('#0B3E8C', 20, 4, 0.18)}
      {mark('#0B4FB3', 19)}
      {mark('#1E8BFF', 14)}
    </Svg>
  );
}
