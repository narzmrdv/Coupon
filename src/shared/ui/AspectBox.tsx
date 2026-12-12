import React, { useState } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

/**
 * CSS-style `aspectRatio` on a plain View can resolve to a 0-height box
 * inside a ScrollView (only its absolutely-positioned text children, which
 * read percentages of that 0px as 0, end up visible). Measuring the real
 * width via onLayout and sizing children in hard pixels — the same approach
 * ArtCards.tsx uses for every home-screen art card — sidesteps that.
 */
export function AspectBox({
  ar,
  style,
  children,
}: {
  ar: number;
  style?: StyleProp<ViewStyle>;
  children: (size: { w: number; h: number }) => React.ReactNode;
}) {
  const [w, setW] = useState(0);
  const h = w / ar;
  return (
    <View style={style} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      {w > 0 ? <View style={{ width: w, height: h }}>{children({ w, h })}</View> : null}
    </View>
  );
}
