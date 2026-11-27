export type GalleryPhotoData = {
  id: string;
  imagePath: string;
  description: string;
  /** Date-only value formatted as `YYYY-MM-DD` to avoid timezone shifts. */
  activityDate: string;
};

export type GalleryPhotoPage = {
  items: GalleryPhotoData[];
  total: number;
};

export type AdminGalleryPhotoData = GalleryPhotoData & {
  createdAt: string;
  updatedAt: string;
};
