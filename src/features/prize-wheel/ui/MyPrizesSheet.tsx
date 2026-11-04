import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Clipboard from 'expo-clipboard';
import { Check, Copy, MessageCircle, X } from 'lucide-react-native';
import { GAME_FONT, GAME_FONT_BOLD } from '@/shared/ui/fonts';
import { SECTORS, type Lang } from '../model/sectors';
import { WHEEL_COPY } from '../model/copy';
import { readCachedPrizes } from '../model/myPrizesCache';
import type { MyPrize, WheelApi } from '../api/wheelApi';
import { PrizeTile } from './PrizeTile';

const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

type Props = {
  visible: boolean;
  api: WheelApi;
  lang: Lang;
  onClose: () => void;
  onWriteChat: (draft: string) => void;
};

/**
 * "Мои призы": every win of this player, newest first. Promo codes stay here
 * after the result card is closed, with copy and "Написать в чат". The list
 * comes from the server; if it can't be loaded, the copy kept on the phone
 * (model/myPrizesCache) is shown instead.
 */
export function MyPrizesSheet({ visible, api, lang, onClose, onWriteChat }: Props) {
  const t = WHEEL_COPY[lang];
  const insets = useSafeAreaInsets();
  const [list, setList] = useState<MyPrize[] | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;
    let alive = true;
    setList(null);
    setCopied(null);
    api
      .getMyPrizes()
      .catch(() => readCachedPrizes())
      .then((l) => alive && setList(l.filter((p) => p.kind !== 'empty')));
    anim.setValue(0);
    Animated.timing(anim, {
      toValue: 1,
      duration: 280,
      easing: EASE_OUT,
      useNativeDriver: true,
    }).start();
    return () => {
      alive = false;
    };
  }, [visible, api, anim]);

  const locale = lang === 'en' ? 'en-GB' : lang === 'uk' ? 'uk-UA' : 'ru-RU';
  const date = (iso: string) => {
    const d = new Date(iso);
    return Number.isNaN(d.getTime())
      ? ''
      : d.toLocaleDateString(locale, { day: 'numeric', month: 'long' });
  };

  const copy = async (code: string) => {
    await Clipboard.setStringAsync(code);
    setCopied(code);
  };

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <Animated.View style={[styles.backdrop, { opacity: anim }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel={t.close} />
        <Animated.View
          style={[
            styles.sheet,
            { paddingBottom: 18 + insets.bottom },
            {
              transform: [
                { translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) },
              ],
            },
          ]}>
          <View style={styles.head}>
            <Text style={styles.title}>{t.myPrizes}</Text>
            <Pressable
              onPress={onClose}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel={t.close}
              style={styles.close}>
              <X size={20} color="#FFFFFF" strokeWidth={2.8} />
            </Pressable>
          </View>

          {list === null ? (
            <ActivityIndicator color="#FFD84A" style={styles.loading} />
          ) : list.length === 0 ? (
            <Text style={styles.empty}>{t.myPrizesEmpty}</Text>
          ) : (
            <ScrollView style={styles.scroll} contentContainerStyle={styles.items}>
              {list.map((p) => {
                const sector = SECTORS.find((x) => x.id === p.sectorId);
                if (!sector) return null;
                const name =
                  sector.kind === 'twa' ? `${p.amount ?? sector.amount} TWA` : sector.title[lang];
                const promo = p.kind === 'promo' && !!p.code;
                const draft = t.chatDraft.replace('{prize}', name).replace('{code}', p.code ?? '');
                return (
                  <View key={p.spinId} style={styles.item}>
                    <View style={styles.row}>
                      <View style={styles.thumbFrame}>
                        <PrizeTile id={sector.id} size={52} radius={13} />
                      </View>
                      <View style={styles.info}>
                        <Text style={styles.name} numberOfLines={2}>
                          {name}
                        </Text>
                        <Text style={styles.meta}>
                          {[date(p.at), promo ? (p.redeemed ? t.codeUsed : null) : t.credited]
                            .filter(Boolean)
                            .join(' · ')}
                        </Text>
                      </View>
                    </View>
                    {promo && !p.redeemed && (
                      <View style={styles.promo}>
                        <Pressable
                          onPress={() => void copy(p.code!)}
                          style={styles.code}
                          accessibilityRole="button"
                          accessibilityLabel={`${t.copy} ${p.code}`}>
                          <Text style={styles.codeText} selectable>
                            {p.code}
                          </Text>
                          {copied === p.code ? (
                            <Check size={18} color="#4ADE80" strokeWidth={3} />
                          ) : (
                            <Copy size={18} color="#FFD84A" strokeWidth={2.5} />
                          )}
                        </Pressable>
                        <Pressable
                          onPress={() => {
                            onClose();
                            onWriteChat(draft);
                          }}
                          style={styles.chat}
                          accessibilityRole="button"
                          accessibilityLabel={t.writeChat}>
                          <MessageCircle size={18} color="#2B1300" strokeWidth={2.8} />
                        </Pressable>
                      </View>
                    )}
                  </View>
                );
              })}
            </ScrollView>
          )}
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(3, 12, 34, 0.72)', justifyContent: 'flex-end' },
  sheet: {
    maxHeight: '78%',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: '#0B2A66',
    borderWidth: 2,
    borderBottomWidth: 0,
    borderColor: '#F7C531',
    paddingTop: 18,
    paddingHorizontal: 18,
  },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: {
    fontFamily: GAME_FONT,
    fontSize: 24,
    color: '#FFD84A',
    textShadowColor: '#7A3300',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 0,
  },
  close: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  loading: { marginVertical: 40 },
  empty: {
    marginVertical: 36,
    fontFamily: GAME_FONT_BOLD,
    fontSize: 15,
    lineHeight: 21,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
  },
  scroll: { marginTop: 14 },
  items: { gap: 10, paddingBottom: 6 },
  item: {
    borderRadius: 18,
    padding: 10,
    backgroundColor: 'rgba(6, 26, 64, 0.7)',
    borderWidth: 1,
    borderColor: 'rgba(255, 213, 74, 0.35)',
    gap: 10,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  thumbFrame: { padding: 2, borderRadius: 15, backgroundColor: '#F7C531' },
  info: { flex: 1, gap: 3 },
  name: { fontFamily: GAME_FONT, fontSize: 16, color: '#FFFFFF' },
  meta: { fontFamily: GAME_FONT_BOLD, fontSize: 12, color: 'rgba(255,255,255,0.62)' },
  promo: { flexDirection: 'row', gap: 8 },
  code: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 44,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 213, 74, 0.6)',
    borderStyle: 'dashed',
  },
  codeText: {
    fontFamily: GAME_FONT,
    fontSize: 16,
    letterSpacing: 1,
    color: '#FFD84A',
    fontVariant: ['tabular-nums'],
  },
  chat: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFCB2E',
  },
});
