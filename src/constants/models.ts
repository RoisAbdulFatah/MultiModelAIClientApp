import { AIProvider } from '../types/chat';

export interface ModelOption {
  id: string;
  label: string;
  provider: AIProvider;
}

export const AVAILABLE_MODELS: ModelOption[] = [
  { id: 'gemini-3.5-flash', label: 'Gemini 3.5 Flash', provider: 'google' },
  { id: 'gemini-flash-latest', label: 'Gemini Flash Latest', provider: 'google' },
  { id: 'gpt-5.4-mini', label: 'GPT-5.4 Mini', provider: 'openai' },
  { id: 'claude-sonnet-4-6', label: 'Claude Sonnet 4.6', provider: 'anthropic' },
];

export interface ProviderMeta {
  provider: AIProvider;
  name: string;
  description: string;
  placeholder: string;
  keyPrefixHint: string;
  defaultModelId: string;
}

export const PROVIDERS_META: ProviderMeta[] = [
  {
    provider: 'google',
    name: 'Google AI (Gemini)',
    description: 'Digunakan untuk model Gemini 3.5 Flash & Gemini Flash Latest.',
    placeholder: 'AIza...',
    keyPrefixHint: 'Dimulai dengan AIza',
    defaultModelId: 'gemini-3.5-flash',
  },
  {
    provider: 'openai',
    name: 'OpenAI (ChatGPT)',
    description: 'Digunakan untuk model GPT-5.4 Mini dan lini OpenAI lainnya.',
    placeholder: 'sk-...',
    keyPrefixHint: 'Dimulai dengan sk-',
    defaultModelId: 'gpt-5.4-mini',
  },
  {
    provider: 'anthropic',
    name: 'Anthropic (Claude)',
    description: 'Digunakan untuk model Claude Sonnet 4.6 dan lini Claude lainnya.',
    placeholder: 'sk-ant-...',
    keyPrefixHint: 'Dimulai dengan sk-ant-',
    defaultModelId: 'claude-sonnet-4-6',
  },
];
