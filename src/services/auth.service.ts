// src/services/auth.service.ts
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import { deriveKeyFromPin, generateSalt } from './crypto.service';

const PIN_HASH_KEY = 'ghostfoldr_pin_hash';
const PIN_SALT_KEY = 'ghostfoldr_pin_salt';
const FAKE_PIN_HASH_KEY = 'ghostfoldr_fake_pin_hash';

export type AuthResult =
  | { success: true }
  | { success: false; error: string };

// ─── PIN ─────────────────────────────────────────────────────────────────────

export async function setupPin(pin: string): Promise<void> {
  const salt = await generateSalt();
  const hash = await deriveKeyFromPin(pin, salt);
  await SecureStore.setItemAsync(PIN_SALT_KEY, salt);
  await SecureStore.setItemAsync(PIN_HASH_KEY, hash);
}

export async function setupFakePin(pin: string): Promise<void> {
  const salt = await SecureStore.getItemAsync(PIN_SALT_KEY);
  if (!salt) throw new Error('Configure o PIN principal antes do PIN falso.');
  const hash = await deriveKeyFromPin(pin, salt);
  await SecureStore.setItemAsync(FAKE_PIN_HASH_KEY, hash);
}

export async function hasPin(): Promise<boolean> {
  const hash = await SecureStore.getItemAsync(PIN_HASH_KEY);
  return !!hash;
}

/**
 * Valida o PIN e retorna se é o real ou o falso (cofre vazio).
 */
export async function validatePin(
  pin: string
): Promise<{ valid: boolean; isFake: boolean }> {
  const salt = await SecureStore.getItemAsync(PIN_SALT_KEY);
  if (!salt) return { valid: false, isFake: false };

  const hash = await deriveKeyFromPin(pin, salt);
  const realHash = await SecureStore.getItemAsync(PIN_HASH_KEY);
  const fakeHash = await SecureStore.getItemAsync(FAKE_PIN_HASH_KEY);

  if (hash === realHash) return { valid: true, isFake: false };
  if (fakeHash && hash === fakeHash) return { valid: true, isFake: true };

  return { valid: false, isFake: false };
}

// ─── Biometria ───────────────────────────────────────────────────────────────

export async function isBiometricsAvailable(): Promise<boolean> {
  const compatible = await LocalAuthentication.hasHardwareAsync();
  const enrolled = await LocalAuthentication.isEnrolledAsync();
  return compatible && enrolled;
}

export async function authenticateWithBiometrics(): Promise<AuthResult> {
  try {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Use sua biometria para acessar o GhostFoldr',
      fallbackLabel: 'Usar PIN',
      cancelLabel: 'Cancelar',
      disableDeviceFallback: false,
    });

    if (result.success) return { success: true };
    return { success: false, error: 'Biometria não reconhecida.' };
  } catch {
    return { success: false, error: 'Erro ao acessar biometria.' };
  }
}

// ─── Biometria habilitada pelo usuário ───────────────────────────────────────

const BIOMETRICS_ENABLED_KEY = 'ghostfoldr_biometrics_enabled';

export async function setBiometricsEnabled(value: boolean): Promise<void> {
  await SecureStore.setItemAsync(BIOMETRICS_ENABLED_KEY, value ? '1' : '0');
}

export async function isBiometricsEnabled(): Promise<boolean> {
  const val = await SecureStore.getItemAsync(BIOMETRICS_ENABLED_KEY);
  return val === '1';
}
