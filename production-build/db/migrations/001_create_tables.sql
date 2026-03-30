-- GetHired360 MySQL Database Schema
-- Run this SQL on your MySQL server to create all tables

CREATE DATABASE IF NOT EXISTS gethired360 CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE gethired360;

-- =============================================
-- CANDIDATE TABLES
-- =============================================

CREATE TABLE IF NOT EXISTS `candidate_profiles` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `full_name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL UNIQUE,
  `phone` VARCHAR(50) NOT NULL,
  `cnic` VARCHAR(50),
  `date_of_birth` VARCHAR(50),
  `gender` VARCHAR(20),
  `country` VARCHAR(100),
  `state` VARCHAR(100),
  `city` VARCHAR(100),
  `area` VARCHAR(255),
  `current_address` TEXT,
  `social_profile` VARCHAR(500),
  `portfolio_website` VARCHAR(500),
  `professional_summary` TEXT,
  `professional_overview` TEXT,
  `profile_photo_url` TEXT,
  `password_hash` VARCHAR(255),
  `email_verified` BOOLEAN NOT NULL DEFAULT FALSE,
  `phone_verified` BOOLEAN NOT NULL DEFAULT FALSE,
  `profile_status` VARCHAR(50) NOT NULL DEFAULT 'draft',
  `current_stage` VARCHAR(50) NOT NULL DEFAULT 'applied',
  `skill_based` TEXT,
  `admin_notes` TEXT,
  `admin_areas_of_strength` TEXT,
  `admin_areas_of_improvement` TEXT,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `candidate_education` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `candidate_id` INT NOT NULL,
  `degree_level` VARCHAR(100) NOT NULL,
  `degree_title` VARCHAR(255) NOT NULL,
  `major_subjects` VARCHAR(500) NOT NULL,
  `institute` VARCHAR(500) NOT NULL,
  `start_year` VARCHAR(10),
  `completion_year` VARCHAR(10),
  `currently_studying` BOOLEAN NOT NULL DEFAULT FALSE,
  `percentage` VARCHAR(20),
  `other_degree_level` VARCHAR(255),
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`candidate_id`) REFERENCES `candidate_profiles`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `candidate_experience` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `candidate_id` INT NOT NULL,
  `job_title` VARCHAR(255) NOT NULL,
  `company_name` VARCHAR(255) NOT NULL,
  `employment_type` VARCHAR(50) NOT NULL,
  `industry` VARCHAR(255),
  `location` VARCHAR(255),
  `start_date` VARCHAR(50),
  `end_date` VARCHAR(50),
  `currently_working` BOOLEAN NOT NULL DEFAULT FALSE,
  `key_responsibilities` TEXT,
  `achievements` TEXT,
  `last_drawn_salary` VARCHAR(50),
  `notice_period` VARCHAR(50),
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`candidate_id`) REFERENCES `candidate_profiles`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- SKILLS MASTER TABLES
-- =============================================

CREATE TABLE IF NOT EXISTS `master_skill_categories` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL UNIQUE,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `master_skill_subcategories` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `category_id` INT NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`category_id`) REFERENCES `master_skill_categories`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `master_skills` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `category_id` INT NOT NULL,
  `subcategory_id` INT NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`category_id`) REFERENCES `master_skill_categories`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`subcategory_id`) REFERENCES `master_skill_subcategories`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `candidate_skills` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `candidate_id` INT NOT NULL,
  `skill_name` VARCHAR(255) NOT NULL,
  `skill_category` VARCHAR(255) NOT NULL,
  `proficiency_level` VARCHAR(50) NOT NULL,
  `years_of_experience` INT,
  `is_primary` BOOLEAN NOT NULL DEFAULT FALSE,
  `master_skill_id` INT,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`candidate_id`) REFERENCES `candidate_profiles`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`master_skill_id`) REFERENCES `master_skills`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- CANDIDATE ADDITIONAL TABLES
-- =============================================

CREATE TABLE IF NOT EXISTS `candidate_certifications` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `candidate_id` INT NOT NULL,
  `certification_title` VARCHAR(500) NOT NULL,
  `issuing_organization` VARCHAR(500) NOT NULL,
  `issue_date` VARCHAR(50) NOT NULL,
  `expiry_date` VARCHAR(50),
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`candidate_id`) REFERENCES `candidate_profiles`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `candidate_projects` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `candidate_id` INT NOT NULL,
  `project_title` VARCHAR(500) NOT NULL,
  `project_type` VARCHAR(100) NOT NULL,
  `description` TEXT NOT NULL,
  `tools_technologies` TEXT NOT NULL,
  `role_in_project` VARCHAR(255) NOT NULL,
  `project_link` VARCHAR(500),
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`candidate_id`) REFERENCES `candidate_profiles`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `candidate_strengths` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `candidate_id` INT NOT NULL,
  `type` VARCHAR(50) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `description` TEXT,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`candidate_id`) REFERENCES `candidate_profiles`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `candidate_job_preferences` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `candidate_id` INT NOT NULL UNIQUE,
  `preferred_industries` JSON NOT NULL DEFAULT ('[]'),
  `preferred_job_types` JSON NOT NULL DEFAULT ('[]'),
  `preferred_work_modes` JSON NOT NULL DEFAULT ('[]'),
  `preferred_locations` JSON NOT NULL DEFAULT ('[]'),
  `expected_salary` VARCHAR(50),
  `current_salary` VARCHAR(50),
  `availability` VARCHAR(100),
  `willing_to_relocate` BOOLEAN NOT NULL DEFAULT FALSE,
  `available_to_join` VARCHAR(100),
  `preferred_shift_timing` VARCHAR(100),
  `other_job_type` VARCHAR(255),
  `other_work_mode` VARCHAR(255),
  `other_shift_timing` VARCHAR(255),
  `other_industry` VARCHAR(255),
  `other_location` VARCHAR(255),
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`candidate_id`) REFERENCES `candidate_profiles`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `candidate_privacy_settings` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `candidate_id` INT NOT NULL UNIQUE,
  `profile_visibility` VARCHAR(50) NOT NULL DEFAULT 'public',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`candidate_id`) REFERENCES `candidate_profiles`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `candidate_security_settings` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `candidate_id` INT NOT NULL UNIQUE,
  `email_notifications` BOOLEAN NOT NULL DEFAULT TRUE,
  `whatsapp_notifications` BOOLEAN NOT NULL DEFAULT FALSE,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`candidate_id`) REFERENCES `candidate_profiles`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `candidate_profile_insights` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `candidate_id` INT NOT NULL UNIQUE,
  `completion_percentage` INT NOT NULL DEFAULT 0,
  `basic_info_complete` BOOLEAN NOT NULL DEFAULT FALSE,
  `education_complete` BOOLEAN NOT NULL DEFAULT FALSE,
  `experience_complete` BOOLEAN NOT NULL DEFAULT FALSE,
  `skills_complete` BOOLEAN NOT NULL DEFAULT FALSE,
  `certifications_complete` BOOLEAN NOT NULL DEFAULT FALSE,
  `projects_complete` BOOLEAN NOT NULL DEFAULT FALSE,
  `preferences_complete` BOOLEAN NOT NULL DEFAULT FALSE,
  `resume_score` INT,
  `ai_suggestions` JSON NOT NULL DEFAULT ('[]'),
  `skill_gap_analysis` JSON NOT NULL DEFAULT ('[]'),
  `ai_job_match_score` INT,
  `missing_sections` JSON NOT NULL DEFAULT ('[]'),
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`candidate_id`) REFERENCES `candidate_profiles`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `candidate_documents` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `candidate_id` INT NOT NULL,
  `file_name` VARCHAR(500) NOT NULL,
  `file_type` VARCHAR(50) NOT NULL,
  `file_size` INT,
  `file_url` TEXT NOT NULL,
  `document_type` VARCHAR(50) NOT NULL DEFAULT 'resume',
  `uploaded_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`candidate_id`) REFERENCES `candidate_profiles`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- JOBS TABLES
