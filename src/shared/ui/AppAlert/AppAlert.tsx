import React from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { wp, hp, fontSize } from '@/shared/lib/responsive';

export type AppAlertAction = {
  label: string;
  onPress: () => void;
  /** 'cancel': outlined grey. 'destructive': filled red. default: filled blue. */
  variant?: 'default' | 'destructive' | 'cancel';
};

type Props = {
  visible: boolean;
  title: string;
  message?: string;
  actions: AppAlertAction[];
  onRequestClose: () => void;
};

/**
 * Replaces the OS's native Alert.alert for the app's own confirm/choice
 * dialogs (logout, delete account, pick a photo source) with something that
 * actually looks like the rest of the app instead of a plain system box.
 * Two actions sit side by side (confirm/cancel); three or more stack, like
 * an action sheet.
 */
export function AppAlert({ visible, title, message, actions, onRequestClose }: Props) {
  const stacked = actions.length > 2;
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onRequestClose}>
      <View style={styles.overlay}>
        <TouchableOpacity
          style={StyleSheet.absoluteFillObject}
          activeOpacity={1}
          onPress={onRequestClose}
        />
        <View style={styles.box}>
          {title ? <Text style={styles.title}>{title}</Text> : null}
          {message ? <Text style={[styles.message, !title && styles.messageNoTitle]}>{message}</Text> : null}
          <View style={[styles.actions, stacked && styles.actionsStacked]}>
            {actions.map((action, i) => (
              <TouchableOpacity
                key={i}
                activeOpacity={0.8}
                style={[
                  styles.button,
                  action.variant === 'cancel' && styles.buttonCancel,
                  action.variant === 'destructive' && styles.buttonDestructive,
                  !stacked && styles.buttonInRow,
                ]}
                onPress={action.onPress}>
                <Text
                  style={[
                    styles.buttonText,
                    action.variant === 'cancel' && styles.buttonTextCancel,
                  ]}>
                  {action.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: wp(28),
  },
  box: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: wp(24),
    paddingTop: hp(24),
    paddingBottom: hp(20),
    paddingHorizontal: wp(22),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 12,
  },
  title: {
    fontSize: fontSize(17),
    fontWeight: '700',
    color: '#1E293B',
    textAlign: 'center',
  },
  message: {
    marginTop: hp(8),
    fontSize: fontSize(14),
    lineHeight: fontSize(20),
    color: '#64748B',
    textAlign: 'center',
  },
  messageNoTitle: {
    marginTop: 0,
    color: '#1E293B',
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    gap: wp(10),
    marginTop: hp(22),
  },
  actionsStacked: {
    flexDirection: 'column',
  },
  button: {
    paddingVertical: hp(13),
    borderRadius: wp(14),
    alignItems: 'center',
    backgroundColor: '#0EA5E9',
  },
  buttonInRow: {
    flex: 1,
  },
  buttonCancel: {
    backgroundColor: '#F1F5F9',
  },
  buttonDestructive: {
    backgroundColor: '#EF4444',
  },
  buttonText: {
    fontSize: fontSize(15),
    fontWeight: '700',
    color: '#FFFFFF',
  },
  buttonTextCancel: {
    color: '#475569',
  },
});
