-- =============================================================================
-- DSA Preparation and AI Interview Platform - MySQL Database Schema
-- Compatible with MySQL Workbench 8.0+ and MySQL 8.0+ / MariaDB 10.5+
-- =============================================================================

CREATE DATABASE IF NOT EXISTS `jobprepai` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `jobprepai`;

-- 1. USERS TABLE
DROP TABLE IF EXISTS `user_selected_topics`;
DROP TABLE IF EXISTS `user_roadmaps`;
DROP TABLE IF EXISTS `code_submissions`;
DROP TABLE IF EXISTS `interview_questions`;
DROP TABLE IF EXISTS `interviews`;
DROP TABLE IF EXISTS `payments`;
DROP TABLE IF EXISTS `question_test_cases`;
DROP TABLE IF EXISTS `questions`;
DROP TABLE IF EXISTS `dsa_topics`;
DROP TABLE IF EXISTS `interview_question_bank`;
DROP TABLE IF EXISTS `users`;

CREATE TABLE `users` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL UNIQUE,
  `password` VARCHAR(255) NULL,
  `role` ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  `credits` INT NOT NULL DEFAULT 1000,
  `target_role` VARCHAR(150) NOT NULL DEFAULT 'Software Development Engineer',
  `preparation_goal` VARCHAR(200) NOT NULL DEFAULT 'Crack FAANG / Top Tech Interviews',
  `streak` INT NOT NULL DEFAULT 0,
  `last_active_date` DATE NULL,
  `reset_token` VARCHAR(255) NULL,
  `reset_token_expiry` DATETIME NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_users_email` (`email`),
  INDEX `idx_users_role` (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. DSA TOPICS TABLE (21 Standard DSA & Programming Topics)
CREATE TABLE `dsa_topics` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `slug` VARCHAR(100) NOT NULL UNIQUE,
  `icon` VARCHAR(50) NULL,
  `description` TEXT NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  INDEX `idx_topics_slug` (`slug`),
  INDEX `idx_topics_sort_order` (`sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. DSA QUESTIONS TABLE
CREATE TABLE `questions` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(500) NOT NULL,
  `difficulty` ENUM('Beginner', 'Easy', 'Medium', 'Hard') NOT NULL DEFAULT 'Easy',
  `description` LONGTEXT NOT NULL,
  `constraints` TEXT NULL,
  `hints` TEXT NULL,
  `solution_explanation` TEXT NULL,
  `company` VARCHAR(100) NULL,
  `topic` VARCHAR(100) NOT NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `snippet_js` LONGTEXT NOT NULL,
  `snippet_python` LONGTEXT NOT NULL,
  `snippet_java` LONGTEXT NOT NULL,
  `snippet_cpp` LONGTEXT NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_questions_topic` (`topic`),
  INDEX `idx_questions_difficulty` (`difficulty`),
  INDEX `idx_questions_company` (`company`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. QUESTION TEST CASES TABLE
CREATE TABLE `question_test_cases` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `question_id` INT NOT NULL,
  `input` TEXT NOT NULL,
  `expected_output` TEXT NOT NULL,
  `is_hidden` TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  INDEX `idx_testcases_question_id` (`question_id`),
  CONSTRAINT `fk_tc_question` FOREIGN KEY (`question_id`) REFERENCES `questions` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. USER ROADMAPS TABLE (Question-by-Question Progression)
CREATE TABLE `user_roadmaps` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT NOT NULL,
  `question_id` INT NOT NULL,
  `topic_slug` VARCHAR(100) NOT NULL,
  `status` ENUM('locked', 'unlocked', 'completed') NOT NULL DEFAULT 'locked',
  `sort_order` INT NOT NULL DEFAULT 0,
  `solved_at` DATETIME NULL,
  PRIMARY KEY (`id`),
  INDEX `idx_roadmap_user_id` (`user_id`),
  INDEX `idx_roadmap_status` (`status`),
  INDEX `idx_roadmap_user_order` (`user_id`, `sort_order`),
  CONSTRAINT `fk_roadmap_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_roadmap_question` FOREIGN KEY (`question_id`) REFERENCES `questions` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. USER SELECTED TOPICS TABLE
CREATE TABLE `user_selected_topics` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT NOT NULL,
  `topic_slug` VARCHAR(100) NOT NULL,
  `status` ENUM('in_progress', 'completed') NOT NULL DEFAULT 'in_progress',
  `completed_at` DATETIME NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_ust_user_id` (`user_id`),
  CONSTRAINT `fk_ust_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. CODE SUBMISSIONS TABLE
CREATE TABLE `code_submissions` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT NOT NULL,
  `question_id` INT NOT NULL,
  `language` VARCHAR(50) NOT NULL,
  `code` LONGTEXT NOT NULL,
  `status` ENUM('Accepted', 'Wrong Answer', 'Compilation Error', 'Runtime Error', 'Time Limit Exceeded') NOT NULL,
  `passed_count` INT NOT NULL DEFAULT 0,
  `total_count` INT NOT NULL DEFAULT 0,
  `runtime_ms` INT NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_submissions_user_id` (`user_id`),
  INDEX `idx_submissions_question_id` (`question_id`),
  INDEX `idx_submissions_status` (`status`),
  CONSTRAINT `fk_sub_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_sub_question` FOREIGN KEY (`question_id`) REFERENCES `questions` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. INTERVIEWS TABLE
