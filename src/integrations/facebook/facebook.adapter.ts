/**
 * Facebook Publisher Adapter
 * Triển khai Adapter Pattern cho Facebook - tách biệt logic từng nền tảng
 */

import { SocialAccount } from "@/types/database";

interface FacebookPage {
  id: string;
  name: string;
  access_token: string;
  profile_picture_url?: string;
  category?: string;
  [key: string]: unknown;
}

interface FacebookInsightItem {
  name: string;
  values: Array<{ value: unknown }>;
  [key: string]: unknown;
}

import {
  getFacebookPages,
  publishFacebookPost,
  publishFacebookPhoto,
  getFacebookPostInsights,
  refreshFacebookAccessToken,
} from "./facebook.client";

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

export class FacebookPublisher {
  private account: SocialAccount;

  constructor(account: SocialAccount) {
    this.account = account;
  }

  async validateContent(caption: string): Promise<ValidationResult> {
    const errors: string[] = [];

    if (!caption || caption.trim().length === 0) {
      errors.push("Nội dung không được để trống");
    }

    if (caption.length > 63206) {
      errors.push("Nội dung không được quá 63.206 ký tự (giới hạn Facebook)");
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  async checkConnection(): Promise<ConnectionResult> {
    try {
      const response = await getFacebookPages(this.account.access_token_encrypted);

      const pages = response.data || [];
      const page = pages.find((p: FacebookPage) => p.id === this.account.account_id);

      if (!page) {
        return {
          isConnected: false,
          error: "Không tìm thấy Facebook Page với ID này",
        };
      }

      return {
        isConnected: true,
        accountInfo: {
          id: page.id,
          username: page.name,
          name: page.name,
          avatarUrl: page.profile_picture_url,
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
    caption?: string
  ): Promise<{ success: boolean; creationId?: string; error?: string }> {
    try {
      const result = await publishFacebookPhoto(
        this.account.access_token_encrypted,
        this.account.account_id,
        imageUrl,
        caption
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
    const validation = await this.validateContent(caption);
    if (!validation.isValid) {
      return {
        success: false,
        error: validation.errors.join(", "),
      };
    }

    try {
      const result = await publishFacebookPost(
        this.account.access_token_encrypted,
        this.account.account_id,
        caption
      );

      return {
        success: true,
        remotePostId: result.id,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Lỗi không xác định",
      };
    }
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
      const result = await publishFacebookPhoto(
        this.account.access_token_encrypted,
        this.account.account_id,
        imageUrl,
        caption
      );

      return {
        success: true,
        remotePostId: result.id,
      };
    } catch (error) {
      return {
        success: false,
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
      loves?: number;
      comments?: number;
      shares?: number;
    };
    error?: string;
  }> {
    try {
      const result = await getFacebookPostInsights(
        this.account.access_token_encrypted,
        postId
      );

      const insights = result.data || [];
      const metrics: Record<string, number> = {};

      insights.forEach((item: FacebookInsightItem) => {
        const name = item.name;
        const values = item.values || [];
        if (values.length > 0) {
          metrics[name] = Number(values[0].value) || 0;
        }
      });

      return {
        success: true,
        data: {
          engagement: metrics.post_engagement || 0,
          impressions: metrics.post_impressions || 0,
          reach: metrics.post_reach || 0,
          likes: metrics.post_reactions_like || 0,
          loves: metrics.post_reactions_love || 0,
          comments: metrics.post_comments || 0,
          shares: metrics.post_shares || 0,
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
      const appId = process.env.FACEBOOK_APP_ID;
      const appSecret = process.env.FACEBOOK_APP_SECRET;

      if (!appId || !appSecret) {
        return {
          success: false,
          error: "Thiếu FACEBOOK_APP_ID hoặc FACEBOOK_APP_SECRET",
        };
      }

      const shortLivedToken = Buffer.from(
        this.account.access_token_encrypted,
        "base64"
      ).toString();

      await refreshFacebookAccessToken(appId, appSecret, shortLivedToken);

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

export function createFacebookPublisher(account: SocialAccount): FacebookPublisher {
  return new FacebookPublisher(account);
}