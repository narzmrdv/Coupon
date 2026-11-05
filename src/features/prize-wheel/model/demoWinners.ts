import type { Winner } from '../api/wheelApi';

/**
 * PREVIEW ONLY. Alexander's list (04.11) for showing the "Сейчас выигрывают"
 * concept in a test APK. Off unless the build sets
 * EXPO_PUBLIC_WHEEL_DEMO_WINNERS=1 — store builds must not set it: the real
 * feed is /wheel/winners (real spins only). "Пустой слот" rows are left out —
 * they are not wins.
 */
export const DEMO_WINNERS_ON = process.env.EXPO_PUBLIC_WHEEL_DEMO_WINNERS === '1';

export const DEMO_WINNERS: Winner[] = [
  { id: 'demo-1', name: 'Robert K.', sectorId: 'twa001', amount: 0.01, at: '' },
  { id: 'demo-2', name: 'Dmytro V.', sectorId: 'free_spin', at: '' },
  { id: 'demo-3', name: 'Lucas T.', sectorId: 'twa001', amount: 0.01, at: '' },
  { id: 'demo-4', name: 'Maksym R.', sectorId: 'twa1', amount: 1, at: '' },
  { id: 'demo-5', name: 'Julia P.', sectorId: 'twa001', amount: 0.01, at: '' },
  { id: 'demo-6', name: 'Kevin D.', sectorId: 'gift', at: '' },
  { id: 'demo-7', name: 'Natalia B.', sectorId: 'twa001', amount: 0.01, at: '' },
  { id: 'demo-8', name: 'Irina C.', sectorId: 'free_spin', at: '' },
  { id: 'demo-9', name: 'Denis K.', sectorId: 'twa001', amount: 0.01, at: '' },
  { id: 'demo-10', name: 'Roman M.', sectorId: 'excursion', at: '' },
  { id: 'demo-11', name: 'Stefan P.', sectorId: 'twa001', amount: 0.01, at: '' },
  { id: 'demo-12', name: 'Daniel R.', sectorId: 'twa001', amount: 0.01, at: '' },
  { id: 'demo-13', name: 'Marta G.', sectorId: 'twa1', amount: 1, at: '' },
  { id: 'demo-14', name: 'Thomas B.', sectorId: 'twa001', amount: 0.01, at: '' },
  { id: 'demo-15', name: 'Kira V.', sectorId: 'gift', at: '' },
  { id: 'demo-16', name: 'Leon M.', sectorId: 'free_spin', at: '' },
  { id: 'demo-17', name: 'Eva K.', sectorId: 'twa001', amount: 0.01, at: '' },
  { id: 'demo-18', name: 'Chris A.', sectorId: 'twa5', amount: 5, at: '' },
  { id: 'demo-19', name: 'Yana D.', sectorId: 'twa001', amount: 0.01, at: '' },
  { id: 'demo-20', name: 'Sasha T.', sectorId: 'twa001', amount: 0.01, at: '' },
  { id: 'demo-21', name: 'Nicole F.', sectorId: 'free_spin', at: '' },
  { id: 'demo-22', name: 'Adam C.', sectorId: 'twa001', amount: 0.01, at: '' },
  { id: 'demo-23', name: 'Valeria J.', sectorId: 'tour3', at: '' },
  { id: 'demo-24', name: 'Elisa W.', sectorId: 'twa001', amount: 0.01, at: '' },
  { id: 'demo-25', name: 'Gleb M.', sectorId: 'gift', at: '' },
  { id: 'demo-26', name: 'Sergio L.', sectorId: 'twa001', amount: 0.01, at: '' },
  { id: 'demo-27', name: 'Anya R.', sectorId: 'free_spin', at: '' },
  { id: 'demo-28', name: 'Mia S.', sectorId: 'twa001', amount: 0.01, at: '' },
  { id: 'demo-29', name: 'Arsen B.', sectorId: 'twa1', amount: 1, at: '' },
  { id: 'demo-30', name: 'Tanya M.', sectorId: 'twa001', amount: 0.01, at: '' },
  { id: 'demo-31', name: 'George P.', sectorId: 'hotel7', at: '' },
  { id: 'demo-32', name: 'Anton H.', sectorId: 'twa001', amount: 0.01, at: '' },
  { id: 'demo-33', name: 'Rita V.', sectorId: 'excursion', at: '' },
];
