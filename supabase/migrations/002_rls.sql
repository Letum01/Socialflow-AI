-- Migration 002: Row Level Security (RLS)
-- Cô isolates dữ liệu giữa các workspace

-- Bật RLS cho profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Policy: User có thể xem profiles của chính mình
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

-- Policy: User có thể cập nhật profiles của chính mình
CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Bật RLS cho workspaces
ALTER TABLE workspaces ENABLE ROW LEVEL SECURITY;

-- Policy: User có thể xem workspace nếu là thành viên
CREATE POLICY "Members can view workspace" ON workspaces
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM workspace_members
      WHERE workspace_members.workspace_id = workspaces.id
      AND workspace_members.user_id = auth.uid()
    )
  );

-- Policy: Chỉ owner workspace mới có thể tạo workspace
CREATE POLICY "Authenticated users can create workspace" ON workspaces
  FOR INSERT WITH CHECK (auth.uid() = owner_id);

-- Policy: Chỉ owner workspace mới có thể cập nhật workspace
CREATE POLICY "Workspace owner can update workspace" ON workspaces
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM workspace_members
      WHERE workspace_members.workspace_id = workspaces.id
      AND workspace_members.user_id = auth.uid()
      AND workspace_members.role IN ('owner', 'admin')
    )
  );

-- Policy: Chỉ owner workspace mới có thể xóa workspace
CREATE POLICY "Workspace owner can delete workspace" ON workspaces
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM workspace_members
      WHERE workspace_members.workspace_id = workspaces.id
      AND workspace_members.user_id = auth.uid()
      AND workspace_members.role = 'owner'
    )
  );

-- Bật RLS cho workspace_members
ALTER TABLE workspace_members ENABLE ROW LEVEL SECURITY;

-- Policy: Thành viên có thể xem danh sách thành viên workspace của họ
CREATE POLICY "Members can view workspace members" ON workspace_members
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM workspace_members wm2
      WHERE wm2.workspace_id = workspace_members.workspace_id
      AND wm2.user_id = auth.uid()
    )
  );

-- Policy: Owner/Admin có thể thêm thành viên mới
CREATE POLICY "Admin can insert workspace members" ON workspace_members
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM workspace_members wm2
      WHERE wm2.workspace_id = workspace_members.workspace_id
      AND wm2.user_id = auth.uid()
      AND wm2.role IN ('owner', 'admin')
    )
  );

-- Policy: Owner/Admin có thể cập nhật thành viên
CREATE POLICY "Admin can update workspace members" ON workspace_members
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM workspace_members wm2
      WHERE wm2.workspace_id = workspace_members.workspace_id
      AND wm2.user_id = auth.uid()
      AND wm2.role IN ('owner', 'admin')
    )
  );

-- Policy: Owner có thể xóa thành viên (trừ chính owner)
CREATE POLICY "Owner can delete workspace members" ON workspace_members
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM workspace_members wm2
      WHERE wm2.workspace_id = workspace_members.workspace_id
      AND wm2.user_id = auth.uid()
      AND wm2.role = 'owner'
    )
    AND workspace_members.user_id != auth.uid() -- Không xóa chính mình
  );