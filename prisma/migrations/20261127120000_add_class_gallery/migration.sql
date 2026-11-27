-- CreateTable
CREATE TABLE `class_gallery_photos` (
    `id` VARCHAR(30) NOT NULL,
    `image_path` VARCHAR(2048) NOT NULL,
    `description` VARCHAR(280) NOT NULL,
    `activity_date` DATE NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `class_gallery_photos_activity_date_created_at_id_idx`(`activity_date`, `created_at`, `id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
