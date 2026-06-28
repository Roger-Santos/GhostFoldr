// src/services/vault.service.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { VaultFile } from '../store';

const VAULT_INDEX_KEY = 'ghostfoldr_vault_index';

/**
 * Carrega todos os metadados dos arquivos do cofre.
 */
export async function loadVaultIndex(): Promise<VaultFile[]> {
  try {
    const raw = await AsyncStorage.getItem(VAULT_INDEX_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as VaultFile[];
  } catch {
    return [];
  }
}

/**
 * Salva o índice completo de arquivos.
 */
export async function saveVaultIndex(files: VaultFile[]): Promise<void> {
  await AsyncStorage.setItem(VAULT_INDEX_KEY, JSON.stringify(files));
}

/**
 * Adiciona um arquivo ao índice persistido.
 */
export async function addFileToIndex(file: VaultFile): Promise<void> {
  const current = await loadVaultIndex();
  const updated = [file, ...current];
  await saveVaultIndex(updated);
}

/**
 * Remove arquivos do índice pelo ID.
 */
export async function removeFilesFromIndex(ids: string[]): Promise<void> {
  const current = await loadVaultIndex();
  const updated = current.filter((f) => !ids.includes(f.id));
  await saveVaultIndex(updated);
}
