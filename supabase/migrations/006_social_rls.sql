-- Migration 006: Social RLS Policies

-- Bật RLS cho social_accounts
ALTER TABLE social_accounts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Workspace members can view social accounts" ON social_accounts
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM workspace_members
      WHERE workspace_members.workspace_id = social_accounts.workspace_id
      AND workspace_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Admin can manage social accounts" ON social_accounts
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM workspace_members
      WHERE workspace_members.workspace_id = social_accounts.workspace_id
      AND workspace_members.user_id = auth.uid()
      AND workspace_members.role IN ('owner', 'admin')
    )
  );

-- Bật RLS cho social_credentials (chỉ backend/service role truy cập)
ALTER TABLE social_credentials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role can access credentials" ON social_credentials
  FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

-- Bật RLS cho posts
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Workspace members can view posts" ON posts
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM workspace_members
      WHERE workspace_members.workspace_id = posts.workspace_id
      AND workspace_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Workspace members can create posts" ON posts
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM workspace_members
      WHERE workspace_members.workspace_id = posts.workspace_id
      AND workspace_members.user_id = auth.uid()
      AND workspace_members.role IN ('owner', 'admin', 'editor')
    )
  );

CREATE POLICY "Workspace members can update posts" ON posts
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM workspace_members
      WHERE workspace_members.workspace_id = posts.workspace_id
      AND workspace_members.user_id = auth.uid()
      AND workspace_members.role IN ('owner', 'admin', 'editor')
    )
  );

CREATE POLICY "Workspace members can delete posts" ON posts
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM workspace_members
      WHERE workspace_members.workspace_id = posts.workspace_id
      AND workspace_members.user_id = auth.uid()
      AND workspace_members.role = 'owner'
    )
  );

-- Bật RLS cho post_targets
ALTER TABLE post_targets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Workspace members can view post targets" ON post_targets
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM posts
      JOIN workspace_members ON workspace_members.workspace_id = posts.workspace_id
      WHERE posts.id = post_targets.post_id
      AND workspace_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Workspace members can manage post targets" ON post_targets
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM posts
      JOIN workspace_members ON workspace_members.workspace_id = posts.workspace_id
      WHERE posts.id = post_targets.post_id
      AND workspace_members.user_id = auth.uid()
      AND workspace_members.role IN ('owner', 'admin', 'editor')
    )
  );

-- Bật RLS cho publish_jobs
ALTER TABLE publish_jobs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Workspace members can view publish jobs" ON publish_jobs
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM post_targets
      JOIN posts ON posts.id = post_targets.post_id
      JOIN workspace_members ON workspace_members.workspace_id = posts.workspace_id
      WHERE post_targets.id = publish_jobs.post_target_id
      AND workspace_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Service role can manage publish jobs" ON publish_jobs
  FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

-- Bật RLS cho publish_attempts
ALTER TABLE publish_attempts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Workspace members can view publish attempts" ON publish_attempts
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM publish_jobs
      JOIN post_targets ON post_targets.id = publish_jobs.post_target_id
      JOIN posts ON posts.id = post_targets.post_id
      JOIN workspace_members ON workspace_members.workspace_id = posts.workspace_id
      WHERE publish_jobs.id = publish_attempts.publish_job_id
      AND workspace_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Service role can manage publish attempts" ON publish_attempts
  FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');