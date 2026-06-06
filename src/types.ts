export type AssistantMode = "chat" | "coding" | "study" | "content" | "business";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  audioUrl?: string; // Cache generated TTS URL for direct playing
}

export interface CustomDoc {
  id: string;
  name: string;
  content: string;
  size: number;
  uploadedAt: string;
}

export interface StoredMemory {
  id: string;
  key: string;
  value: string;
}

export interface OwnerProfile {
  name: string;
  primaryLanguage: "bn" | "en";
  focusTopics: string[];
  ownerGoals: string;
  aiAvatarUrl?: string;
  aiBodyUrl?: string;
  activeModelProvider?: "default" | "gemini" | "openrouter";
  customGeminiApiKey?: string;
  customOpenRouterApiKey?: string;
  customOpenRouterModel?: string;
}
