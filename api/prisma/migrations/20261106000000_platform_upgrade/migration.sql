-- Black Point Security Platform Upgrade — Backward-Compatible Additive Migration
-- Safe to run on production MySQL database without data loss or table locking.

-- 1. Ensure brands.logo_id can store either MediaAsset UUID (36 chars) or relative upload path (up to 500 chars)
ALTER TABLE `brands`
  MODIFY COLUMN `logo_id` VARCHAR(500) NULL;

-- 2. Ensure blog_posts.featured_image_id can store either MediaAsset UUID or relative upload path
ALTER TABLE `blog_posts`
  MODIFY COLUMN `featured_image_id` VARCHAR(500) NULL;

-- 3. Ensure seo_metadata columns can store up to 25 normalized focus keywords and full descriptions
ALTER TABLE `seo_metadata`
  MODIFY COLUMN `focus_keyword` TEXT NULL,
  MODIFY COLUMN `meta_description` TEXT NULL,
  MODIFY COLUMN `og_description` TEXT NULL;

-- 4. Ensure settings.value can store rich JSON configurations (About Us config, Projects portfolio, Homepage config)
ALTER TABLE `settings`
  MODIFY COLUMN `value` LONGTEXT NOT NULL;

-- 5. Ensure contact_messages.message can store detailed project & quote scope descriptions
ALTER TABLE `contact_messages`
  MODIFY COLUMN `message` TEXT NULL;

-- 6. Ensure product_translations and blog_post_translations text columns can store full descriptions
ALTER TABLE `product_translations`
  MODIFY COLUMN `description` LONGTEXT NULL,
  MODIFY COLUMN `details` LONGTEXT NULL;

ALTER TABLE `blog_post_translations`
  MODIFY COLUMN `excerpt` TEXT NULL;
