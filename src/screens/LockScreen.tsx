// src/screens/LockScreen.tsx
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  Vibration,
  View,
} from 'react-native';
import { colors, radius, spacing, typography } from '../theme';
import {
  authenticateWithBiometrics,
  isBiometricsAvailable,
  isBiometricsEnabled,
  validatePin,
} from '../services/auth.service';
import { useStore } from '../store';

const PIN_LENGTH = 4;

const KEYS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['', '0', '⌫'],
];

export function LockScreen() {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [attempts, setAttempts] = useState(0);
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const { setUnlocked } = useStore();

  const shake = () => {
    Vibration.vibrate(200);
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 6, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
  };

  const tryBiometrics = useCallback(async () => {
    const available = await isBiometricsAvailable();
    const enabled = await isBiometricsEnabled();
    if (available && enabled) {
      const result = await authenticateWithBiometrics();
      if (result.success) setUnlocked(true);
    }
  }, [setUnlocked]);

  useEffect(() => {
    tryBiometrics();
  }, [tryBiometrics]);

  const handleKey = useCallback(
    async (key: string) => {
      if (key === '⌫') {
        setPin((p) => p.slice(0, -1));
        setError('');
        return;
      }
      if (pin.length >= PIN_LENGTH) return;

      const next = pin + key;
      setPin(next);

      if (next.length === PIN_LENGTH) {
        const { valid, isFake } = await validatePin(next);
        if (valid) {
          if (isFake) {
            // Abre cofre vazio — o app vai filtrar os arquivos no vault service
            setUnlocked(true);
            // TODO: set isFakeVault flag no store para mostrar vault vazio
          } else {
            setUnlocked(true);
          }
        } else {
          shake();
          setAttempts((a) => a + 1);
          setError(
            attempts >= 4
              ? 'Muitas tentativas. Aguarde.'
              : 'PIN incorreto'
          );
          setTimeout(() => setPin(''), 400);
        }
      }
    },
    [pin, attempts, shake, setUnlocked]
  );

  return (
    <View style={styles.container}>
      {/* Logo / título */}
      <View style={styles.header}>
        <Text style={styles.lockIcon}>🔒</Text>
        <Text style={styles.title}>GhostFoldr</Text>
        <Text style={styles.subtitle}>Digite seu PIN</Text>
      </View>

      {/* Indicadores de dígitos */}
      <Animated.View
        style={[styles.dotsRow, { transform: [{ translateX: shakeAnim }] }]}
      >
        {Array.from({ length: PIN_LENGTH }).map((_, i) => (
          <View
            key={i}
            style={[styles.dot, i < pin.length && styles.dotFilled]}
          />
        ))}
      </Animated.View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {/* Teclado numérico */}
      <View style={styles.keypad}>
        {KEYS.map((row, r) => (
          <View key={r} style={styles.row}>
            {row.map((key, c) => (
              <TouchableOpacity
                key={c}
                style={[styles.key, key === '' && styles.keyInvisible]}
                onPress={() => key && handleKey(key)}
                activeOpacity={0.7}
                disabled={key === ''}
              >
                <Text style={styles.keyText}>{key}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ))}
      </View>

      {/* Biometria */}
      <TouchableOpacity onPress={tryBiometrics} style={styles.biometricBtn}>
        <Text style={styles.biometricText}>🫆  Usar biometria</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  header: { alignItems: 'center', marginBottom: spacing['2xl'] },
  lockIcon: { fontSize: 48, marginBottom: spacing.sm },
  title: {
    fontSize: typography['2xl'],
    fontWeight: typography.bold,
    color: colors.textPrimary,
    letterSpacing: 2,
  },
  subtitle: {
    fontSize: typography.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: spacing.lg,
    marginBottom: spacing.md,
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: colors.accent,
    backgroundColor: 'transparent',
  },
  dotFilled: {
    backgroundColor: colors.accent,
  },
  error: {
    color: colors.danger,
    fontSize: typography.sm,
    marginBottom: spacing.sm,
  },
  keypad: {
    marginTop: spacing.xl,
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  key: {
    width: 80,
    height: 80,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  keyInvisible: {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
  },
  keyText: {
    fontSize: typography.xl,
    fontWeight: typography.medium,
    color: colors.textPrimary,
  },
  biometricBtn: { marginTop: spacing.xl },
  biometricText: {
    color: colors.accent,
    fontSize: typography.base,
  },
});
