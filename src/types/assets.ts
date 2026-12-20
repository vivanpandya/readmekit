
/**
 * Supported asset categories.
 */
export type AssetType =
  | "image"
  | "document"
  | "markdown"
  | "archive"
  | "other";

/**
 * Supported image formats.
 */
export type ImageFormat =
  | "png"
  | "jpg"
  | "jpeg"
  | "gif"
  | "webp"
  | "svg"
  | "avif"
  | "ico";

/**
 * Asset processing status.
 */
export type AssetStatus =
  | "pending"
  | "processing"
  | "ready"
  | "error";

/**
 * Core metadata shared by all assets.
 */
export interface AssetMetadata {
  id: string;
  name: string;
  originalName: string;
  type: AssetType;
  mimeType: string;
  extension: string;
  size: number;
  createdAt: number;
  updatedAt: number;
}

/**
 * Image-specific metadata.
 */
export interface ImageAssetMetadata extends AssetMetadata {
  type: "image";
  width?: number;
  height?: number;
  format?: ImageFormat;
  alt?: string;
  caption?: string;
}

/**
 * Complete asset stored in IndexedDB.
 */
export interface StoredAsset extends AssetMetadata {
  blob: Blob;
  status: AssetStatus;
  checksum?: string;
  tags?: string[];
  folder?: string;
}

/**
 * Image asset stored in IndexedDB.
 */
export interface StoredImageAsset extends ImageAssetMetadata {
  blob: Blob;
  status: AssetStatus;
  checksum?: string;
  tags?: string[];
  folder?: string;
}

/**
 * Options for saving an asset.
 */
export interface SaveAssetOptions {
  name?: string;
  folder?: string;
  tags?: string[];
  overwrite?: boolean;
  generateThumbnail?: boolean;
}

/**
 * Options for retrieving assets.
 */
export interface GetAssetOptions {
  includeBlob?: boolean;
}

/**
 * Filters for retrieving multiple assets.
 */
export interface AssetFilter {
  type?: AssetType;
  mimeType?: string;
  extension?: string;
  folder?: string;
  tags?: string[];
  search?: string;
  minSize?: number;
  maxSize?: number;
  createdAfter?: number;
  createdBefore?: number;
}

/**
 * Options for querying assets.
 */
export interface GetAssetsOptions {
  filter?: AssetFilter;
  sortBy?: keyof AssetMetadata;
  sortOrder?: "asc" | "desc";
  limit?: number;
  offset?: number;
}

/**
 * Result returned after saving an asset.
 */
export interface SaveAssetResult {
  success: boolean;
  asset?: StoredAsset;
  error?: string;
}

/**
 * Result returned after deleting an asset.
 */
export interface DeleteAssetResult {
  success: boolean;
  assetId: string;
  error?: string;
}

/**
 * Asset URL information.
 */
export interface AssetURL {
  assetId: string;
  url: string;
  createdAt: number;
}

/**
 * Asset storage statistics.
 */
export interface AssetStorageStats {
  totalAssets: number;
  totalSize: number;
  imageCount: number;
  documentCount: number;
  archiveCount: number;
  otherCount: number;
}

/**
 * Asset validation result.
 */
export interface AssetValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

/**
 * Asset upload constraints.
 */
export interface AssetUploadConstraints {
  maxFileSizeMB: number;
  acceptedMimeTypes: string[];
  acceptedExtensions: string[];
  allowDuplicates: boolean;
}

/**
 * Default asset upload constraints.
 */
export const DEFAULT_ASSET_UPLOAD_CONSTRAINTS: AssetUploadConstraints = {
  maxFileSizeMB: 20,
  acceptedMimeTypes: [
    "image/png",
    "image/jpeg",
    "image/gif",
    "image/webp",
    "image/svg+xml",
    "image/avif",
    "image/x-icon",
  ],
  acceptedExtensions: [
    ".png",
    ".jpg",
    ".jpeg",
    ".gif",
    ".webp",
    ".svg",
    ".avif",
    ".ico",
  ],
  allowDuplicates: false,
};

/**
 * Default asset storage configuration.
 */
export const DEFAULT_ASSET_STORAGE_CONFIG = {
  databaseName: "readmekit-assets",
  databaseVersion: 1,
  objectStoreName: "assets",
  maxFileSizeMB: 20,
} as const;

/**
 * Check whether an asset is an image.
 */
export function isImageAsset(
  asset: AssetMetadata
): asset is ImageAssetMetadata {
  return asset.type === "image";
}

/**
 * Get a normalized asset extension.
 */
export function normalizeAssetExtension(
  extension: string
): string {
  const normalized = extension.trim().toLowerCase();

  return normalized.startsWith(".")
    ? normalized
    : `.${normalized}`;
}

/**
 * Calculate asset size in megabytes.
 */
export function getAssetSizeMB(size: number): number {
  if (!Number.isFinite(size) || size < 0) {
    return 0;
  }

  return Number((size / (1024 * 1024)).toFixed(2));
}
