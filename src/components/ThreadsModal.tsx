import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Thread } from '../types/chat';

interface ThreadsModalProps {
  visible: boolean;
  threads: Thread[];
  activeThreadId: string;
  onSelectThread: (threadId: string) => void;
  onCreateThread: () => void;
  onDeleteThread: (threadId: string) => void;
  onClose: () => void;
}

export default function ThreadsModal({
  visible,
  threads,
  activeThreadId,
  onSelectThread,
  onCreateThread,
  onDeleteThread,
  onClose,
}: ThreadsModalProps) {
  const confirmDelete = (thread: Thread) => {
    Alert.alert(
      'Hapus Percakapan',
      `Hapus sesi "${thread.title}" beserta seluruh riwayat pesannya?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => onDeleteThread(thread.id),
        },
      ]
    );
  };

  const formatTimestamp = (ts: number) => {
    const date = new Date(ts);
    return date.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Riwayat Percakapan</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeBtnText}>Tutup</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.actionBar}>
          <TouchableOpacity onPress={onCreateThread} style={styles.newChatBtn}>
            <Text style={styles.newChatBtnText}>+ Percakapan Baru</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={threads}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>Belum ada sesi percakapan tersimpan.</Text>
            </View>
          }
          renderItem={({ item }) => {
            const isActive = item.id === activeThreadId;
            return (
              <View style={[styles.threadRow, isActive && styles.threadRowActive]}>
                <TouchableOpacity
                  style={styles.threadInfo}
                  onPress={() => onSelectThread(item.id)}
                >
                  <Text
                    style={[styles.threadTitle, isActive && styles.threadTitleActive]}
                    numberOfLines={1}
                  >
                    {item.title}
                  </Text>
                  <Text style={styles.threadDate}>{formatTimestamp(item.updatedAt)}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => confirmDelete(item)}
                  style={styles.deleteBtn}
                >
                  <Text style={styles.deleteBtnText}>Hapus</Text>
                </TouchableOpacity>
              </View>
            );
          }}
        />
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F9FAFB' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#111827' },
  closeBtn: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  closeBtnText: { fontSize: 13, fontWeight: '600', color: '#374151' },
  actionBar: { padding: 16, paddingBottom: 8 },
  newChatBtn: {
    backgroundColor: '#2563EB',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  newChatBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  listContent: { padding: 16, paddingTop: 8, gap: 10 },
  emptyState: { alignItems: 'center', marginTop: 60 },
  emptyText: { color: '#9CA3AF', fontSize: 14 },
  threadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  threadRowActive: {
    borderColor: '#2563EB',
    backgroundColor: '#EFF6FF',
  },
  threadInfo: { flex: 1, paddingRight: 10 },
  threadTitle: { fontSize: 15, fontWeight: '600', color: '#111827', marginBottom: 4 },
  threadTitleActive: { color: '#1D4ED8' },
  threadDate: { fontSize: 12, color: '#6B7280' },
  deleteBtn: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  deleteBtnText: { fontSize: 12, fontWeight: '600', color: '#DC2626' },
});
