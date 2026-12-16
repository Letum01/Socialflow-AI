export type AIProviderName = "gemini";

export type AIContentType = "caption" | "product_description" | "ad_copy" | "post_idea" | "hashtags" | "rewrite";

export type AITone = "professional" | "friendly" | "energetic" | "luxury" | "casual" | "persuasive";

export type AIStatus = "idle" | "generating" | "completed" | "failed" | "reviewing";

export interface AIProvider {
  name: AIProviderName;
  generateContent(params: AIGenerateParams): Promise<AIGenerateResult>;
  validateContent(content: string): Promise<AIValidationResult>;
  estimateTokens(text: string): number;
}

export interface AIGenerateParams {
  provider: AIProviderName;
  contentType: AIContentType;
  prompt: string;
  tone?: AITone;
  language?: string;
  maxTokens?: number;
  temperature?: number;
  workspaceId: string;
  userId: string;
  productId?: string | null;
  categoryId?: string | null;
  mediaIds?: string[] | null;
  context?: Record<string, unknown> | null;
}

export interface AIGenerateResult {
  success: boolean;
  content?: string;
  structuredOutput?: Record<string, unknown> | null;
  tokensUsed?: number;
  error?: string;
  provider: AIProviderName;
  model: string;
}

export interface AIValidationResult {
  isValid: boolean;
  errors: string[];
  suggestions?: string[];
}

export interface PromptTemplate {
  id: string;
  workspace_id: string;
  name: string;
  content_type: AIContentType;
  template: string;
  variables: string[];
  tone?: AITone | null;
  language?: string | null;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export interface GeneratedContent {
  id: string;
  workspace_id: string;
  user_id: string;
  provider: AIProviderName;
  content_type: AIContentType;
  prompt: string;
  generated_content: string | null;
  structured_output: Record<string, unknown> | null;
  status: AIStatus;
  tone: AITone | null;
  language: string | null;
  tokens_used: number | null;
  product_id: string | null;
  category_id: string | null;
  media_ids: string[] | null;
  error_message: string | null;
  created_at: string;
  updated_at: string;
}

export interface BatchGenerateParams {
  workspaceId: string;
  userId: string;
  provider: AIProviderName;
  contentType: AIContentType;
  items: Array<{
    prompt: string;
    tone?: AITone;
    language?: string;
    productId?: string | null;
    categoryId?: string | null;
    mediaIds?: string[] | null;
  }>;
}

export interface BatchGenerateResult {
  success: boolean;
  results: Array<{
    index: number;
    success: boolean;
    content?: string;
    structuredOutput?: Record<string, unknown> | null;
    error?: string;
  }>;
  totalTokens?: number;
}