-- =============================================

CREATE TABLE IF NOT EXISTS `published_jobs` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(500) NOT NULL,
  `company` VARCHAR(255) NOT NULL,
  `location` VARCHAR(255) NOT NULL,
  `salary_min` INT,
  `salary_max` INT,
  `salary_negotiable` BOOLEAN NOT NULL DEFAULT FALSE,
  `job_type` VARCHAR(50) NOT NULL DEFAULT 'Full-time',
  `work_mode` VARCHAR(50) NOT NULL DEFAULT 'On-site',
  `industry` VARCHAR(255),
  `job_category` VARCHAR(255),
  `job_subcategory` VARCHAR(255),
  `number_of_positions` INT NOT NULL DEFAULT 1,
  `experience_level` VARCHAR(50),
  `experience_min` INT,
  `experience_max` INT,
  `required_experience_years` INT,
  `required_education` VARCHAR(255),
  `required_degree` VARCHAR(255),
  `required_skills` JSON NOT NULL DEFAULT ('[]'),
  `optional_certifications` JSON DEFAULT ('[]'),
  `required_certifications` JSON DEFAULT ('[]'),
  `required_subjects` JSON DEFAULT ('[]'),
  `description` TEXT NOT NULL,
  `job_overview` TEXT,
  `responsibilities` TEXT,
  `requirements` TEXT,
  `benefits` TEXT,
  `notes` TEXT,
  `status` VARCHAR(50) NOT NULL DEFAULT 'draft',
  `visibility` VARCHAR(50) NOT NULL DEFAULT 'public',
  `auto_close_on_deadline` BOOLEAN NOT NULL DEFAULT FALSE,
  `application_deadline` TIMESTAMP NULL,
  `posted_by` VARCHAR(255),
  `assigned_recruiter_id` INT,
  `department` VARCHAR(255),
  `joining_date` TIMESTAMP NULL,
  `employer_id` INT,
  `created_by_id` INT,
  `last_updated_by_id` INT,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `job_applications` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `candidate_id` INT NOT NULL,
  `job_id` INT NOT NULL,
  `status` VARCHAR(50) NOT NULL DEFAULT 'pending',
  `cover_letter` TEXT,
  `applied_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `interview_date` VARCHAR(50),
  `recruiter_notes` TEXT,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`candidate_id`) REFERENCES `candidate_profiles`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`job_id`) REFERENCES `published_jobs`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `saved_jobs` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `candidate_id` INT NOT NULL,
  `job_id` INT NOT NULL,
  `saved_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`candidate_id`) REFERENCES `candidate_profiles`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`job_id`) REFERENCES `published_jobs`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `job_skills` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `job_id` INT NOT NULL,
  `skill_id` INT NOT NULL,
  `skill_name` VARCHAR(255) NOT NULL,
  `category_name` VARCHAR(255),
  `subcategory_name` VARCHAR(255),
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`job_id`) REFERENCES `published_jobs`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`skill_id`) REFERENCES `master_skills`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `notifications` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `candidate_id` INT NOT NULL,
  `type` VARCHAR(50) NOT NULL DEFAULT 'info',
  `title` VARCHAR(500) NOT NULL,
  `message` TEXT NOT NULL,
  `is_read` BOOLEAN NOT NULL DEFAULT FALSE,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`candidate_id`) REFERENCES `candidate_profiles`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `interview_evaluations` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `candidate_id` INT NOT NULL,
  `job_id` INT NOT NULL,
  `application_id` INT,
  `interview_date` VARCHAR(50) NOT NULL,
  `interview_round` INT NOT NULL DEFAULT 1,
  `interview_type` VARCHAR(50) NOT NULL DEFAULT 'physical',
  `interviewer_name` VARCHAR(255) NOT NULL,
  `general_notes` TEXT,
  `profile_insights` JSON NOT NULL DEFAULT ('{}'),
  `skills_evaluation` JSON NOT NULL DEFAULT ('[]'),
  `candidate_skills_evaluation` JSON NOT NULL DEFAULT ('[]'),
  `other_evaluation` JSON NOT NULL DEFAULT ('[]'),
  `red_flags` JSON NOT NULL DEFAULT ('[]'),
  `red_flag_other` TEXT,
  `overall_rating` VARCHAR(50),
  `final_decision` VARCHAR(50),
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`candidate_id`) REFERENCES `candidate_profiles`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`job_id`) REFERENCES `published_jobs`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`application_id`) REFERENCES `job_applications`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- ADMIN & EMPLOYER TABLES
-- =============================================

