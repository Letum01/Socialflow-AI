-- Migration 007: AI Content Studio schema
-- Bảng prompt_templates (mẫu câu lệnh AI) và generated_content (nội dung AI đã sinh)

-- Bảng prompt_templates: lưu các mẫu prompt sẵn có cho từng workspace
CREATE TABLE prompt_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  name TEXT NOT NULL, -- Tên mẫu câu (ví dụ: "Viết caption quảng cáo giày dép")
  content_type TEXT NOT NULL CHECK (content_type IN ('caption', 'product_description', 'ad_copy', 'post_idea', 'hashtags', 'rewrite')),
  template TEXT NOT NULL, -- Nội dung mẫu câu (có thể chứa biến như {{product_name}})
  variables TEXT[] DEFAULT '{}', -- Danh sách biến trong template (ví dụ: ['product_name', 'price'])
  tone TEXT CHECK (tone IN ('professional', 'friendly', 'energetic', 'luxury', 'casual', 'persuasive')),
  language TEXT DEFAULT 'vi',
  is_default BOOLEAN NOT NULL DEFAULT false, -- Mẫu mặc định của hệ thống/workspace
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bảng generated_content: lưu nội dung AI đã sinh cho từng bài viết
CREATE TABLE generated_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  provider TEXT NOT NULL DEFAULT 'gemini' CHECK (provider IN ('gemini')),
  content_type TEXT NOT NULL CHECK (content_type IN ('caption', 'product_description', 'ad_copy', 'post_idea', 'hashtags', 'rewrite')),
  prompt TEXT NOT NULL, -- Prompt thực tế gửi đến AI
  generated_content TEXT, -- Nội dung AI trả về (trường hợp thành công)
  structured_output JSONB, -- Xuất có cấu trúc (JSON) nếu yêu cầu structured output
  status TEXT NOT NULL DEFAULT 'idle' CHECK (status IN ('idle', 'generating', 'completed', 'failed', 'reviewing')),
  tone TEXT CHECK (tone IN ('professional', 'friendly', 'energetic', 'luxury', 'casual', 'persuasive')),
  language TEXT DEFAULT 'vi',
  tokens_used INTEGER, -- Số token sử dụng
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  media_ids UUID[], -- Danh sách media_asset_id liên quan
  error_message TEXT, -- Thông báo lỗi nếu sinh thất bại
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index
CREATE INDEX idx_prompt_templates_workspace_id ON prompt_templates(workspace_id);
CREATE INDEX idx_prompt_templates_content_type ON prompt_templates(content_type);
CREATE INDEX idx_generated_content_workspace_id ON generated_content(workspace_id);
CREATE INDEX idx_generated_content_status ON generated_content(status);
CREATE INDEX idx_generated_content_content_type ON generated_content(content_type);
CREATE INDEX idx_generated_content_product_id ON generated_content(product_id);
CREATE INDEX idx_generated_content_category_id ON generated_content(category_id);

-- Trigger cập nhật updated_at
CREATE TRIGGER update_prompt_templates_updated_at
  BEFORE UPDATE ON prompt_templates FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_generated_content_updated_at
  BEFORE UPDATE ON generated_content FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
