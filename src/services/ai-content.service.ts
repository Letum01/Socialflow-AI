"use server";

import { createClientServer } from "@/lib/supabase/server";
import { createAIProvider } from "@/integrations/ai/gemini.adapter";
import {
  generateContentSchema,
  batchGenerateContentSchema,
  createPromptTemplateSchema,
  updatePromptTemplateSchema,
  type GenerateContentInput,
  type BatchGenerateContentInput,
  type CreatePromptTemplateInput,
  type UpdatePromptTemplateInput,
} from "@/validators/ai.schema";
import { AIContentType, AITone } from "@/types/ai";

export async function generateContent(data: GenerateContentInput & {
  workspaceId: string;
  userId: string;
}) {
  const validated = generateContentSchema.parse(data);
  const supabase = await createClientServer();

  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", data.workspaceId)
    .eq("user_id", data.userId)
    .single();

  if (memberError || !member) {
    return { error: "Không có quyền truy cập workspace này" };
  }

  if (!["owner", "admin", "editor"].includes(member.role)) {
    return { error: "Chỉ owner, admin hoặc editor mới được sinh nội dung AI" };
  }

  const { data: generated, error: insertError } = await supabase
    .from("generated_content")
    .insert({
      workspace_id: data.workspaceId,
      user_id: data.userId,
      provider: "gemini",
      content_type: validated.contentType,
      prompt: validated.prompt,
      status: "generating",
      tone: validated.tone ?? null,
      language: validated.language ?? "vi",
      tokens_used: null,
      product_id: validated.productId ?? null,
      category_id: validated.categoryId ?? null,
      media_ids: validated.mediaIds ?? null,
      error_message: null,
    })
    .select()
    .single();

  if (insertError) return { error: insertError.message };

  try {
    const provider = createAIProvider("gemini");

    const result = await provider.generateContent({
      provider: "gemini",
      contentType: validated.contentType as AIContentType,
      prompt: validated.prompt,
      tone: validated.tone ?? undefined,
      language: validated.language ?? "vi",
      maxTokens: validated.maxTokens,
      temperature: validated.temperature,
      workspaceId: data.workspaceId,
      userId: data.userId,
      productId: validated.productId,
      categoryId: validated.categoryId,
      mediaIds: validated.mediaIds,
      context: validated.context,
    });

    if (!result.success) {
      await supabase
        .from("generated_content")
        .update({ status: "failed", error_message: result.error })
        .eq("id", generated.id);

      return { error: result.error || "Sinh nội dung AI thất bại" };
    }

    const { data: updated, error: updateError } = await supabase
      .from("generated_content")
      .update({
        status: "completed",
        generated_content: result.content ?? null,
        structured_output: result.structuredOutput ?? null,
        tokens_used: result.tokensUsed ?? null,
        error_message: null,
      })
      .eq("id", generated.id)
      .select()
      .single();

    if (updateError) return { error: updateError.message };

    return { generatedContent: updated, error: null };
  } catch (error) {
    await supabase
      .from("generated_content")
      .update({ status: "failed", error_message: error instanceof Error ? error.message : "Lỗi không xác định" })
      .eq("id", generated.id);

    return { error: error instanceof Error ? error.message : "Lỗi không xác định" };
  }
}

export async function getGeneratedContent(workspaceId: string, userId: string) {
  const supabase = await createClientServer();

  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", workspaceId)
    .eq("user_id", userId)
    .single();

  if (memberError || !member) {
    return { error: "Không có quyền truy cập workspace này" };
  }

  const { data, error } = await supabase
    .from("generated_content")
    .select("*")
    .eq("workspace_id", workspaceId)
    .order("created_at", { ascending: false });

  if (error) return { error: error.message };

  return { generatedContent: data || [], error: null };
}

export async function getGeneratedContentById(
  generatedContentId: string,
  userId: string
) {
  const supabase = await createClientServer();

  const { data: content, error } = await supabase
    .from("generated_content")
    .select("*")
    .eq("id", generatedContentId)
    .single();

  if (error || !content) {
    return { error: "Không tìm thấy nội dung AI" };
  }

  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", content.workspace_id)
    .eq("user_id", userId)
    .single();

  if (memberError || !member) {
    return { error: "Không có quyền truy cập nội dung này" };
  }

  return { generatedContent: content, error: null };
}

