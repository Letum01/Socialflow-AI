/**
 * Threads Publisher Adapter
 * Triển khai Adapter Pattern cho Threads - tách biệt logic từng nền tảng
 */

import { SocialAccount } from "@/types/database";

/**
 * Threads Publisher Adapter
 * Triển khai Adapter Pattern cho Threads - tách biệt logic từng nền tảng
 */

import {
  getThreadsAccount,
  createMediaContainer,
  publishTextPost,
  publishMediaContainer,
  getPublishStatus,
  refreshAccessToken,
} from "./threads.client";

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

export class ThreadsPublisher {
  private account: SocialAccount;

  constructor(account: SocialAccount) {
    this.account = account;
  }

  async validateContent(caption: string): Promise<ValidationResult> {
    const errors: string[] = [];

    if (!caption || caption.trim().length === 0) {
      errors.push("Nội dung không được để trống");
    }

    if (caption.length > 500) {
      errors.push("Nội dung không được quá 500 ký tự");
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  async checkConnection(): Promise<ConnectionResult> {
    try {
      const accountInfo = await getThreadsAccount(this.account.access_token_encrypted);

      return {
        isConnected: true,
        accountInfo: {
          id: accountInfo.id,
          username: accountInfo.username,
          name: accountInfo.name || accountInfo.username,
          avatarUrl: accountInfo.threads_profile_picture_url || accountInfo.profile_picture_url || "",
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
      const instagramAccountId = this.account.account_id;

      const result = await createMediaContainer(
        this.account.access_token_encrypted,
        instagramAccountId,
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
      const instagramAccountId = this.account.account_id;

      const result = await publishTextPost(
        this.account.access_token_encrypted,
        instagramAccountId,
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
      const containerResult = await this.createMediaContainer(imageUrl, caption);

      if (!containerResult.success || !containerResult.creationId) {
        return {
          success: false,
          error: containerResult.error || "Không thể tạo media container",
        };
      }

      const instagramAccountId = this.account.account_id;

      const publishResult = await publishMediaContainer(
        this.account.access_token_encrypted,
        instagramAccountId,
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
      const result = await getPublishStatus(
        this.account.access_token_encrypted,
        creationId
      );

      return {
        status: result.status === "FINISHED" ? "published" : "pending",
        remotePostId: creationId,
      };
    } catch (error) {
      return {
        status: "error",
        error: error instanceof Error ? error.message : "Lỗi không xác định",
      };
    }
  }

  async refreshCredentials(): Promise<{ success: boolean; error?: string }> {
    try {
      await refreshAccessToken(this.account.access_token_encrypted);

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

export function createThreadsPublisher(account: SocialAccount): ThreadsPublisher {
  return new ThreadsPublisher(account);
}