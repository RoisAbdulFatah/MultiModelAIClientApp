import * as SecureStore from 'expo-secure-store';
import { AIProvider } from '../types/chat';

const keyName = (provider: AIProvider) => `api_key_${provider}`;

export async function saveApiKey(provider: AIProvider, key: string): Promise<void> {
  const trimmed = key.trim();
  if (!trimmed) {
    throw new Error('API Key tidak boleh kosong.');
  }
  await SecureStore.setItemAsync(keyName(provider), trimmed);
}

export async function getApiKey(provider: AIProvider): Promise<string | null> {
  return await SecureStore.getItemAsync(keyName(provider));
}

export async function deleteApiKey(provider: AIProvider): Promise<void> {
  await SecureStore.deleteItemAsync(keyName(provider));
}

export async function getSavedProvidersStatus(): Promise<Record<AIProvider, boolean>> {
  const [openai, anthropic, google] = await Promise.all([
    getApiKey('openai'),
    getApiKey('anthropic'),
    getApiKey('google'),
  ]);

  return {
    openai: Boolean(openai && openai.length > 0),
    anthropic: Boolean(anthropic && anthropic.length > 0),
    google: Boolean(google && google.length > 0),
  };
}