CREATE TABLE `interviews` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT NOT NULL,
  `role` VARCHAR(255) NOT NULL,
  `company` VARCHAR(100) NULL DEFAULT 'General Tech',
  `category` VARCHAR(100) NULL DEFAULT 'Technical Interview',
  `experience` VARCHAR(100) NOT NULL,
  `mode` VARCHAR(50) NOT NULL DEFAULT 'Technical',
  `resume_text` LONGTEXT NULL,
  `final_score` FLOAT NOT NULL DEFAULT 0,
  `technical_score` FLOAT NOT NULL DEFAULT 0,
  `problem_solving_score` FLOAT NOT NULL DEFAULT 0,
  `communication_score` FLOAT NOT NULL DEFAULT 0,
  `accuracy_score` FLOAT NOT NULL DEFAULT 0,
  `feedback_report` LONGTEXT NULL,
  `status` ENUM('Incompleted', 'completed') NOT NULL DEFAULT 'Incompleted',
  `video_url` VARCHAR(500) NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_interview_user_id` (`user_id`),
  INDEX `idx_interview_company` (`company`),
  CONSTRAINT `fk_interview_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. INTERVIEW QUESTIONS TABLE
CREATE TABLE `interview_questions` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `interview_id` INT NOT NULL,
  `question` TEXT NOT NULL,
  `difficulty` VARCHAR(50) NOT NULL DEFAULT 'adaptive',
  `time_limit` INT NOT NULL DEFAULT 50,
  `answer` LONGTEXT NULL,
  `feedback` LONGTEXT NULL,
  `score` FLOAT NOT NULL DEFAULT 0,
  `confidence` FLOAT NOT NULL DEFAULT 0,
  `communication` FLOAT NOT NULL DEFAULT 0,
  `correctness` FLOAT NOT NULL DEFAULT 0,
  `order_index` INT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  INDEX `idx_iq_interview_id` (`interview_id`),
  CONSTRAINT `fk_iq_interview` FOREIGN KEY (`interview_id`) REFERENCES `interviews` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. INTERVIEW QUESTION BANK TABLE (Company-specific & category questions)
CREATE TABLE `interview_question_bank` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `company` VARCHAR(100) NOT NULL,
  `category` VARCHAR(100) NOT NULL,
  `role` VARCHAR(100) NULL DEFAULT 'All',
  `question` TEXT NOT NULL,
  `sample_answer` TEXT NULL,
  `tips` TEXT NULL,
  `difficulty` VARCHAR(50) NOT NULL DEFAULT 'Medium',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_iqb_company` (`company`),
  INDEX `idx_iqb_category` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. PAYMENTS TABLE
CREATE TABLE `payments` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT NOT NULL,
  `plan_id` VARCHAR(100) NULL,
  `amount` FLOAT NULL,
  `credits` INT NULL,
  `razorpay_order_id` VARCHAR(255) NULL,
  `razorpay_payment_id` VARCHAR(255) NULL,
  `status` ENUM('created', 'paid', 'failed') NOT NULL DEFAULT 'created',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_payments_user_id` (`user_id`),
  CONSTRAINT `fk_payments_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
