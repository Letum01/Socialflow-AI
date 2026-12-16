-- Migration 012: Analytics, Notification và Activity Log RLS Policies

-- Bật RLS cho post_analytics
ALTER TABLE post_analytics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Workspace members can view post analytics" ON post_analytics
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM post_targets
      JOIN posts ON posts.id = post_targets.post_id
      JOIN workspace_members ON workspace_members.workspace_id = posts.workspace_id
      WHERE post_targets.id = post_analytics.post_target_id
      AND workspace_members.user_id = auth.uid()
    )
  );

-- Bật RLS cho notifications
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their notifications" ON notifications
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can update their notifications" ON notifications
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "Workspace members can manage notifications" ON notifications
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM workspace_members
      WHERE workspace_members.workspace_id = notifications.workspace_id
      AND workspace_members.user_id = auth.uid()
      AND workspace_members.role IN ('owner', 'admin', 'editor')
    )
  );

-- Bật RLS cho activity_logs
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Workspace members can view activity logs" ON activity_logs
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM workspace_members
      WHERE workspace_members.workspace_id = activity_logs.workspace_id
      AND workspace_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Workspace members can create activity logs" ON activity_logs
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM workspace_members
      WHERE workspace_members.workspace_id = activity_logs.workspace_id
      AND workspace_members.user_id = auth.uid()
    )
  );