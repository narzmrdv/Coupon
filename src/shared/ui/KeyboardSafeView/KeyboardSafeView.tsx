import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  View,
  type LayoutChangeEvent,
  type ViewProps,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = ViewProps & {
  /** Called once the keyboard is up and the padding is applied. */
  onKeyboardShow?: () => void;
};

/**
 * Keeps its bottom content above the keyboard.
 *
 * iOS: the stock KeyboardAvoidingView with `padding`, which works there.
 *
 * Android: the stock component is not used (David, 16.11: the chat input
 * slid under the tab bar on a real phone). Its `height` mode freezes the
 * height it saw on the first layout and mixes a parent-relative frame with
 * screen coordinates; with Expo 54's edge-to-edge window that left the view
 * taller than the space it has, by about the status bar. Here the view never
 * changes its own frame: it measures where its bottom edge is on screen and
 * where the keyboard starts, and pads by the overlap only.
 */
export function KeyboardSafeView({ style, children, onKeyboardShow, onLayout, ...rest }: Props) {
  if (Platform.OS === 'ios') {
    return (
      <KeyboardAvoidingView behavior="padding" style={style} onLayout={onLayout} {...rest}>
        {children}
      </KeyboardAvoidingView>
    );
  }
  return (
    <AndroidKeyboardView style={style} onKeyboardShow={onKeyboardShow} onLayout={onLayout} {...rest}>
      {children}
    </AndroidKeyboardView>
  );
}

const KEYBOARD_PAD_BUFFER = 20;

function AndroidKeyboardView({ style, children, onKeyboardShow, onLayout, ...rest }: Props) {
  const insets = useSafeAreaInsets();
  const ref = useRef<View>(null);
  const keyboardTop = useRef<number | null>(null);
  const onShow = useRef(onKeyboardShow);
  onShow.current = onKeyboardShow;
  const navInset = useRef(insets.bottom);
  navInset.current = insets.bottom;
  const [pad, setPad] = useState(0);

  const update = useCallback((after?: () => void) => {
    const top = keyboardTop.current;
    if (top == null) {
      setPad(0);
      return;
    }
    ref.current?.measureInWindow((_x, y, _w, h) => {
      // the padding sits inside the view, so its frame and this measure stay
      // the same whatever padding is applied: no feedback loop.
      // +KEYBOARD_PAD_BUFFER: some devices report screenY a few px below the
      // keyboard's actual visible top (its own suggestion strip/handle), which
      // still grazed the input bar even with an earlier, smaller buffer
      // (+8) — this costs a visible but small gap on devices where the
      // measurement was exact.
      setPad(Math.max(0, Math.round(y + h - top) + KEYBOARD_PAD_BUFFER));
      after?.();
    });
  }, []);

  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', (e) => {
      const screenH = Dimensions.get('screen').height;
      const { screenY, height } = e.endCoordinates;
      // screenY is the keyboard's top edge on screen; if a device reports the
      // screen bottom instead, derive it from the keyboard height (which
      // Android gives without the nav bar)
      keyboardTop.current =
        screenY > 0 && screenY < screenH - 1 ? screenY : screenH - height - navInset.current;
      update(() => onShow.current?.());
    });
    const hide = Keyboard.addListener('keyboardDidHide', () => {
      keyboardTop.current = null;
      setPad(0);
    });
    return () => {
      show.remove();
      hide.remove();
    };
  }, [update]);

  const handleLayout = useCallback(
    (e: LayoutChangeEvent) => {
      onLayout?.(e);
      // the tab bar or the window may move while the keyboard is up
      if (keyboardTop.current != null) update();
    },
    [onLayout, update]
  );

  return (
    <View
      ref={ref}
      collapsable={false}
      style={[style, { paddingBottom: pad }]}
      onLayout={handleLayout}
      {...rest}>
      {children}
    </View>
  );
}
