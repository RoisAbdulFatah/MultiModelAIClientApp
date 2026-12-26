import React, { useEffect, useState, useCallback } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import ChatScreen from './src/screens/ChatScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import ThreadsModal from './src/components/ThreadsModal';
import {
  createThread,
  deleteThread,
  getThreads,
  initDatabase,
} from './src/db/database';
import { Thread } from './src/types/chat';

type ScreenName = 'chat' | 'settings';

export default function App() {
  const [screen, setScreen] = useState<ScreenName>('chat');
  const [threads, setThreads] = useState<Thread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string>('');
  const [threadsModalVisible, setThreadsModalVisible] = useState(false);

  const refreshThreads = useCallback(() => {
    const existing = getThreads();
    setThreads(existing);
    return existing;
  }, []);

  useEffect(() => {
    initDatabase();
    const existing = getThreads();
    if (existing.length > 0) {
      setThreads(existing);
      setActiveThreadId(existing[0].id);
    } else {
      const initialThread = createThread('Percakapan Baru');
      setThreads([initialThread]);
      setActiveThreadId(initialThread.id);
    }
  }, []);

  const handleCreateThread = () => {
    const newThread = createThread('Percakapan Baru');
    refreshThreads();
    setActiveThreadId(newThread.id);
    setThreadsModalVisible(false);
  };

  const handleSelectThread = (threadId: string) => {
    setActiveThreadId(threadId);
    setThreadsModalVisible(false);
  };

  const handleDeleteThread = (threadId: string) => {
    deleteThread(threadId);
    const remaining = refreshThreads();
    if (threadId === activeThreadId) {
      if (remaining.length > 0) {
        setActiveThreadId(remaining[0].id);
      } else {
        const fresh = createThread('Percakapan Baru');
        refreshThreads();
        setActiveThreadId(fresh.id);
      }
    }
  };

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {screen === 'settings' ? (
        <SettingsScreen onBack={() => setScreen('chat')} />
      ) : (
        activeThreadId !== '' && (
          <ChatScreen
            threadId={activeThreadId}
            onOpenSettings={() => setScreen('settings')}
            onOpenThreads={() => {
              refreshThreads();
              setThreadsModalVisible(true);
            }}
            onThreadUpdated={refreshThreads}
          />
        )
      )}

      <ThreadsModal
        visible={threadsModalVisible}
        threads={threads}
        activeThreadId={activeThreadId}
        onSelectThread={handleSelectThread}
        onCreateThread={handleCreateThread}
        onDeleteThread={handleDeleteThread}
        onClose={() => setThreadsModalVisible(false)}
      />
    </SafeAreaProvider>
  );
}
