/**
 * Instagram Publisher Adapter
 * Triển khai Adapter Pattern cho Instagram - tách biệt logic từng nền tảng
 */

import { SocialAccount } from "@/types/database";

interface InstagramAccount {
  instagram_business_account: {
    id: string;
    username: string;
    profile_picture_url?: string;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

interface InstagramInsightItem {
  name: string;
  values: Array<{ value: unknown }>;
  [key: string]: unknown;
}

import {
  getInstagramAccounts,
  createInstagramMediaContainer,
  publishInstagramMediaContainer,
  getInstagramPostStatus,
  getInstagramPostInsights,
  refreshInstagramAccessToken,
} from "./instagram.client";

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export interface ConnectionResult {
  isConnected: boolean;
  accountInfo?: {
    id: string;
    username: string;
    name: string;
    avatarUrl: string;
  };
  error?: string;
}

export interface PublishResult {
  success: boolean;
  remotePostId?: string;
  error?: string;
}

export interface PublishStatusResult {
  status: "pending" | "published" | "failed" | "error";
  remotePostId?: string;
  error?: string;
}

export class InstagramPublisher {
  private account: SocialAccount;

  constructor(account: SocialAccount) {
    this.account = account;
  }

  async validateContent(caption: string): Promise<ValidationResult> {
    const errors: string[] = [];

    if (!caption || caption.trim().length === 0) {
      errors.push("Nội dung không được để trống");
    }

    if (caption.length > 2200) {
      errors.push("Nội dung không được quá 2200 ký tự (giới hạn Instagram)");
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  async checkConnection(): Promise<ConnectionResult> {
    try {
      const response = await getInstagramAccounts(this.account.access_token_encrypted);

      const accounts = response.data || [];
      const igAccount = accounts.find((a: InstagramAccount) =>
        a.instagram_business_account.id === this.account.account_id
      );

      if (!igAccount) {
        return {
          isConnected: false,
          error: "Không tìm thấy Instagram Business Account với ID này",
        };
      }

      const igData = igAccount.instagram_business_account;

      return {
        isConnected: true,
        accountInfo: {
          id: igData.id,
          username: igData.username,
          name: igData.username,
          avatarUrl: igData.profile_picture_url,
        },
      };
    } catch (error) {
      return {
        isConnected: false,
        error: error instanceof Error ? error.message : "Lỗi không xác định",
      };
    }
  }

  async createMediaContainer(
    imageUrl: string,
    _caption?: string
  ): Promise<{ success: boolean; creationId?: string; error?: string }> {
    try {
      const result = await createInstagramMediaContainer(
        this.account.access_token_encrypted,
        this.account.account_id,
        imageUrl,
        _caption
      );

      return {
        success: true,
        creationId: result.id,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Lỗi không xác định",
      };
    }
  }

  async publishContent(caption: string): Promise<PublishResult> {
    return {
      success: false,
      error: "Instagram không hỗ trợ đăng bài văn bản thuần, vui lòng chọn hình ảnh",
    };
  }

  async publishContentWithMedia(
    caption: string,
    imageUrl: string
  ): Promise<PublishResult> {
    const validation = await this.validateContent(caption);
    if (!validation.isValid) {
      return {
        success: false,
        error: validation.errors.join(", "),
      };
    }

    try {
      const containerResult = await this.createMediaContainer(imageUrl, caption);

      if (!containerResult.success || !containerResult.creationId) {
        return {
          success: false,
          error: containerResult.error || "Không thể tạo media container",
        };
      }

      const publishResult = await publishInstagramMediaContainer(
        this.account.access_token_encrypted,
        this.account.account_id,
        containerResult.creationId
      );

      return {
        success: true,
        remotePostId: publishResult.id,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Lỗi không xác định",
      };
    }
  }

  async getPublishingStatus(creationId: string): Promise<PublishStatusResult> {
    try {
      const result = await getInstagramPostStatus(
        this.account.access_token_encrypted,
        creationId
      );

      const statusCode = result.status_code || "";
      const isPublished = statusCode === "FINISHED";

      return {
        status: isPublished ? "published" : "pending",
        remotePostId: creationId,
      };
    } catch (error) {
      return {
        status: "error",
        error: error instanceof Error ? error.message : "Lỗi không xác định",
      };
    }
  }

  async getInsights(postId: string): Promise<{
    success: boolean;
    data?: {
      engagement?: number;
      impressions?: number;
      reach?: number;
      likes?: number;
      comments?: number;
      shares?: number;
      saves?: number;
    };
    error?: string;
  }> {
    try {
      const result = await getInstagramPostInsights(
        this.account.access_token_encrypted,
        postId
      );

      const insights = result.data || [];
      const metrics: Record<string, number> = {};

      insights.forEach((item: InstagramInsightItem) => {
        const name = item.name;
        const values = item.values || [];
        if (values.length > 0) {
          metrics[name] = Number(values[0].value) || 0;
        }
      });

      return {
        success: true,
        data: {
          engagement: metrics.engagement || 0,
          impressions: metrics.impressions || 0,
          reach: metrics.reach || 0,
          likes: metrics.likes || 0,
          comments: metrics.comments || 0,
          shares: metrics.shares || 0,
          saves: metrics.saved || 0,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Lỗi không xác định",
      };
    }
  }

  async refreshCredentials(): Promise<{ success: boolean; error?: string }> {
    try {
      const shortLivedToken = Buffer.from(
        this.account.access_token_encrypted,
        "base64"
      ).toString();

      await refreshInstagramAccessToken(shortLivedToken);

      return {
        success: true,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Lỗi không xác định",
      };
    }
  }
}

export function createInstagramPublisher(account: SocialAccount): InstagramPublisher {
  return new InstagramPublisher(account);
}