export async function updateGeneratedContent(
  generatedContentId: string,
  userId: string,
  data: {
    generatedContent?: string;
    status?: "idle" | "generating" | "completed" | "failed" | "reviewing";
    tone?: AITone | null;
    language?: string | null;
    errorMessage?: string | null;
  }
) {
  const supabase = await createClientServer();

  const { data: content } = await supabase
    .from("generated_content")
    .select("workspace_id")
    .eq("id", generatedContentId)
    .single();

  if (!content) {
    return { error: "Không tìm thấy nội dung AI" };
  }

  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", content.workspace_id)
    .eq("user_id", userId)
    .single();

  if (memberError || !member) {
    return { error: "Không có quyền truy cập nội dung này" };
  }

  if (!["owner", "admin", "editor"].includes(member.role)) {
    return { error: "Chỉ owner, admin hoặc editor mới được cập nhật nội dung AI" };
  }

  const { data: updated, error } = await supabase
    .from("generated_content")
    .update({
      generated_content: data.generatedContent ?? undefined,
      status: data.status ?? undefined,
      tone: data.tone ?? undefined,
      language: data.language ?? undefined,
      error_message: data.errorMessage ?? undefined,
    })
    .eq("id", generatedContentId)
    .select()
    .single();

  if (error) return { error: error.message };

  return { generatedContent: updated, error: null };
}

export async function deleteGeneratedContent(
  generatedContentId: string,
  userId: string
) {
  const supabase = await createClientServer();

  const { data: content } = await supabase
    .from("generated_content")
    .select("workspace_id")
    .eq("id", generatedContentId)
    .single();

  if (!content) {
    return { error: "Không tìm thấy nội dung AI" };
  }

  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", content.workspace_id)
    .eq("user_id", userId)
    .single();

  if (memberError || !member || member.role !== "owner") {
    return { error: "Chỉ owner workspace mới được xóa nội dung AI" };
  }

  const { error } = await supabase.from("generated_content").delete().eq("id", generatedContentId);
  if (error) return { error: error.message };

  return { success: true };
}

export async function createPromptTemplate(
  data: CreatePromptTemplateInput & { workspaceId: string; userId: string }
) {
  const validated = createPromptTemplateSchema.parse(data);
  const supabase = await createClientServer();

  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", data.workspaceId)
    .eq("user_id", data.userId)
    .single();

  if (memberError || !member) {
    return { error: "Không có quyền truy cập workspace này" };
  }

  if (!["owner", "admin", "editor"].includes(member.role)) {
    return { error: "Chỉ owner, admin hoặc editor mới được tạo mẫu prompt" };
  }

  if (validated.isDefault) {
    await supabase
      .from("prompt_templates")
      .update({ is_default: false })
      .eq("workspace_id", data.workspaceId);
  }

  const { data: template, error } = await supabase
    .from("prompt_templates")
    .insert({
      workspace_id: data.workspaceId,
      name: validated.name,
      content_type: validated.contentType,
      template: validated.template,
      variables: validated.variables ?? [],
      tone: validated.tone ?? null,
      language: validated.language ?? null,
      is_default: validated.isDefault ?? false,
    })
    .select()
    .single();

  if (error) return { error: error.message };

  return { promptTemplate: template, error: null };
}

export async function getPromptTemplates(workspaceId: string, userId: string) {
  const supabase = await createClientServer();

  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", workspaceId)
    .eq("user_id", userId)
    .single();

  if (memberError || !member) {
    return { error: "Không có quyền truy cập workspace này" };
  }

  const { data, error } = await supabase
    .from("prompt_templates")
    .select("*")
    .eq("workspace_id", workspaceId)
    .order("is_default", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) return { error: error.message };

  return { promptTemplates: data || [], error: null };
}

