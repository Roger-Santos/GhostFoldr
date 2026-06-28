// app/home.tsx
import React, { useCallback } from 'react';
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { router } from 'expo-router';
import { colors, radius, spacing, typography } from '../src/theme';
import { useStore, VaultFile } from '../src/store';
import { importFileToVault } from '../src/services/crypto.service';
import { addFileToIndex, removeFilesFromIndex } from '../src/services/vault.service';
import { deleteFromVault } from '../src/services/crypto.service';

export default function HomeScreen() {
  const {
    files,
    addFile,
    removeFiles,
    selectedIds,
    isSelecting,
    toggleSelect,
    clearSelection,
    setSelecting,
    lock,
  } = useStore();

  const importImage = useCallback(async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsMultipleSelection: true,
      quality: 1,
    });
    if (result.canceled) return;

    for (const asset of result.assets) {
      const fileName = asset.fileName ?? `file_${Date.now()}`;
      const encryptedPath = await importFileToVault(asset.uri, fileName);
      const file: VaultFile = {
        id: `${Date.now()}_${Math.random()}`,
        name: fileName,
        originalName: fileName,
        type: asset.type === 'video' ? 'video' : 'image',
        encryptedPath,
        thumbnailPath: encryptedPath,
        size: asset.fileSize ?? 0,
        createdAt: Date.now(),
        mimeType: asset.mimeType ?? 'image/jpeg',
      };
      addFile(file);
      await addFileToIndex(file);
    }
  }, [addFile]);

  const importDocument = useCallback(async () => {
    const result = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true });
    if (result.canceled) return;

    const asset = result.assets[0];
    const fileName = asset.name;
    const encryptedPath = await importFileToVault(asset.uri, fileName);
    const file: VaultFile = {
      id: `${Date.now()}_${Math.random()}`,
      name: fileName,
      originalName: fileName,
      type: 'document',
      encryptedPath,
      size: asset.size ?? 0,
      createdAt: Date.now(),
      mimeType: asset.mimeType ?? 'application/octet-stream',
    };
    addFile(file);
    await addFileToIndex(file);
  }, [addFile]);

  const deleteSelected = useCallback(async () => {
    const ids = Array.from(selectedIds);
    for (const id of ids) {
      const file = files.find((f) => f.id === id);
      if (file) await deleteFromVault(file.encryptedPath);
    }
    removeFiles(ids);
    await removeFilesFromIndex(ids);
  }, [selectedIds, files, removeFiles]);

  const renderFile = ({ item }: { item: VaultFile }) => {
    const selected = selectedIds.has(item.id);
    return (
      <TouchableOpacity
        style={[styles.fileCard, selected && styles.fileCardSelected]}
        onPress={() => isSelecting ? toggleSelect(item.id) : null}
        onLongPress={() => { setSelecting(true); toggleSelect(item.id); }}
        activeOpacity={0.8}
      >
        {item.type === 'image' && (
          <Image source={{ uri: item.encryptedPath }} style={styles.thumbnail} />
        )}
        {item.type !== 'image' && (
          <View style={styles.fileIconContainer}>
            <Text style={styles.fileIcon}>
              {item.type === 'video' ? '🎬' : '📄'}
            </Text>
          </View>
        )}
        <Text style={styles.fileName} numberOfLines={1}>{item.name}</Text>
        {selected && (
          <View style={styles.checkOverlay}>
            <Text style={styles.checkMark}>✓</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        {isSelecting ? (
          <>
            <Text style={styles.headerTitle}>{selectedIds.size} selecionado(s)</Text>
            <View style={styles.headerActions}>
              <TouchableOpacity onPress={deleteSelected} style={styles.dangerBtn}>
                <Text style={styles.dangerBtnText}>Excluir</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={clearSelection}>
                <Text style={styles.cancelText}>Cancelar</Text>
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <>
            <Text style={styles.headerTitle}>🔒 GhostFoldr</Text>
            <TouchableOpacity onPress={lock}>
              <Text style={styles.lockBtn}>Travar</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      {/* Conteúdo */}
      {files.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>📂</Text>
          <Text style={styles.emptyTitle}>Cofre vazio</Text>
          <Text style={styles.emptyDesc}>
            Importe fotos, vídeos ou documentos para protegê-los aqui.
          </Text>
        </View>
      ) : (
        <FlatList
          data={files}
          keyExtractor={(item) => item.id}
          renderItem={renderFile}
          numColumns={3}
          contentContainerStyle={styles.grid}
        />
      )}

      {/* FAB de importação */}
      {!isSelecting && (
        <View style={styles.fab}>
          <TouchableOpacity style={styles.fabBtn} onPress={importImage}>
            <Text style={styles.fabText}>🖼️  Fotos / Vídeos</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.fabBtn, styles.fabBtnSecondary]} onPress={importDocument}>
            <Text style={styles.fabText}>📎  Documento</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.fabBtn, styles.fabBtnSettings]}
            onPress={() => router.push('/settings')}
          >
            <Text style={styles.fabText}>⚙️</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingTop: spacing['2xl'],
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontSize: typography.lg,
    fontWeight: typography.bold,
    color: colors.textPrimary,
  },
  headerActions: { flexDirection: 'row', gap: spacing.md, alignItems: 'center' },
  dangerBtn: {
    backgroundColor: colors.danger + '22',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
  },
  dangerBtnText: { color: colors.danger, fontWeight: typography.semibold },
  cancelText: { color: colors.textSecondary },
  lockBtn: { color: colors.accent, fontWeight: typography.medium },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  emptyIcon: { fontSize: 56, marginBottom: spacing.md },
  emptyTitle: {
    fontSize: typography.xl,
    fontWeight: typography.semibold,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  emptyDesc: {
    fontSize: typography.sm,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  grid: { padding: spacing.xs },
  fileCard: {
    flex: 1,
    margin: 2,
    aspectRatio: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  fileCardSelected: { borderColor: colors.accent, borderWidth: 2 },
  thumbnail: { width: '100%', height: '100%' },
  fileIconContainer: { alignItems: 'center', justifyContent: 'center', flex: 1 },
  fileIcon: { fontSize: 32 },
  fileName: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    right: 4,
    fontSize: typography.xs,
    color: colors.textSecondary,
  },
  checkOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.accent + '88',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkMark: { fontSize: 28, color: '#fff', fontWeight: typography.bold },
  fab: {
    position: 'absolute',
    bottom: spacing.xl,
    right: spacing.md,
    gap: spacing.sm,
    alignItems: 'flex-end',
  },
  fabBtn: {
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    flexDirection: 'row',
    alignItems: 'center',
  },
  fabBtnSecondary: { backgroundColor: colors.surfaceElevated, borderWidth: 1, borderColor: colors.border },
  fabBtnSettings: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
  },
  fabText: { color: colors.textPrimary, fontWeight: typography.medium, fontSize: typography.sm },
});
