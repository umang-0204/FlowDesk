-- FlowDesk Mini CRM Database Schema
-- Compatible with MySQL 5.7+ / MySQL 8.0+ / MariaDB

CREATE DATABASE IF NOT EXISTS `flowdesk` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `flowdesk`;

-- Teardown existing tables for clean teardown during imports
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS `activity_logs`;
DROP TABLE IF EXISTS `contact_tags`;
DROP TABLE IF EXISTS `notes`;
DROP TABLE IF EXISTS `tags`;
DROP TABLE IF EXISTS `contacts`;
DROP TABLE IF EXISTS `users`;

-- Drop legacy PDF tables if present
DROP TABLE IF EXISTS `favorites`;
DROP TABLE IF EXISTS `share_links`;
DROP TABLE IF EXISTS `pdf_shares`;
DROP TABLE IF EXISTS `pdfs`;
SET FOREIGN_KEY_CHECKS = 1;

-- --------------------------------------------------------
-- Table: users
-- --------------------------------------------------------
CREATE TABLE `users` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(191) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `avatar_url` VARCHAR(255) DEFAULT NULL,
  `bio` TEXT DEFAULT NULL,
  `theme_preference` ENUM('light', 'dark') DEFAULT 'dark',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table: contacts
-- --------------------------------------------------------
CREATE TABLE `contacts` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT UNSIGNED NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `phone` VARCHAR(50) DEFAULT NULL,
  `company` VARCHAR(100) NOT NULL,
  `status` ENUM('lead', 'active', 'churned') NOT NULL DEFAULT 'lead',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_contacts_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  INDEX `idx_contacts_user_status` (`user_id`, `status`),
  INDEX `idx_contacts_name_email` (`name`, `email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table: notes
-- --------------------------------------------------------
CREATE TABLE `notes` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `contact_id` INT UNSIGNED NOT NULL,
  `user_id` INT UNSIGNED NOT NULL,
  `content` TEXT NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_notes_contact` FOREIGN KEY (`contact_id`) REFERENCES `contacts` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_notes_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  INDEX `idx_notes_contact_created` (`contact_id`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table: tags
-- --------------------------------------------------------
CREATE TABLE `tags` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(50) NOT NULL UNIQUE,
  `color` VARCHAR(20) NOT NULL DEFAULT '#3b82f6',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table: contact_tags (Pivot Table)
-- --------------------------------------------------------
CREATE TABLE `contact_tags` (
  `contact_id` INT UNSIGNED NOT NULL,
  `tag_id` INT UNSIGNED NOT NULL,
  PRIMARY KEY (`contact_id`, `tag_id`),
  CONSTRAINT `fk_ct_contact` FOREIGN KEY (`contact_id`) REFERENCES `contacts` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_ct_tag` FOREIGN KEY (`tag_id`) REFERENCES `tags` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table: activity_logs
-- --------------------------------------------------------
CREATE TABLE `activity_logs` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT UNSIGNED NOT NULL,
  `contact_id` INT UNSIGNED DEFAULT NULL,
  `event_type` VARCHAR(50) NOT NULL,
  `description` TEXT NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_activity_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_activity_contact` FOREIGN KEY (`contact_id`) REFERENCES `contacts` (`id`) ON DELETE SET NULL,
  INDEX `idx_activity_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Seed Data for FlowDesk CRM Testing & Demo
-- Default Password for both seed users: password123
-- --------------------------------------------------------
INSERT INTO `users` (`id`, `name`, `email`, `password_hash`, `bio`, `theme_preference`) VALUES
(1, 'Alex Morgan', 'demo@flowdesk.com', '$2y$10$s5sRj9rJQq7XexuyNSP6I.3v5yop9cI51htoP6i4H0lp0sLcanGu6', 'Senior Account Executive & FlowDesk Demo User', 'dark'),
(2, 'Sarah Connor', 'sarah@flowdesk.com', '$2y$10$s5sRj9rJQq7XexuyNSP6I.3v5yop9cI51htoP6i4H0lp0sLcanGu6', 'Lead Customer Success Manager', 'dark');

-- Seed Tags
INSERT INTO `tags` (`id`, `name`, `color`) VALUES
(1, 'high-value', '#ef4444'),
(2, 'follow-up', '#f59e0b'),
(3, 'hot-lead', '#10b981'),
(4, 'enterprise', '#6366f1'),
(5, 'vip', '#ec4899');

-- Seed Contacts
INSERT INTO `contacts` (`id`, `user_id`, `name`, `email`, `phone`, `company`, `status`, `created_at`) VALUES
(1, 1, 'John Doe', 'john.doe@techcorp.com', '+1 (555) 234-5678', 'TechCorp Systems', 'lead', NOW() - INTERVAL 5 DAY),
(2, 1, 'Jane Smith', 'jane.smith@acme.io', '+1 (555) 876-5432', 'Acme Innovations', 'active', NOW() - INTERVAL 4 DAY),
(3, 1, 'Robert Johnson', 'r.johnson@apexsolutions.com', '+1 (555) 345-6789', 'Apex Solutions', 'churned', NOW() - INTERVAL 3 DAY),
(4, 1, 'Emily Davis', 'emily@cloudscale.net', '+1 (555) 901-2345', 'CloudScale Inc', 'active', NOW() - INTERVAL 2 DAY),
(5, 1, 'Michael Brown', 'mbrown@nexus.org', '+1 (555) 432-1098', 'Nexus Tech', 'lead', NOW() - INTERVAL 1 DAY);

-- Seed Contact Tags
INSERT INTO `contact_tags` (`contact_id`, `tag_id`) VALUES
(1, 2), -- John Doe: follow-up
(1, 3), -- John Doe: hot-lead
(2, 1), -- Jane Smith: high-value
(2, 4), -- Jane Smith: enterprise
(3, 2), -- Robert Johnson: follow-up
(4, 1), -- Emily Davis: high-value
(4, 5); -- Emily Davis: vip

-- Seed Notes
INSERT INTO `notes` (`id`, `contact_id`, `user_id`, `content`, `created_at`) VALUES
(1, 1, 1, 'Initial discovery call completed. Expressed interest in Enterprise Tier pricing.', NOW() - INTERVAL 4 DAY),
(2, 1, 1, 'Sent product demo video and schedule link for technical follow-up.', NOW() - INTERVAL 3 DAY),
(3, 2, 1, 'Contract signed for 12-month annual subscription. Onboarding started.', NOW() - INTERVAL 2 DAY),
(4, 3, 1, 'Customer requested cancellation due to budget restructuring.', NOW() - INTERVAL 1 DAY);

-- Seed Activity Logs
INSERT INTO `activity_logs` (`user_id`, `contact_id`, `event_type`, `description`, `created_at`) VALUES
(1, 1, 'CONTACT_CREATED', 'Created new lead contact: John Doe (TechCorp Systems)', NOW() - INTERVAL 5 DAY),
(1, 2, 'CONTACT_CREATED', 'Created new contact: Jane Smith (Acme Innovations)', NOW() - INTERVAL 4 DAY),
(1, 1, 'NOTE_ADDED', 'Added note to John Doe: Initial discovery call completed.', NOW() - INTERVAL 4 DAY),
(1, 2, 'STATUS_UPDATED', 'Updated status for Jane Smith from "lead" to "active"', NOW() - INTERVAL 2 DAY),
(1, 3, 'STATUS_UPDATED', 'Updated status for Robert Johnson from "active" to "churned"', NOW() - INTERVAL 1 DAY);
