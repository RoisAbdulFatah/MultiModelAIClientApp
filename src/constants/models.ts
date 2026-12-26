import { AIProvider } from '../types/chat';

export interface ModelOption {
  id: string;
  label: string;
  provider: AIProvider;
}

export const AVAILABLE_MODELS: ModelOption[] = [
  { id: 'gpt-4o', label: 'GPT-4o', provider: 'openai' },
  { id: 'claude-3-5-sonnet-latest', label: 'Claude 3.5 Sonnet', provider: 'anthropic' },
  { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash', provider: 'google' },
];

export interface ProviderMeta {
  provider: AIProvider;
  name: string;
  description: string;
  placeholder: string;
  keyPrefixHint: string;
}

export const PROVIDERS_META: ProviderMeta[] = [
  {
    provider: 'openai',
    name: 'OpenAI (ChatGPT)',
    description: 'Digunakan untuk model GPT-4o dan lini OpenAI lainnya.',
    placeholder: 'sk-...',
    keyPrefixHint: 'Dimulai dengan sk-',
  },
  {
    provider: 'anthropic',
    name: 'Anthropic (Claude)',
    description: 'Digunakan untuk model Claude 3.5 Sonnet.',
    placeholder: 'sk-ant-...',
    keyPrefixHint: 'Dimulai dengan sk-ant-',
  },
  {
    provider: 'google',
    name: 'Google AI (Gemini)',
    description: 'Digunakan untuk model Gemini 2.5 Flash.',
    placeholder: 'AIza...',
    keyPrefixHint: 'Dimulai dengan AIza',
  },
];
