import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PROVIDERS_META } from '../constants/models';
import { AIProvider } from '../types/chat';
import {
  deleteApiKey,
  getSavedProvidersStatus,
  saveApiKey,
} from '../services/keyStorage';
import { getCustomModelIds, setCustomModelId } from '../db/database';

interface SettingsScreenProps {
  onBack: () => void;
}

export default function SettingsScreen({ onBack }: SettingsScreenProps) {
  const [status, setStatus] = useState<Record<AIProvider, boolean>>({
    openai: false,
    anthropic: false,
    google: false,
  });

  // Input sementara hanya digunakan saat user mengetik, lalu segera dikosongkan setelah disimpan
  const [draftKeys, setDraftKeys] = useState<Record<AIProvider, string>>({
    openai: '',
    anthropic: '',
    google: '',
  });

  const [customModels, setCustomModels] = useState<Record<AIProvider, string>>({
    openai: '',
    anthropic: '',
    google: '',
  });

  const [savingProvider, setSavingProvider] = useState<AIProvider | null>(null);

  const loadStatus = async () => {
    try {
      const current = await getSavedProvidersStatus();
      setStatus(current);
      const savedModels = getCustomModelIds();
      setCustomModels({
        openai: savedModels.openai || '',
        anthropic: savedModels.anthropic || '',
        google: savedModels.google || '',
      });
    } catch {
      Alert.alert('Gagal', 'Tidak dapat membaca status API Key dari SecureStore.');
    }
  };

  useEffect(() => {
    loadStatus();
  }, []);

  const handleSaveCustomModel = (provider: AIProvider, label: string) => {
    const modelId = customModels[provider].trim();
    setCustomModelId(provider, modelId);
    Alert.alert(
      'Model Diperbarui',
      modelId
        ? `Model kustom untuk ${label} diatur ke "${modelId}".`
        : `Model kustom untuk ${label} dikembalikan ke default.`
    );
  };

  const handleSave = async (provider: AIProvider, label: string) => {
    const value = draftKeys[provider].trim();
    if (!value) {
      Alert.alert('Input Kosong', `Masukkan API Key untuk ${label} terlebih dahulu.`);
      return;
    }

    setSavingProvider(provider);
    try {
      await saveApiKey(provider, value);
      setDraftKeys((prev) => ({ ...prev, [provider]: '' }));
      await loadStatus();
      Alert.alert('Tersimpan', `API Key ${label} berhasil disimpan dengan enkripsi OS.`);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Gagal menyimpan API Key.';
      Alert.alert('Gagal Menyimpan', msg);
    } finally {
      setSavingProvider(null);
    }
  };

  const handleDelete = (provider: AIProvider, label: string) => {
    Alert.alert('Hapus API Key', `Yakin ingin menghapus API Key untuk ${label}?`, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteApiKey(provider);
            await loadStatus();
          } catch {
            Alert.alert('Gagal', 'Tidak dapat menghapus API Key.');
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backBtnText}>Kembali</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Pengaturan API Keys (BYOK)</Text>
        <View style={styles.headerSpacer} />
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.securityBanner}>
            <Text style={styles.securityTitle}>Keamanan BYOK (Bring Your Own Key)</Text>
            <Text style={styles.securityDesc}>
              Semua API Key disimpan secara lokal dan terenkripsi di Keystore/Keychain perangkat
              menggunakan expo-secure-store (bukan SQLite). Permintaan dikirim langsung ke server
              resmi masing-masing provider AI tanpa server perantara.
            </Text>
          </View>

          {PROVIDERS_META.map((item) => {
            const isConfigured = status[item.provider];
            const isSaving = savingProvider === item.provider;

            return (
              <View key={item.provider} style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.providerName}>{item.name}</Text>
                  <View
                    style={[
                      styles.badge,
                      isConfigured ? styles.badgeActive : styles.badgeInactive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.badgeText,
                        isConfigured ? styles.badgeTextActive : styles.badgeTextInactive,
                      ]}
                    >
                      {isConfigured ? 'Tersimpan' : 'Belum Diatur'}
                    </Text>
                  </View>
                </View>

                <Text style={styles.providerDesc}>{item.description}</Text>

                <TextInput
                  style={styles.input}
                  placeholder={
                    isConfigured
                      ? `Masukkan key baru untuk mengganti (${item.placeholder})`
                      : `${item.placeholder} (${item.keyPrefixHint})`
                  }
                  placeholderTextColor="#9CA3AF"
                  secureTextEntry
                  autoCapitalize="none"
                  autoCorrect={false}
                  value={draftKeys[item.provider]}
                  onChangeText={(text) =>
                    setDraftKeys((prev) => ({ ...prev, [item.provider]: text }))
                  }
                />

                <View style={styles.cardActions}>
                  <TouchableOpacity
                    style={[
                      styles.saveBtn,
                      (!draftKeys[item.provider].trim() || isSaving) && styles.saveBtnDisabled,
                    ]}
                    disabled={!draftKeys[item.provider].trim() || isSaving}
                    onPress={() => handleSave(item.provider, item.name)}
                  >
                    <Text style={styles.saveBtnText}>
                      {isSaving ? 'Menyimpan...' : isConfigured ? 'Perbarui Key' : 'Simpan Key'}
                    </Text>
                  </TouchableOpacity>

                  {isConfigured && (
                    <TouchableOpacity
                      style={styles.deleteBtn}
                      onPress={() => handleDelete(item.provider, item.name)}
                    >
                      <Text style={styles.deleteBtnText}>Hapus</Text>
                    </TouchableOpacity>
                  )}
                </View>

                <View style={styles.customModelSection}>
                  <Text style={styles.customModelLabel}>
                    Model ID Kustom (opsional — default: {item.defaultModelId})
                  </Text>
                  <View style={styles.customModelRow}>
                    <TextInput
                      style={styles.customModelInput}
                      placeholder={item.defaultModelId}
                      placeholderTextColor="#9CA3AF"
                      autoCapitalize="none"
                      autoCorrect={false}
                      value={customModels[item.provider]}
                      onChangeText={(text) =>
                        setCustomModels((prev) => ({ ...prev, [item.provider]: text }))
                      }
                    />
                    <TouchableOpacity
                      style={styles.customModelBtn}
                      onPress={() => handleSaveCustomModel(item.provider, item.name)}
                    >
                      <Text style={styles.customModelBtnText}>Atur</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            );
          })}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F9FAFB' },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backBtn: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  backBtnText: { fontSize: 13, fontWeight: '600', color: '#374151' },
  headerTitle: { fontSize: 16, fontWeight: '700', color: '#111827' },
  headerSpacer: { width: 64 },
  content: { padding: 16, gap: 14, paddingBottom: 32 },
  securityBanner: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 12,
    padding: 14,
  },
  securityTitle: { fontSize: 14, fontWeight: '700', color: '#1E40AF', marginBottom: 4 },
  securityDesc: { fontSize: 13, lineHeight: 19, color: '#1E3A8A' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  providerName: { fontSize: 16, fontWeight: '700', color: '#111827' },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  badgeActive: { backgroundColor: '#DCFCE7' },
  badgeInactive: { backgroundColor: '#F3F4F6' },
  badgeText: { fontSize: 11, fontWeight: '600' },
  badgeTextActive: { color: '#166534' },
  badgeTextInactive: { color: '#6B7280' },
  providerDesc: { fontSize: 13, color: '#6B7280', marginBottom: 12 },
  input: {
    backgroundColor: '#F3F4F6',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: '#111827',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  cardActions: { flexDirection: 'row', gap: 10 },
  saveBtn: {
    flex: 1,
    backgroundColor: '#2563EB',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  saveBtnDisabled: { backgroundColor: '#93C5FD' },
  saveBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  deleteBtn: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    justifyContent: 'center',
  },
  deleteBtnText: { color: '#DC2626', fontSize: 14, fontWeight: '600' },
  customModelSection: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  customModelLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 6,
    fontWeight: '500',
  },
  customModelRow: {
    flexDirection: 'row',
    gap: 8,
  },
  customModelInput: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    color: '#111827',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  customModelBtn: {
    backgroundColor: '#E5E7EB',
    paddingHorizontal: 14,
    borderRadius: 8,
    justifyContent: 'center',
  },
  customModelBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
  },
});
