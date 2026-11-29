export type MemoryImageData = {
  id: string;
  title: string;
  caption: string | null;
  /** Date-only value formatted as `YYYY-MM-DD` to avoid timezone shifts. */
  takenAt: string;
  mediaUrl: string;
  width: number;
  height: number;
  /** ISO timestamp used for schema.org uploadDate. */
  createdAt: string;
};

export type MemoryVideoData = MemoryImageData & {
  posterUrl: string;
  durationSeconds: number;
  mimeType: string;
};

export type MemoryVideoPage = {
  items: MemoryVideoData[];
  total: number;
};

export type AdminMemoryData = {
  id: string;
  type: "IMAGE" | "VIDEO";
  title: string;
  caption: string | null;
  takenAt: string;
  mediaUrl: string;
  posterUrl: string | null;
  width: number | null;
  height: number | null;
  durationSeconds: number | null;
  mimeType: string;
  sizeBytes: number | null;
  isPublished: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

export type AdminMemoryTypeFilter = "all" | "IMAGE" | "VIDEO";