export async function updatePromptTemplate(
  templateId: string,
  userId: string,
  data: UpdatePromptTemplateInput & { workspaceId: string }
) {
  const validated = updatePromptTemplateSchema.parse(data);
  const supabase = await createClientServer();

  const { data: template } = await supabase
    .from("prompt_templates")
    .select("workspace_id")
    .eq("id", templateId)
    .single();

  if (!template) {
    return { error: "Không tìm thấy mẫu prompt" };
  }

  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", template.workspace_id)
    .eq("user_id", userId)
    .single();

  if (memberError || !member) {
    return { error: "Không có quyền truy cập mẫu prompt này" };
  }

  if (!["owner", "admin", "editor"].includes(member.role)) {
    return { error: "Chỉ owner, admin hoặc editor mới được cập nhật mẫu prompt" };
  }

  if (validated.isDefault === true) {
    await supabase
      .from("prompt_templates")
      .update({ is_default: false })
      .eq("workspace_id", template.workspace_id)
      .neq("id", templateId);
  }

  const { data: updated, error } = await supabase
    .from("prompt_templates")
    .update(validated)
    .eq("id", templateId)
    .select()
    .single();

  if (error) return { error: error.message };

  return { promptTemplate: updated, error: null };
}

export async function deletePromptTemplate(templateId: string, userId: string) {
  const supabase = await createClientServer();

  const { data: template } = await supabase
    .from("prompt_templates")
    .select("workspace_id")
    .eq("id", templateId)
    .single();

  if (!template) {
    return { error: "Không tìm thấy mẫu prompt" };
  }

  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", template.workspace_id)
    .eq("user_id", userId)
    .single();

  if (memberError || !member || member.role !== "owner") {
    return { error: "Chỉ owner workspace mới được xóa mẫu prompt" };
  }

  const { error } = await supabase.from("prompt_templates").delete().eq("id", templateId);
  if (error) return { error: error.message };

  return { success: true };
}

export async function batchGenerateContent(data: BatchGenerateContentInput & {
  workspaceId: string;
  userId: string;
}) {
  const validated = batchGenerateContentSchema.parse(data);
  const supabase = await createClientServer();

  const { data: member, error: memberError } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", data.workspaceId)
    .eq("user_id", data.userId)
    .single();

  if (memberError || !member) {
    return { error: "Không có quyền truy cập workspace này" };
  }

  if (!["owner", "admin", "editor"].includes(member.role)) {
    return { error: "Chỉ owner, admin hoặc editor mới được sinh nội dung batch" };
  }

  const provider = createAIProvider("gemini");
  const results: Array<{
    index: number;
    success: boolean;
    content?: string;
    structuredOutput?: Record<string, unknown> | null;
    error?: string;
  }> = [];
  let totalTokens = 0;

  for (let i = 0; i < validated.items.length; i++) {
    const item = validated.items[i];

    try {
      const result = await provider.generateContent({
        provider: "gemini",
        contentType: validated.contentType as AIContentType,
        prompt: item.prompt,
        tone: item.tone ?? undefined,
        language: item.language ?? "vi",
        workspaceId: data.workspaceId,
        userId: data.userId,
        productId: item.productId,
        categoryId: item.categoryId,
        mediaIds: item.mediaIds,
      });

      if (result.success) {
        await supabase.from("generated_content").insert({
          workspace_id: data.workspaceId,
          user_id: data.userId,
          provider: "gemini",
          content_type: validated.contentType,
          prompt: item.prompt,
          generated_content: result.content ?? null,
          structured_output: result.structuredOutput ?? null,
          status: "completed",
          tone: item.tone ?? null,
          language: item.language ?? "vi",
          tokens_used: result.tokensUsed ?? null,
          product_id: item.productId ?? null,
          category_id: item.categoryId ?? null,
          media_ids: item.mediaIds ?? null,
          error_message: null,
        });

        totalTokens += result.tokensUsed ?? 0;

        results.push({
          index: i,
          success: true,
          content: result.content ?? undefined,
          structuredOutput: result.structuredOutput ?? undefined,
        });
      } else {
        results.push({
          index: i,
          success: false,
          error: result.error || "Sinh nội dung thất bại",
        });
      }
    } catch (error) {
      results.push({
        index: i,
        success: false,
        error: error instanceof Error ? error.message : "Lỗi không xác định",
      });
    }
  }

  return {
    results,
    success: results.some((r) => r.success),
    totalTokens,
    error: null,
  };
}
