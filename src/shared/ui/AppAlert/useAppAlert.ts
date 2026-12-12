import { useCallback, useState } from 'react';
import type { AppAlertAction } from './AppAlert';

type NativeButton = {
  text?: string;
  onPress?: () => void;
  style?: 'default' | 'cancel' | 'destructive';
};

type AlertState = {
  visible: boolean;
  title: string;
  message?: string;
  actions: AppAlertAction[];
};

const HIDDEN: AlertState = { visible: false, title: '', message: undefined, actions: [] };

/**
 * Drop-in replacement for RN's Alert.alert: same (title, message?, buttons?)
 * signature, rendered as the app's own AppAlert modal instead of the OS
 * dialog. Call sites convert by renaming Alert.alert -> showAlert and
 * rendering <AppAlert {...alertProps} /> once.
 */
export function useAppAlert() {
  const [state, setState] = useState<AlertState>(HIDDEN);

  const hide = useCallback(() => setState((s) => ({ ...s, visible: false })), []);

  const showAlert = useCallback(
    (title: string, message?: string, buttons?: NativeButton[]) => {
      const source = buttons && buttons.length > 0 ? buttons : [{ text: 'OK' }];
      const actions: AppAlertAction[] = source.map((b) => ({
        label: b.text || 'OK',
        variant: b.style === 'destructive' ? 'destructive' : b.style === 'cancel' ? 'cancel' : 'default',
        onPress: () => {
          hide();
          b.onPress?.();
        },
      }));
      setState({ visible: true, title, message, actions });
    },
    [hide]
  );

  return {
    showAlert,
    alertProps: {
      visible: state.visible,
      title: state.title,
      message: state.message,
      actions: state.actions,
      onRequestClose: hide,
    },
  };
}