CREATE TABLE IF NOT EXISTS `admin_users` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `full_name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` VARCHAR(50) NOT NULL DEFAULT 'recruiter',
  `phone` VARCHAR(50),
  `avatar` TEXT,
  `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `job_categories` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `parent_id` INT,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `job_applications_ext` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `candidate_id` INT NOT NULL,
  `job_id` INT NOT NULL,
  `status` VARCHAR(50) NOT NULL DEFAULT 'pending',
  `pipeline_stage` VARCHAR(50) NOT NULL DEFAULT 'applied',
  `match_score` INT,
  `screening_score` INT,
  `screening_insights` JSON,
  `cover_letter` TEXT,
  `source` VARCHAR(50) DEFAULT 'direct',
  `applied_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`candidate_id`) REFERENCES `candidate_profiles`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`job_id`) REFERENCES `published_jobs`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `job_pipeline` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `application_id` INT NOT NULL,
  `job_id` INT NOT NULL,
  `candidate_id` INT NOT NULL,
  `stage` VARCHAR(50) NOT NULL DEFAULT 'applied',
  `updated_by` INT,
  `notes` TEXT,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`application_id`) REFERENCES `job_applications_ext`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`job_id`) REFERENCES `published_jobs`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`candidate_id`) REFERENCES `candidate_profiles`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `activity_logs` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `entity_type` VARCHAR(100) NOT NULL,
  `entity_id` INT NOT NULL,
  `action` VARCHAR(100) NOT NULL,
  `description` TEXT NOT NULL,
  `performed_by` INT,
  `performed_by_name` VARCHAR(255),
  `metadata` JSON,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `employers` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `employer_name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL UNIQUE,
  `phone` VARCHAR(50),
  `password_hash` VARCHAR(255),
  `designation` VARCHAR(255),
  `company_name` VARCHAR(255) NOT NULL,
  `industry` VARCHAR(255),
  `company_size` VARCHAR(50),
  `website` VARCHAR(500),
  `location` VARCHAR(255),
  `about_company` TEXT,
  `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `employer_requirements` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `employer_id` INT,
  `company_name` VARCHAR(255) NOT NULL,
  `company_address` TEXT,
  `contact_person` VARCHAR(255),
  `contact_email` VARCHAR(255),
  `contact_phone` VARCHAR(50),
  `job_title` VARCHAR(500) NOT NULL,
  `department` VARCHAR(255),
  `job_category` VARCHAR(255),
  `job_subcategory` VARCHAR(255),
  `number_of_positions` INT NOT NULL DEFAULT 1,
  `job_type` VARCHAR(50) NOT NULL DEFAULT 'Full-time',
  `work_mode` VARCHAR(50) NOT NULL DEFAULT 'On-site',
  `location` VARCHAR(255),
  `experience_min` INT,
  `experience_max` INT,
  `required_education` VARCHAR(255),
  `required_degree` VARCHAR(255),
  `required_skills` JSON NOT NULL DEFAULT ('[]'),
  `skill_ids` JSON NOT NULL DEFAULT ('[]'),
  `preferred_certifications` JSON NOT NULL DEFAULT ('[]'),
  `salary_min` INT,
  `salary_max` INT,
  `salary_negotiable` BOOLEAN NOT NULL DEFAULT FALSE,
  `joining_date` VARCHAR(50),
  `job_description` TEXT,
  `responsibilities` TEXT,
  `additional_requirements` TEXT,
  `benefits` TEXT,
  `status` VARCHAR(50) NOT NULL DEFAULT 'submitted',
  `priority` VARCHAR(50) NOT NULL DEFAULT 'normal',
  `converted_job_id` INT,
  `terms_and_conditions` TEXT,
  `proposed_charges` DECIMAL(12,2),
  `charges_type` VARCHAR(50) DEFAULT 'per_hire',
  `charges_notes` TEXT,
  `payment_status` VARCHAR(50) NOT NULL DEFAULT 'unpaid',
  `payments` JSON NOT NULL DEFAULT ('[]'),
  `selected_package` VARCHAR(100),
  `job_stage` VARCHAR(50) NOT NULL DEFAULT 'requirement',
  `admin_notes` TEXT,
  `submitted_by` VARCHAR(255),
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`employer_id`) REFERENCES `employers`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`converted_job_id`) REFERENCES `published_jobs`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `proposal_comments` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `requirement_id` INT NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `comment` TEXT NOT NULL,
  `status` VARCHAR(50) NOT NULL DEFAULT 'approved',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`requirement_id`) REFERENCES `employer_requirements`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- SUPPORT & EMAIL TABLES
-- =============================================

CREATE TABLE IF NOT EXISTS `support_messages` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `candidate_id` INT,
  `sender_name` VARCHAR(255) NOT NULL,
  `sender_email` VARCHAR(255) NOT NULL,
  `subject` VARCHAR(500) NOT NULL,
  `message` TEXT NOT NULL,
  `is_read` BOOLEAN DEFAULT FALSE,
  `replied_at` TIMESTAMP NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`candidate_id`) REFERENCES `candidate_profiles`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `email_settings` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `key` VARCHAR(255) NOT NULL UNIQUE,
  `value` TEXT NOT NULL,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- SEED ADMIN USER (password: admin123)
-- =============================================

INSERT INTO `admin_users` (`full_name`, `email`, `password_hash`, `role`)
VALUES ('Admin User', 'admin@gethired360.com', '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9', 'admin')
ON DUPLICATE KEY UPDATE `full_name` = VALUES(`full_name`);
