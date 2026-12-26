import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AVAILABLE_MODELS, ModelOption } from '../constants/models';
import { Message } from '../types/chat';
import {
  getCustomModelIds,
  getMessagesByThread,
  saveMessage,
  updateThreadTitle,
} from '../db/database';
import { sendPromptToAI } from '../services/aiClient';
import MarkdownMessage from '../components/MarkdownMessage';

interface ChatScreenProps {
  threadId: string;
  onOpenSettings?: () => void; // Navigasi ke halaman input BYOK
  onOpenThreads?: () => void; // Navigasi ke daftar riwayat sesi SQLite
  onThreadUpdated?: () => void; // Beritahu parent saat judul/waktu thread diperbarui
}

function buildModelOptions(): ModelOption[] {
  const customModels = getCustomModelIds();
  const base = [...AVAILABLE_MODELS];
  const providers: ('google' | 'openai' | 'anthropic')[] = ['google', 'openai', 'anthropic'];

  for (const provider of providers) {
    const customId = customModels[provider]?.trim();
    if (customId && !base.some((m) => m.id === customId && m.provider === provider)) {
      base.unshift({
        id: customId,
        label: `${customId} (Kustom)`,
        provider,
      });
    }
  }
  return base;
}

export default function ChatScreen({
  threadId,
  onOpenSettings,
  onOpenThreads,
  onThreadUpdated,
}: ChatScreenProps) {
  const [modelOptions] = useState<ModelOption[]>(() => buildModelOptions());
  const [selectedModel, setSelectedModel] = useState<ModelOption>(() => buildModelOptions()[0]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const flatListRef = useRef<FlatList<Message>>(null);

  // Muat riwayat chat dari SQLite saat threadId berubah
  useEffect(() => {
    const history = getMessagesByThread(threadId);
    setMessages(history);
  }, [threadId]);

  const handleSend = async () => {
    const trimmed = inputText.trim();
    if (!trimmed || isLoading) return;

    const isFirstMessage = messages.length === 0;
    const now = Date.now();

    const userMsg: Message = {
      id: `msg_${now}_user`,
      threadId,
      role: 'user',
      content: trimmed,
      model: selectedModel.id,
      createdAt: now,
    };

    // 1. Simpan & tampilkan pesan user segera (Optimistic UI)
    saveMessage(userMsg);
    if (isFirstMessage) {
      const autoTitle = trimmed.length > 40 ? `${trimmed.slice(0, 40)}...` : trimmed;
      updateThreadTitle(threadId, autoTitle);
    }
    onThreadUpdated?.();

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInputText('');
    setIsLoading(true);

    try {
      // Siapkan konteks riwayat percakapan untuk dikirim ke model
      const contextPayload = updatedMessages
        .filter((m) => m.role === 'user' || m.role === 'assistant')
        .map((m) => ({
          role: m.role as 'user' | 'assistant',
          content: m.content,
        }));

      // 2. Panggil API AI sesuai provider yang dipilih
      const replyText = await sendPromptToAI(
        selectedModel.provider,
        selectedModel.id,
        contextPayload
      );

      const aiMsg: Message = {
        id: `msg_${Date.now()}_ai`,
        threadId,
        role: 'assistant',
        content: replyText,
        model: selectedModel.id,
        createdAt: Date.now(),
      };

      // 3. Simpan balasan AI ke SQLite & perbarui state
      saveMessage(aiMsg);
      setMessages((prev) => [...prev, aiMsg]);
      onThreadUpdated?.();
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Terjadi kesalahan saat menghubungi AI.';
      Alert.alert('Gagal Mengirim', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const renderMessageItem = ({ item }: { item: Message }) => {
    const isUser = item.role === 'user';
    return (
      <View
        style={[
          styles.bubbleContainer,
          isUser ? styles.userContainer : styles.aiContainer,
        ]}
      >
        {!isUser && <Text style={styles.modelBadge}>{item.model}</Text>}
        <View style={[styles.bubble, isUser ? styles.userBubble : styles.aiBubble]}>
          {isUser ? (
            <Text style={[styles.messageText, styles.userText]}>{item.content}</Text>
          ) : (
            <MarkdownMessage content={item.content} />
          )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      {/* Header & Pemilih Model */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.headerLeft}>
            {onOpenThreads && (
              <TouchableOpacity onPress={onOpenThreads} style={styles.settingsBtn}>
                <Text style={styles.settingsBtnText}>Riwayat</Text>
              </TouchableOpacity>
            )}
            <Text style={styles.headerTitle}>Multi-Model AI</Text>
          </View>
          {onOpenSettings && (
            <TouchableOpacity onPress={onOpenSettings} style={styles.settingsBtn}>
              <Text style={styles.settingsBtnText}>API Keys</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.modelSelector}>
          {modelOptions.map((model) => {
            const isSelected = model.id === selectedModel.id;
            return (
              <TouchableOpacity
                key={model.id}
                onPress={() => setSelectedModel(model)}
                style={[styles.modelPill, isSelected && styles.modelPillActive]}
              >
                <Text
                  style={[
                    styles.modelPillText,
                    isSelected && styles.modelPillTextActive,
                  ]}
                >
                  {model.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Daftar Pesan & Input */}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 10 : 0}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessageItem}
          contentContainerStyle={styles.listContent}
          onContentSizeChange={() =>
            flatListRef.current?.scrollToEnd({ animated: true })
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>
                Pilih model di atas dan mulai percakapan.
              </Text>
            </View>
          }
        />

        {isLoading && (
          <View style={styles.loadingBar}>
            <ActivityIndicator size="small" color="#2563EB" />
            <Text style={styles.loadingText}>
              {selectedModel.label} sedang berpikir...
            </Text>
          </View>
        )}

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textInput}
            placeholder={`Tanya ${selectedModel.label}...`}
            placeholderTextColor="#9CA3AF"
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={4000}
            editable={!isLoading}
          />
          <TouchableOpacity
            onPress={handleSend}
            disabled={!inputText.trim() || isLoading}
            style={[
              styles.sendButton,
              (!inputText.trim() || isLoading) && styles.sendButtonDisabled,
            ]}
          >
            <Text style={styles.sendButtonText}>Kirim</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F9FAFB' },
  flex: { flex: 1 },
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#111827' },
  settingsBtn: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  settingsBtnText: { fontSize: 13, fontWeight: '600', color: '#374151' },
  modelSelector: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  modelPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  modelPillActive: { backgroundColor: '#2563EB', borderColor: '#2563EB' },
  modelPillText: { fontSize: 12, fontWeight: '600', color: '#4B5563' },
  modelPillTextActive: { color: '#FFFFFF' },
  listContent: { padding: 16, paddingBottom: 24, flexGrow: 1 },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 80,
  },
  emptyText: { color: '#9CA3AF', fontSize: 14 },
  bubbleContainer: { marginBottom: 14, maxWidth: '85%' },
  userContainer: { alignSelf: 'flex-end' },
  aiContainer: { alignSelf: 'flex-start' },
  modelBadge: {
    fontSize: 11,
    color: '#6B7280',
    marginBottom: 4,
    marginLeft: 4,
    fontWeight: '500',
  },
  bubble: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 16 },
  userBubble: { backgroundColor: '#2563EB', borderBottomRightRadius: 4 },
  aiBubble: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  messageText: { fontSize: 15, lineHeight: 21 },
  userText: { color: '#FFFFFF' },
  aiText: { color: '#1F2937' },
  loadingBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  loadingText: { fontSize: 13, color: '#6B7280' },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    gap: 8,
  },
  textInput: {
    flex: 1,
    minHeight: 42,
    maxHeight: 120,
    backgroundColor: '#F3F4F6',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
    fontSize: 15,
    color: '#111827',
  },
  sendButton: {
    backgroundColor: '#2563EB',
    borderRadius: 20,
    paddingHorizontal: 18,
    height: 42,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: { backgroundColor: '#93C5FD' },
  sendButtonText: { color: '#FFFFFF', fontWeight: '600', fontSize: 15 },
});
