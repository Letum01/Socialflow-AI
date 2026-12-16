-- Migration 005: Social Account & Post schema
-- Bảng social_accounts, social_credentials, posts, post_targets, publish_jobs, publish_attempts

-- Bảng social_accounts: tài khoản mạng xã hội đã kết nối
CREATE TABLE social_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  platform TEXT NOT NULL CHECK (platform IN ('facebook', 'instagram', 'threads')),
  account_id TEXT NOT NULL, -- ID trên nền tảng (ví dụ: Threads user ID)
  username TEXT NOT NULL,
  display_name TEXT,
  avatar_url TEXT,
  profile_url TEXT,
  access_token_encrypted TEXT NOT NULL, -- Token đã mã hóa
  token_expires_at TIMESTAMP WITH TIME ZONE, -- Hết hạn token
  scopes TEXT[], -- Quyền API đã cấp
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (platform, account_id)
);

-- Bảng social_credentials: lưu thông tin xác thực bảo mật (chỉ backend truy cập)
CREATE TABLE social_credentials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  social_account_id UUID NOT NULL REFERENCES social_accounts(id) ON DELETE CASCADE,
  app_id TEXT NOT NULL, -- Meta App ID
  app_secret_encrypted TEXT NOT NULL, -- App Secret đã mã hóa
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bảng posts: bài viết (có thể chứa nhiều post targets)
CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT, -- Tiêu đề bài viết (dùng cho nội bộ)
  content TEXT, -- Nội dung chung
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending_approval', 'approved', 'scheduled', 'publishing', 'published', 'failed', 'retrying', 'cancelled', 'needs_action')),
  scheduled_at TIMESTAMP WITH TIME ZONE, -- Thời gian đăng dự kiến
  published_at TIMESTAMP WITH TIME ZONE, -- Thời gian thực sự đăng
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bảng post_targets: mỗi bài viết có thể đăng lên nhiều tài khoản/nền tảng
CREATE TABLE post_targets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  social_account_id UUID NOT NULL REFERENCES social_accounts(id) ON DELETE CASCADE,
  platform TEXT NOT NULL CHECK (platform IN ('facebook', 'instagram', 'threads')),
  caption TEXT NOT NULL, -- Caption riêng cho từng nền tảng
  media_ids UUID[], -- Danh sách media_asset_id
  scheduled_time TIMESTAMP WITH TIME ZONE,
  publish_status TEXT NOT NULL DEFAULT 'pending' CHECK (publish_status IN ('pending', 'publishing', 'published', 'failed', 'cancelled', 'needs_action')),
  remote_post_id TEXT, -- ID bài viết trên nền tảng (ví dụ: Threads post ID)
  error_message TEXT, -- Thông báo lỗi nếu đăng thất bại
  published_time TIMESTAMP WITH TIME ZONE,
  retry_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bảng publish_jobs: công việc đăng bài (dùng cho automation engine)
CREATE TABLE publish_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_target_id UUID NOT NULL REFERENCES post_targets(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'claimed', 'processing', 'completed', 'failed', 'retrying', 'cancelled')),
  scheduled_time TIMESTAMP WITH TIME ZONE NOT NULL,
  claimed_at TIMESTAMP WITH TIME ZONE, -- Thời điểm worker claim job
  claimed_by TEXT, -- ID worker claim job
  max_retries INTEGER NOT NULL DEFAULT 3,
  retry_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bảng publish_attempts: lịch sử từng lần attempts đăng
CREATE TABLE publish_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  publish_job_id UUID NOT NULL REFERENCES publish_jobs(id) ON DELETE CASCADE,
  attempt_number INTEGER NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('success', 'failed')),
  response_code INTEGER, -- HTTP status code
  response_body TEXT, -- Phản hồi từ API
  error_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index
CREATE INDEX idx_social_accounts_workspace_id ON social_accounts(workspace_id);
CREATE INDEX idx_social_accounts_platform ON social_accounts(platform);
CREATE INDEX idx_posts_workspace_id ON posts(workspace_id);
CREATE INDEX idx_posts_status ON posts(status);
CREATE INDEX idx_posts_scheduled_at ON posts(scheduled_at);
CREATE INDEX idx_post_targets_post_id ON post_targets(post_id);
CREATE INDEX idx_post_targets_social_account_id ON post_targets(social_account_id);
CREATE INDEX idx_post_targets_publish_status ON post_targets(publish_status);
CREATE INDEX idx_publish_jobs_status ON publish_jobs(status);
CREATE INDEX idx_publish_jobs_scheduled_time ON publish_jobs(scheduled_time);
CREATE INDEX idx_publish_attempts_job_id ON publish_attempts(publish_job_id);

-- Trigger cập nhật updated_at
CREATE TRIGGER update_social_accounts_updated_at
  BEFORE UPDATE ON social_accounts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_social_credentials_updated_at
  BEFORE UPDATE ON social_credentials FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_posts_updated_at
  BEFORE UPDATE ON posts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_post_targets_updated_at
  BEFORE UPDATE ON post_targets FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_publish_jobs_updated_at
  BEFORE UPDATE ON publish_jobs FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();