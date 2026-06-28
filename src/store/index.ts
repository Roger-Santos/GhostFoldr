// src/store/index.ts
import { create } from 'zustand';

export type FileType = 'image' | 'video' | 'document';

export interface VaultFile {
  id: string;
  name: string;
  originalName: string;
  type: FileType;
  encryptedPath: string;
  thumbnailPath?: string;
  size: number;
  createdAt: number;
  mimeType: string;
}

interface AuthState {
  isUnlocked: boolean;
  hasBiometrics: boolean;
  setUnlocked: (value: boolean) => void;
  setHasBiometrics: (value: boolean) => void;
  lock: () => void;
}

interface VaultState {
  files: VaultFile[];
  selectedIds: Set<string>;
  isSelecting: boolean;
  addFile: (file: VaultFile) => void;
  removeFiles: (ids: string[]) => void;
  toggleSelect: (id: string) => void;
  clearSelection: () => void;
  setSelecting: (value: boolean) => void;
  setFiles: (files: VaultFile[]) => void;
}

interface AppState {
  isFirstLaunch: boolean;
  disguiseMode: boolean; // ícone disfarçado
  fakeVaultEnabled: boolean; // cofre falso
  setFirstLaunch: (value: boolean) => void;
  setDisguiseMode: (value: boolean) => void;
  setFakeVaultEnabled: (value: boolean) => void;
}

type Store = AuthState & VaultState & AppState;

export const useStore = create<Store>((set) => ({
  // Auth
  isUnlocked: false,
  hasBiometrics: false,
  setUnlocked: (value) => set({ isUnlocked: value }),
  setHasBiometrics: (value) => set({ hasBiometrics: value }),
  lock: () => set({ isUnlocked: false }),

  // Vault
  files: [],
  selectedIds: new Set(),
  isSelecting: false,
  addFile: (file) => set((state) => ({ files: [file, ...state.files] })),
  removeFiles: (ids) =>
    set((state) => ({
      files: state.files.filter((f) => !ids.includes(f.id)),
      selectedIds: new Set(),
      isSelecting: false,
    })),
  toggleSelect: (id) =>
    set((state) => {
      const next = new Set(state.selectedIds);
      next.has(id) ? next.delete(id) : next.add(id);
      return { selectedIds: next };
    }),
  clearSelection: () => set({ selectedIds: new Set(), isSelecting: false }),
  setSelecting: (value) => set({ isSelecting: value }),
  setFiles: (files) => set({ files }),

  // App
  isFirstLaunch: true,
  disguiseMode: false,
  fakeVaultEnabled: false,
  setFirstLaunch: (value) => set({ isFirstLaunch: value }),
  setDisguiseMode: (value) => set({ disguiseMode: value }),
  setFakeVaultEnabled: (value) => set({ fakeVaultEnabled: value }),
}));
