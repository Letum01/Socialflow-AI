-- Migration 011: Campaign RLS Policies

-- Bật RLS cho campaigns
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Workspace members can view campaigns" ON campaigns
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM workspace_members
      WHERE workspace_members.workspace_id = campaigns.workspace_id
      AND workspace_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Workspace members can manage campaigns" ON campaigns
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM workspace_members
      WHERE workspace_members.workspace_id = campaigns.workspace_id
      AND workspace_members.user_id = auth.uid()
      AND workspace_members.role IN ('owner', 'admin', 'editor')
    )
  );

-- Bật RLS cho campaign_posts
ALTER TABLE campaign_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Workspace members can view campaign posts" ON campaign_posts
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM campaigns
      JOIN workspace_members ON workspace_members.workspace_id = campaigns.workspace_id
      WHERE campaigns.id = campaign_posts.campaign_id
      AND workspace_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Workspace members can manage campaign posts" ON campaign_posts
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM campaigns
      JOIN workspace_members ON workspace_members.workspace_id = campaigns.workspace_id
      WHERE campaigns.id = campaign_posts.campaign_id
      AND workspace_members.user_id = auth.uid()
      AND workspace_members.role IN ('owner', 'admin', 'editor')
    )
  );