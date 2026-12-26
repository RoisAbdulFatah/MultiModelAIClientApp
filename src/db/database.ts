import * as SQLite from 'expo-sqlite';
import { AIProvider, Message, Thread } from '../types/chat';

const db = SQLite.openDatabaseSync('ai_client.db');

export function initDatabase(): void {
  db.execSync(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS threads (
      id TEXT PRIMARY KEY NOT NULL,
      title TEXT NOT NULL,
      updatedAt INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY NOT NULL,
      threadId TEXT NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      model TEXT NOT NULL,
      createdAt INTEGER NOT NULL,
      FOREIGN KEY (threadId) REFERENCES threads(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );
  `);
}

export function createThread(title = 'Percakapan Baru'): Thread {
  const thread: Thread = {
    id: `thread_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    title,
    updatedAt: Date.now(),
  };

  db.runSync(
    'INSERT INTO threads (id, title, updatedAt) VALUES (?, ?, ?)',
    [thread.id, thread.title, thread.updatedAt]
  );

  return thread;
}

export function ensureThreadExists(threadId: string, title = 'Percakapan Baru'): void {
  db.runSync(
    'INSERT OR IGNORE INTO threads (id, title, updatedAt) VALUES (?, ?, ?)',
    [threadId, title, Date.now()]
  );
}

export function getThreads(): Thread[] {
  return db.getAllSync<Thread>('SELECT * FROM threads ORDER BY updatedAt DESC');
}

export function updateThreadTitle(threadId: string, title: string): void {
  db.runSync(
    'UPDATE threads SET title = ?, updatedAt = ? WHERE id = ?',
    [title, Date.now(), threadId]
  );
}

export function deleteThread(threadId: string): void {
  db.runSync('DELETE FROM threads WHERE id = ?', [threadId]);
}

export function saveMessage(msg: Message): void {
  ensureThreadExists(msg.threadId);
  db.runSync(
    'INSERT INTO messages (id, threadId, role, content, model, createdAt) VALUES (?, ?, ?, ?, ?, ?)',
    [msg.id, msg.threadId, msg.role, msg.content, msg.model, msg.createdAt]
  );
  db.runSync('UPDATE threads SET updatedAt = ? WHERE id = ?', [msg.createdAt, msg.threadId]);
}

export function getMessagesByThread(threadId: string): Message[] {
  return db.getAllSync<Message>(
    'SELECT * FROM messages WHERE threadId = ? ORDER BY createdAt ASC',
    [threadId]
  );
}

export function setCustomModelId(provider: AIProvider, modelId: string): void {
  const trimmed = modelId.trim();
  const key = `custom_model_${provider}`;
  if (!trimmed) {
    db.runSync('DELETE FROM app_settings WHERE key = ?', [key]);
    return;
  }
  db.runSync(
    'INSERT OR REPLACE INTO app_settings (key, value) VALUES (?, ?)',
    [key, trimmed]
  );
}

export function getCustomModelIds(): Partial<Record<AIProvider, string>> {
  const rows = db.getAllSync<{ key: string; value: string }>(
    "SELECT key, value FROM app_settings WHERE key LIKE 'custom_model_%'"
  );
  const result: Partial<Record<AIProvider, string>> = {};
  for (const row of rows) {
    const provider = row.key.replace('custom_model_', '') as AIProvider;
    if (provider === 'openai' || provider === 'anthropic' || provider === 'google') {
      result[provider] = row.value;
    }
  }
  return result;
}
