-- Migration 010: Analytics, Notification và Activity Log schema
-- Bảng post_analytics (thống kê bài viết), notifications (thông báo), activity_logs (nhật ký hoạt động)

-- Bảng post_analytics: lưu số liệu tương tác của từng bài đăng trên nền tảng
CREATE TABLE post_analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  post_target_id UUID NOT NULL REFERENCES post_targets(id) ON DELETE CASCADE,
  platform TEXT NOT NULL CHECK (platform IN ('facebook', 'instagram', 'threads')),
  remote_post_id TEXT, -- ID bài viết trên nền tảng
  impressions INTEGER DEFAULT 0, -- Lượt xem
  reach INTEGER DEFAULT 0, -- Lượt tiếp cận
  engagement INTEGER DEFAULT 0, -- Tương tác tổng hợp
  likes INTEGER DEFAULT 0,
  comments INTEGER DEFAULT 0,
  shares INTEGER DEFAULT 0,
  saves INTEGER DEFAULT 0,
  clicks INTEGER DEFAULT 0,
  collected_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(), -- Thời điểm thu thập
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bảng notifications: thông báo trong hệ thống
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('publish_success', 'publish_failed', 'approval_needed', 'approval_done', 'campaign_started', 'campaign_ended', 'system', 'reminder')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT false,
  related_post_id UUID REFERENCES posts(id) ON DELETE SET NULL,
  related_campaign_id UUID REFERENCES campaigns(id) ON DELETE SET NULL,
  action_url TEXT, -- URL xử lý khi nhấn thông báo
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bảng activity_logs: nhật ký hành động của người dùng
CREATE TABLE activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  action TEXT NOT NULL, -- Ví dụ: 'create_post', 'approve_post', 'publish_post', 'connect_account'
  entity_type TEXT, -- Loại thực thể: 'post', 'campaign', 'social_account', etc.
  entity_id UUID, -- ID thực thể liên quan
  metadata JSONB, -- Thông tin chi tiết hành động (JSON)
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index
CREATE INDEX idx_post_analytics_workspace_id ON post_analytics(workspace_id);
CREATE INDEX idx_post_analytics_post_target_id ON post_analytics(post_target_id);
CREATE INDEX idx_post_analytics_platform ON post_analytics(platform);
CREATE INDEX idx_post_analytics_collected_at ON post_analytics(collected_at);

CREATE INDEX idx_notifications_workspace_id ON notifications(workspace_id);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at);

CREATE INDEX idx_activity_logs_workspace_id ON activity_logs(workspace_id);
CREATE INDEX idx_activity_logs_user_id ON activity_logs(user_id);
CREATE INDEX idx_activity_logs_action ON activity_logs(action);
CREATE INDEX idx_activity_logs_created_at ON activity_logs(created_at);

-- Trigger cập nhật updated_at
CREATE TRIGGER update_post_analytics_updated_at
  BEFORE UPDATE ON post_analytics FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();