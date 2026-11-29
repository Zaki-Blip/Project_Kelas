-- CreateTable
-- Additive migration: creates a new table and its index only.
-- Existing project, gallery, profile, and PKL tables are untouched.
CREATE TABLE `class_memories` (
    `id` VARCHAR(30) NOT NULL,
    `type` ENUM('IMAGE', 'VIDEO') NOT NULL,
    `title` VARCHAR(160) NOT NULL,
    `caption` VARCHAR(280) NULL,
    `taken_at` DATE NOT NULL,
    `media_url` VARCHAR(2048) NOT NULL,
    `poster_url` VARCHAR(2048) NULL,
    `width` INTEGER NULL,
    `height` INTEGER NULL,
    `duration_seconds` INTEGER NULL,
    `mime_type` VARCHAR(100) NOT NULL,
    `size_bytes` INTEGER NULL,
    `is_published` BOOLEAN NOT NULL DEFAULT true,
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `class_memories_is_published_type_taken_at_idx`(`is_published`, `type`, `taken_at` DESC),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
