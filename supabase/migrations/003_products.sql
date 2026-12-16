-- Migration 003: Product & Media schema
-- Bảng categories, products, product_variants, media_assets, product_media

-- Bảng categories: danh mục sản phẩm
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  description TEXT,
  parent_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (workspace_id, slug)
);

-- Bảng products: sản phẩm
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  sku TEXT NOT NULL,
  name TEXT NOT NULL,
  brand TEXT,
  description TEXT,
  cost_price DECIMAL(12, 2), -- Giá nhập
  price DECIMAL(12, 2), -- Giá bán
  sale_price DECIMAL(12, 2), -- Giá khuyến mãi
  stock_quantity INTEGER NOT NULL DEFAULT 0, -- Tồn kho
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'draft', 'archived')),
  selling_type TEXT NOT NULL DEFAULT 'retail' CHECK (selling_type IN ('retail', 'wholesale', 'both')),
  source TEXT, -- Nguồn hàng
  warranty_policy TEXT, -- Chính sách bảo hành
  attributes JSONB NOT NULL DEFAULT '{}', -- Thuộc tính động (size, màu, model, v.v.)
  tags TEXT[] DEFAULT '{}', -- Tag
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (workspace_id, sku)
);

-- Bảng product_variants: biến thể sản phẩm
CREATE TABLE product_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  sku TEXT NOT NULL,
  attributes JSONB NOT NULL DEFAULT '{}', -- Thuộc tính biến thể (size: L, màu: đỏ, v.v.)
  price_adjustment DECIMAL(12, 2) DEFAULT 0, -- Điều chỉnh giá
  stock_quantity INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (product_id, sku)
);

-- Bảng media_assets: tài nguyên media (ảnh, video)
CREATE TABLE media_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  original_name TEXT NOT NULL,
  file_path TEXT NOT NULL, -- Đường dẫn trong Supabase Storage
  file_url TEXT NOT NULL, -- URL công khai
  file_type TEXT NOT NULL CHECK (file_type IN ('image', 'video')),
  mime_type TEXT NOT NULL,
  file_size BIGINT NOT NULL, -- Kích thước bytes
  width INTEGER, -- Chiều rộng (cho ảnh)
  height INTEGER, -- Chiều cao (cho ảnh)
  duration INTEGER, -- Thời lượng giây (cho video)
  tags TEXT[] DEFAULT '{}',
  folder TEXT, -- Thư mục trong media library
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bảng product_media: liên kết sản phẩm với media
CREATE TABLE product_media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  media_asset_id UUID NOT NULL REFERENCES media_assets(id) ON DELETE CASCADE,
  position INTEGER NOT NULL DEFAULT 0, -- Vị trí hiển thị
  is_primary BOOLEAN NOT NULL DEFAULT FALSE, -- Ảnh chính
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (product_id, media_asset_id)
);

-- Index
CREATE INDEX idx_categories_workspace_id ON categories(workspace_id);
CREATE INDEX idx_categories_parent_id ON categories(parent_id);
CREATE INDEX idx_products_workspace_id ON products(workspace_id);
CREATE INDEX idx_products_category_id ON products(category_id);
CREATE INDEX idx_products_sku ON products(sku);
CREATE INDEX idx_product_variants_product_id ON product_variants(product_id);
CREATE INDEX idx_media_assets_workspace_id ON media_assets(workspace_id);
CREATE INDEX idx_media_assets_file_type ON media_assets(file_type);
CREATE INDEX idx_product_media_product_id ON product_media(product_id);

-- Trigger cập nhật updated_at
CREATE TRIGGER update_categories_updated_at
  BEFORE UPDATE ON categories FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at
  BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_product_variants_updated_at
  BEFORE UPDATE ON product_variants FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_media_assets_updated_at
  BEFORE UPDATE ON media_assets FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();