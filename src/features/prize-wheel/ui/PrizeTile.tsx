import React from 'react';
import { Image } from 'react-native';
import Svg, { Defs, G, LinearGradient, Line, Rect, Stop } from 'react-native-svg';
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
 * "Empty slot" tile, drawn as vectors: a raster crop of the wheel blurred when
 * enlarged and its highlight read as a second, off-centre cross. Both strokes
 * share one centre, so the cross sits exactly in the middle at any size.
 */
function EmptyTile({ size, radius }: { size: number; radius: number }) {
  const c = 66;
  const a = 34; // half-length of each arm along the diagonal
  const arms = (props: object) => (
    <G {...props}>
      <Line x1={c - a} y1={c - a} x2={c + a} y2={c + a} strokeLinecap="round" />
      <Line x1={c - a} y1={c + a} x2={c + a} y2={c - a} strokeLinecap="round" />
    </G>
  );
  return (
    <Svg width={size} height={size} viewBox="0 0 132 132" style={{ borderRadius: radius }}>
      <Defs>
        <LinearGradient id="etBg" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FFFDF8" />
          <Stop offset="1" stopColor="#EFE8DC" />
        </LinearGradient>
        <LinearGradient id="etRed" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FF5A64" />
          <Stop offset="1" stopColor="#D3192B" />
        </LinearGradient>
      </Defs>
      <Rect x={0} y={0} width={132} height={132} rx={21} fill="url(#etBg)" />
      {arms({ stroke: '#5A0A12', strokeOpacity: 0.18, strokeWidth: 28, translateY: 4 })}
      {arms({ stroke: '#8E0E1B', strokeWidth: 27 })}
      {arms({ stroke: 'url(#etRed)', strokeWidth: 21 })}
    </Svg>
  );
}
