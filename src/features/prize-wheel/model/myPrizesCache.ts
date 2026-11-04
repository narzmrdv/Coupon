import AsyncStorage from '@react-native-async-storage/async-storage';
import type { MyPrize, SpinResult } from '../api/wheelApi';

/**
 * Local copy of the player's wins, so "Мои призы" still shows the promo code
 * if the server list can't be fetched (offline, or before /wheel/prizes is
 * deployed). The server list wins whenever it loads.
 */
const KEY = 'wheel:myPrizes:v1';
const MAX = 100;

export async function readCachedPrizes(): Promise<MyPrize[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    const list = raw ? (JSON.parse(raw) as MyPrize[]) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export async function cachePrize(r: SpinResult): Promise<void> {
  if (r.kind === 'empty') return;
  try {
    const list = await readCachedPrizes();
    if (list.some((p) => p.spinId === r.spinId)) return;
    const item: MyPrize = {
      spinId: r.spinId,
      sectorId: r.sectorId,
      kind: r.kind,
      amount: r.amount,
      code: r.code,
      at: new Date().toISOString(),
    };
    await AsyncStorage.setItem(KEY, JSON.stringify([item, ...list].slice(0, MAX)));
  } catch {
    // cache only — the server keeps the real record
  }
}

/** A new win the player hasn't looked at yet → red dot on the gift button. */
const UNSEEN_KEY = 'wheel:prizesUnseen:v1';

export async function readUnseen(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(UNSEEN_KEY)) === '1';
  } catch {
    return false;
  }
}

export async function writeUnseen(on: boolean): Promise<void> {
  try {
    if (on) await AsyncStorage.setItem(UNSEEN_KEY, '1');
    else await AsyncStorage.removeItem(UNSEEN_KEY);
  } catch {
    // the dot is a hint only
  }
}
