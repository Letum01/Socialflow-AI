-- Migration 009: Campaign Management schema
-- Bảng campaigns (chiến dịch), campaign_posts (liên kết chiến dịch với bài viết)

-- Bảng campaigns: lưu thông tin chiến dịch quảng bá
CREATE TABLE campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL, -- Tên chiến dịch (ví dụ: "Giáng sinh 2024 - Giảm giá giày dép")
  description TEXT, -- Mô tả chiến dịch
  goal TEXT, -- Mục tiêu chiến dịch (ví dụ: "Tăng doanh số 20%", "Thương hiệu nhận diện")
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'planning', 'active', 'paused', 'completed', 'cancelled')),
  start_date TIMESTAMP WITH TIME ZONE, -- Ngày bắt đầu chiến dịch
  end_date TIMESTAMP WITH TIME ZONE, -- Ngày kết thúc chiến dịch
  budget_amount NUMERIC, -- Ngân sách chiến dịch (tùy chọn)
  budget_currency TEXT DEFAULT 'VND', -- Đơn vị tiền tệ
  ai_planned BOOLEAN NOT NULL DEFAULT false, -- Có được AI lên kế hoạch không
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bảng campaign_posts: liên kết bài viết với chiến dịch
CREATE TABLE campaign_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  position INTEGER NOT NULL DEFAULT 0, -- Thứ tự bài viết trong chiến dịch
  assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (campaign_id, post_id)
);

-- Index
CREATE INDEX idx_campaigns_workspace_id ON campaigns(workspace_id);
CREATE INDEX idx_campaigns_status ON campaigns(status);
CREATE INDEX idx_campaigns_user_id ON campaigns(user_id);
CREATE INDEX idx_campaign_posts_campaign_id ON campaign_posts(campaign_id);
CREATE INDEX idx_campaign_posts_post_id ON campaign_posts(post_id);

-- Trigger cập nhật updated_at
CREATE TRIGGER update_campaigns_updated_at
  BEFORE UPDATE ON campaigns FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_campaign_posts_updated_at
  BEFORE UPDATE ON campaign_posts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();