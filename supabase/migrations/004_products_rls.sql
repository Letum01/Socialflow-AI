-- Migration 004: Product & Media RLS Policies

-- Bật RLS cho categories
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Workspace members can view categories" ON categories
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM workspace_members
      WHERE workspace_members.workspace_id = categories.workspace_id
      AND workspace_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Admin can manage categories" ON categories
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM workspace_members
      WHERE workspace_members.workspace_id = categories.workspace_id
      AND workspace_members.user_id = auth.uid()
      AND workspace_members.role IN ('owner', 'admin')
    )
  );

-- Bật RLS cho products
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Workspace members can view products" ON products
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM workspace_members
      WHERE workspace_members.workspace_id = products.workspace_id
      AND workspace_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Admin can manage products" ON products
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM workspace_members
      WHERE workspace_members.workspace_id = products.workspace_id
      AND workspace_members.user_id = auth.uid()
      AND workspace_members.role IN ('owner', 'admin')
    )
  );

-- Bật RLS cho product_variants
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Workspace members can view product variants" ON product_variants
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM products
      JOIN workspace_members ON workspace_members.workspace_id = products.workspace_id
      WHERE products.id = product_variants.product_id
      AND workspace_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Admin can manage product variants" ON product_variants
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM products
      JOIN workspace_members ON workspace_members.workspace_id = products.workspace_id
      WHERE products.id = product_variants.product_id
      AND workspace_members.user_id = auth.uid()
      AND workspace_members.role IN ('owner', 'admin')
    )
  );

-- Bật RLS cho media_assets
ALTER TABLE media_assets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Workspace members can view media" ON media_assets
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM workspace_members
      WHERE workspace_members.workspace_id = media_assets.workspace_id
      AND workspace_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Admin can manage media" ON media_assets
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM workspace_members
      WHERE workspace_members.workspace_id = media_assets.workspace_id
      AND workspace_members.user_id = auth.uid()
      AND workspace_members.role IN ('owner', 'admin')
    )
  );

-- Bật RLS cho product_media
ALTER TABLE product_media ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Workspace members can view product media" ON product_media
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM products
      JOIN workspace_members ON workspace_members.workspace_id = products.workspace_id
      WHERE products.id = product_media.product_id
      AND workspace_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Admin can manage product media" ON product_media
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM products
      JOIN workspace_members ON workspace_members.workspace_id = products.workspace_id
      WHERE products.id = product_media.product_id
      AND workspace_members.user_id = auth.uid()
      AND workspace_members.role IN ('owner', 'admin')
    )
  );