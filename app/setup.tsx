// app/setup.tsx
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { colors, radius, spacing, typography } from '../src/theme';
import { setupPin, setBiometricsEnabled, isBiometricsAvailable } from '../src/services/auth.service';
import { useStore } from '../src/store';

export default function SetupScreen() {
  const [step, setStep] = useState<'pin' | 'confirm' | 'biometrics'>('pin');
  const [pin, setPin] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const { setFirstLaunch, setUnlocked, setHasBiometrics } = useStore();

  async function handleConfirmPin() {
    if (pin !== confirm) {
      setError('Os PINs não coincidem. Tente novamente.');
      setConfirm('');
      return;
    }
    await setupPin(pin);

    const hasBio = await isBiometricsAvailable();
    setHasBiometrics(hasBio);

    if (hasBio) {
      setStep('biometrics');
    } else {
      finish(false);
    }
  }

  async function finish(enableBio: boolean) {
    await setBiometricsEnabled(enableBio);
    setFirstLaunch(false);
    setUnlocked(true);
    router.replace('/home');
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {step === 'pin' && (
        <View style={styles.card}>
          <Text style={styles.emoji}>🔐</Text>
          <Text style={styles.title}>Criar PIN</Text>
          <Text style={styles.desc}>
            Escolha um PIN de 4 dígitos para proteger seu cofre.
          </Text>
          <TextInput
            style={styles.input}
            value={pin}
            onChangeText={setPin}
            keyboardType="numeric"
            secureTextEntry
            maxLength={4}
            placeholder="••••"
            placeholderTextColor={colors.textMuted}
          />
          <TouchableOpacity
            style={[styles.btn, pin.length < 4 && styles.btnDisabled]}
            onPress={() => { setError(''); setStep('confirm'); }}
            disabled={pin.length < 4}
          >
            <Text style={styles.btnText}>Continuar</Text>
          </TouchableOpacity>
        </View>
      )}

      {step === 'confirm' && (
        <View style={styles.card}>
          <Text style={styles.emoji}>🔁</Text>
          <Text style={styles.title}>Confirmar PIN</Text>
          <Text style={styles.desc}>Digite o PIN novamente para confirmar.</Text>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <TextInput
            style={styles.input}
            value={confirm}
            onChangeText={setConfirm}
            keyboardType="numeric"
            secureTextEntry
            maxLength={4}
            placeholder="••••"
            placeholderTextColor={colors.textMuted}
            autoFocus
          />
          <TouchableOpacity
            style={[styles.btn, confirm.length < 4 && styles.btnDisabled]}
            onPress={handleConfirmPin}
            disabled={confirm.length < 4}
          >
            <Text style={styles.btnText}>Salvar PIN</Text>
          </TouchableOpacity>
        </View>
      )}

      {step === 'biometrics' && (
        <View style={styles.card}>
          <Text style={styles.emoji}>🫆</Text>
          <Text style={styles.title}>Biometria</Text>
          <Text style={styles.desc}>
            Ative o desbloqueio por digital ou face para acessar mais rápido.
          </Text>
          <TouchableOpacity style={styles.btn} onPress={() => finish(true)}>
            <Text style={styles.btnText}>Ativar biometria</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.skipBtn} onPress={() => finish(false)}>
            <Text style={styles.skipText}>Agora não</Text>
          </TouchableOpacity>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  card: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  emoji: { fontSize: 48, marginBottom: spacing.md },
  title: {
    fontSize: typography.xl,
    fontWeight: typography.bold,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  desc: {
    fontSize: typography.sm,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
    lineHeight: 20,
  },
  error: {
    color: colors.danger,
    fontSize: typography.sm,
    marginBottom: spacing.sm,
  },
  input: {
    width: '60%',
    textAlign: 'center',
    fontSize: typography['2xl'],
    letterSpacing: 12,
    color: colors.textPrimary,
    borderBottomWidth: 2,
    borderBottomColor: colors.accent,
    paddingVertical: spacing.sm,
    marginBottom: spacing.lg,
  },
  btn: {
    width: '100%',
    backgroundColor: colors.accent,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  btnDisabled: { opacity: 0.4 },
  btnText: {
    color: '#fff',
    fontWeight: typography.semibold,
    fontSize: typography.base,
  },
  skipBtn: { marginTop: spacing.md, padding: spacing.sm },
  skipText: { color: colors.textSecondary, fontSize: typography.sm },
});
