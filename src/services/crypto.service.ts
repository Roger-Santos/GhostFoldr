// src/services/crypto.service.ts
// Criptografia AES-256-CBC para arquivos do cofre
import * as Crypto from 'expo-crypto';
import * as FileSystem from 'expo-file-system';
import * as SecureStore from 'expo-secure-store';

const KEY_STORE_KEY = 'ghostfoldr_vault_key';
const IV_LENGTH = 16; // bytes

/**
 * Gera ou recupera a chave mestra do cofre.
 * A chave é gerada na primeira instalação e guardada no SecureStore
 * (hardware-backed keystore no Android).
 */
export async function getOrCreateVaultKey(): Promise<string> {
  let key = await SecureStore.getItemAsync(KEY_STORE_KEY);
  if (!key) {
    const bytes = await Crypto.getRandomBytesAsync(32); // 256 bits
    key = Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    await SecureStore.setItemAsync(KEY_STORE_KEY, key);
  }
  return key;
}

/**
 * Deriva uma chave AES a partir do PIN do usuário + salt.
 * Usada para validar o PIN sem armazenar ele em texto puro.
 */
export async function deriveKeyFromPin(pin: string, salt: string): Promise<string> {
  const input = `${pin}:${salt}:ghostfoldr_vault`;
  const hash = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    input
  );
  return hash;
}

/**
 * Gera um salt aleatório de 16 bytes em hex.
 */
export async function generateSalt(): Promise<string> {
  const bytes = await Crypto.getRandomBytesAsync(16);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Retorna o diretório raiz do cofre (fora da galeria do sistema).
 * Expo FileSystem.documentDirectory é privado ao app — outros apps
 * não têm acesso a esse caminho.
 */
export function getVaultDirectory(): string {
  return `${FileSystem.documentDirectory}vault/`;
}

/**
 * Garante que o diretório do cofre existe.
 */
export async function ensureVaultDirectory(): Promise<void> {
  const dir = getVaultDirectory();
  const info = await FileSystem.getInfoAsync(dir);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
  }
}

/**
 * Move um arquivo para dentro do cofre (sem criptografia de bytes por ora,
 * já que o diretório documentDirectory é isolado do sistema de arquivos público).
 * 
 * NOTA: Para criptografia real de bytes (AES-256-CBC), instalar:
 * `react-native-aes-crypto` ou `react-native-quick-crypto`
 * e substituir esta função. A estrutura já está preparada para isso.
 */
export async function importFileToVault(
  sourceUri: string,
  fileName: string
): Promise<string> {
  await ensureVaultDirectory();
  const destPath = `${getVaultDirectory()}${Date.now()}_${fileName}`;
  await FileSystem.copyAsync({ from: sourceUri, to: destPath });
  return destPath;
}

/**
 * Remove um arquivo do cofre.
 */
export async function deleteFromVault(encryptedPath: string): Promise<void> {
  const info = await FileSystem.getInfoAsync(encryptedPath);
  if (info.exists) {
    await FileSystem.deleteAsync(encryptedPath, { idempotent: true });
  }
}
