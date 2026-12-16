export type Profile = {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  email: string | null;
  role: "owner" | "admin" | "editor" | "viewer";
  created_at: string;
  updated_at: string;
};

export type Workspace = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logo_url: string | null;
  industry: string | null;
  target_customers: string | null;
  brand_voice: string | null;
  timezone: string;
  created_at: string;
  updated_at: string;
  owner_id: string;
};

export type WorkspaceMember = {
  id: string;
  workspace_id: string;
  user_id: string;
  role: "owner" | "admin" | "editor" | "viewer";
  joined_at: string;
};

export type UserRole = "owner" | "admin" | "editor" | "viewer";

export type Category = {
  id: string;
  workspace_id: string;
  name: string;
  slug: string;
  description: string | null;
  parent_id: string | null;
  created_at: string;
  updated_at: string;
};

export type Product = {
  id: string;
  workspace_id: string;
  category_id: string | null;
  sku: string;
  name: string;
  brand: string | null;
  description: string | null;
  cost_price: number | null;
  price: number | null;
  sale_price: number | null;
  stock_quantity: number;
  status: "active" | "inactive" | "draft" | "archived";
  selling_type: "retail" | "wholesale" | "both";
  source: string | null;
  warranty_policy: string | null;
  attributes: Record<string, unknown>;
  tags: string[];
  created_at: string;
  updated_at: string;
};

export type ProductVariant = {
  id: string;
  product_id: string;
  sku: string;
  attributes: Record<string, unknown>;
  price_adjustment: number;
  stock_quantity: number;
  status: "active" | "inactive";
  created_at: string;
  updated_at: string;
};

export type MediaAsset = {
  id: string;
  workspace_id: string;
  file_name: string;
  original_name: string;
  file_path: string;
  file_url: string;
  file_type: "image" | "video";
  mime_type: string;
  file_size: number;
  width: number | null;
  height: number | null;
  duration: number | null;
  tags: string[];
  folder: string | null;
  created_at: string;
  updated_at: string;
};

export type ProductMedia = {
  id: string;
  product_id: string;
  media_asset_id: string;
  position: number;
  is_primary: boolean;
  created_at: string;
};

export type SocialAccount = {
  id: string;
  workspace_id: string;
  platform: "facebook" | "instagram" | "threads";
  account_id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  profile_url: string | null;
  access_token_encrypted: string;
  token_expires_at: string | null;
  scopes: string[] | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type SocialCredential = {
  id: string;
  social_account_id: string;
  app_id: string;
  app_secret_encrypted: string;
  created_at: string;
  updated_at: string;
};

export type Post = {
  id: string;
  workspace_id: string;
  user_id: string;
  title: string | null;
  content: string | null;
  status: "draft" | "pending_approval" | "approved" | "scheduled" | "publishing" | "published" | "failed" | "retrying" | "cancelled" | "needs_action";
  scheduled_at: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

export type PostTarget = {
  id: string;
  post_id: string;
  social_account_id: string;
  platform: "facebook" | "instagram" | "threads";
  caption: string;
  media_ids: string[] | null;
  scheduled_time: string | null;
  publish_status: "pending" | "publishing" | "published" | "failed" | "cancelled" | "needs_action";
  remote_post_id: string | null;
  error_message: string | null;
  published_time: string | null;
  retry_count: number;
  created_at: string;
  updated_at: string;
};

export type PublishJob = {
  id: string;
  post_target_id: string;
  status: "pending" | "claimed" | "processing" | "completed" | "failed" | "retrying" | "cancelled";
  scheduled_time: string;
  claimed_at: string | null;
  claimed_by: string | null;
  max_retries: number;
  retry_count: number;
  created_at: string;
  updated_at: string;
};

export type PublishAttempt = {
  id: string;
  publish_job_id: string;
  attempt_number: number;
  status: "success" | "failed";
  response_code: number | null;
  response_body: string | null;
  error_message: string | null;
  created_at: string;
};

export type Campaign = {
  id: string;
  workspace_id: string;
  user_id: string;
  name: string;
  description: string | null;
  goal: string | null;
  status: "draft" | "planning" | "active" | "paused" | "completed" | "cancelled";
  start_date: string | null;
  end_date: string | null;
  budget_amount: number | null;
  budget_currency: string;
  ai_planned: boolean;
  created_at: string;
  updated_at: string;
};

export type CampaignPost = {
  id: string;
  campaign_id: string;
  post_id: string;
  position: number;
  assigned_at: string;
};

export type PostAnalytics = {
  id: string;
  workspace_id: string;
  post_target_id: string;
  platform: "facebook" | "instagram" | "threads";
  remote_post_id: string | null;
  impressions: number;
  reach: number;
  engagement: number;
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  clicks: number;
  collected_at: string;
  created_at: string;
  updated_at: string;
};

export type Notification = {
  id: string;
  workspace_id: string;
  user_id: string;
  type: "publish_success" | "publish_failed" | "approval_needed" | "approval_done" | "campaign_started" | "campaign_ended" | "system" | "reminder";
  title: string;
  message: string;
  is_read: boolean;
  related_post_id: string | null;
  related_campaign_id: string | null;
  action_url: string | null;
  created_at: string;
};

export type ActivityLog = {
  id: string;
  workspace_id: string;
  user_id: string;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  metadata: Record<string, unknown> | null;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
};