import { pgTable, text, serial, boolean, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const candidateProfilesTable = pgTable("candidate_profiles", {
  id: serial("id").primaryKey(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone").notNull(),
  cnic: text("cnic"),
  dateOfBirth: text("date_of_birth"),
  gender: text("gender"),
  country: text("country"),
  state: text("state"),
  city: text("city"),
  area: text("area"),
  currentAddress: text("current_address"),
  socialProfile: text("social_profile"),
  portfolioWebsite: text("portfolio_website"),
  professionalSummary: text("professional_summary"),
  professionalOverview: text("professional_overview"),
  profilePhotoUrl: text("profile_photo_url"),
  passwordHash: text("password_hash"),
  emailVerified: boolean("email_verified").notNull().default(false),
  phoneVerified: boolean("phone_verified").notNull().default(false),
  profileStatus: text("profile_status").notNull().default("draft"),
  currentStage: text("current_stage").notNull().default("applied"),
  skillBased: text("skill_based"),
  adminNotes: text("admin_notes"),
  adminAreasOfStrength: text("admin_areas_of_strength"),
  adminAreasOfImprovement: text("admin_areas_of_improvement"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const candidateEducationTable = pgTable("candidate_education", {
  id: serial("id").primaryKey(),
  candidateId: integer("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  degreeLevel: text("degree_level").notNull(),
  degreeTitle: text("degree_title").notNull(),
  majorSubjects: text("major_subjects").notNull(),
  institute: text("institute").notNull(),
  startYear: text("start_year"),
  completionYear: text("completion_year"),
  currentlyStudying: boolean("currently_studying").notNull().default(false),
  percentage: text("percentage"),
  otherDegreeLevel: text("other_degree_level"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const candidateExperienceTable = pgTable("candidate_experience", {
  id: serial("id").primaryKey(),
  candidateId: integer("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  jobTitle: text("job_title").notNull(),
  companyName: text("company_name").notNull(),
  employmentType: text("employment_type").notNull(),
  industry: text("industry"),
  location: text("location"),
  startDate: text("start_date"),
  endDate: text("end_date"),
  currentlyWorking: boolean("currently_working").notNull().default(false),
  keyResponsibilities: text("key_responsibilities"),
  achievements: text("achievements"),
  lastDrawnSalary: text("last_drawn_salary"),
  noticePeriod: text("notice_period"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const masterSkillCategoriesTable = pgTable("master_skill_categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const masterSkillSubcategoriesTable = pgTable("master_skill_subcategories", {
  id: serial("id").primaryKey(),
  categoryId: integer("category_id").notNull().references(() => masterSkillCategoriesTable.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const masterSkillsTable = pgTable("master_skills", {
  id: serial("id").primaryKey(),
  categoryId: integer("category_id").notNull().references(() => masterSkillCategoriesTable.id, { onDelete: "cascade" }),
  subcategoryId: integer("subcategory_id").notNull().references(() => masterSkillSubcategoriesTable.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const candidateSkillsTable = pgTable("candidate_skills", {
  id: serial("id").primaryKey(),
  candidateId: integer("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  skillName: text("skill_name").notNull(),
  skillCategory: text("skill_category").notNull(),
  proficiencyLevel: text("proficiency_level").notNull(),
  yearsOfExperience: integer("years_of_experience"),
  isPrimary: boolean("is_primary").notNull().default(false),
  masterSkillId: integer("master_skill_id").references(() => masterSkillsTable.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const candidateCertificationsTable = pgTable("candidate_certifications", {
  id: serial("id").primaryKey(),
  candidateId: integer("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  certificationTitle: text("certification_title").notNull(),
  issuingOrganization: text("issuing_organization").notNull(),
  issueDate: text("issue_date").notNull(),
  expiryDate: text("expiry_date"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const candidateProjectsTable = pgTable("candidate_projects", {
  id: serial("id").primaryKey(),
  candidateId: integer("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  projectTitle: text("project_title").notNull(),
  projectType: text("project_type").notNull(),
  description: text("description").notNull(),
  toolsTechnologies: text("tools_technologies").notNull(),
  roleInProject: text("role_in_project").notNull(),
  projectLink: text("project_link"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const candidateStrengthsTable = pgTable("candidate_strengths", {
  id: serial("id").primaryKey(),
  candidateId: integer("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  type: text("type").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const candidateJobPreferencesTable = pgTable("candidate_job_preferences", {
  id: serial("id").primaryKey(),
  candidateId: integer("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }).unique(),
  preferredIndustries: jsonb("preferred_industries").notNull().default([]),
  preferredJobTypes: jsonb("preferred_job_types").notNull().default([]),
  preferredWorkModes: jsonb("preferred_work_modes").notNull().default([]),
  preferredLocations: jsonb("preferred_locations").notNull().default([]),
  expectedSalary: text("expected_salary"),
  currentSalary: text("current_salary"),
  availability: text("availability"),
  willingToRelocate: boolean("willing_to_relocate").notNull().default(false),
  availableToJoin: text("available_to_join"),
  preferredShiftTiming: text("preferred_shift_timing"),
  otherJobType: text("other_job_type"),
  otherWorkMode: text("other_work_mode"),
  otherShiftTiming: text("other_shift_timing"),
  otherIndustry: text("other_industry"),
  otherLocation: text("other_location"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const candidatePrivacySettingsTable = pgTable("candidate_privacy_settings", {
  id: serial("id").primaryKey(),
  candidateId: integer("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }).unique(),
  profileVisibility: text("profile_visibility").notNull().default("public"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const candidateSecuritySettingsTable = pgTable("candidate_security_settings", {
  id: serial("id").primaryKey(),
  candidateId: integer("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }).unique(),
  emailNotifications: boolean("email_notifications").notNull().default(true),
  whatsappNotifications: boolean("whatsapp_notifications").notNull().default(false),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const candidateProfileInsightsTable = pgTable("candidate_profile_insights", {
  id: serial("id").primaryKey(),
  candidateId: integer("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }).unique(),
  completionPercentage: integer("completion_percentage").notNull().default(0),
  basicInfoComplete: boolean("basic_info_complete").notNull().default(false),
  educationComplete: boolean("education_complete").notNull().default(false),
  experienceComplete: boolean("experience_complete").notNull().default(false),
  skillsComplete: boolean("skills_complete").notNull().default(false),
  certificationsComplete: boolean("certifications_complete").notNull().default(false),
  projectsComplete: boolean("projects_complete").notNull().default(false),
  preferencesComplete: boolean("preferences_complete").notNull().default(false),
  resumeScore: integer("resume_score"),
  aiSuggestions: jsonb("ai_suggestions").notNull().default([]),
  skillGapAnalysis: jsonb("skill_gap_analysis").notNull().default([]),
  aiJobMatchScore: integer("ai_job_match_score"),
  missingSections: jsonb("missing_sections").notNull().default([]),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const candidateDocumentsTable = pgTable("candidate_documents", {
  id: serial("id").primaryKey(),
  candidateId: integer("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  fileName: text("file_name").notNull(),
  fileType: text("file_type").notNull(),
  fileSize: integer("file_size"),
  fileUrl: text("file_url").notNull(),
  documentType: text("document_type").notNull().default("resume"),
  uploadedAt: timestamp("uploaded_at").notNull().defaultNow(),
});

// ─── JOBS ──────────────────────────────────────────────────────────────────────
export const publishedJobsTable = pgTable("published_jobs", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  company: text("company").notNull(),
  location: text("location").notNull(),
  salaryMin: integer("salary_min"),
  salaryMax: integer("salary_max"),
  salaryNegotiable: boolean("salary_negotiable").notNull().default(false),
  jobType: text("job_type").notNull().default("Full-time"),
  workMode: text("work_mode").notNull().default("On-site"),
  industry: text("industry"),
  jobCategory: text("job_category"),
  jobSubcategory: text("job_subcategory"),
  numberOfPositions: integer("number_of_positions").notNull().default(1),
  experienceLevel: text("experience_level"),
  experienceMin: integer("experience_min"),
  experienceMax: integer("experience_max"),
  requiredExperienceYears: integer("required_experience_years"),
  requiredEducation: text("required_education"),
  requiredDegree: text("required_degree"),
  requiredSkills: jsonb("required_skills").notNull().default([]),
  optionalCertifications: jsonb("optional_certifications").default([]),
  requiredCertifications: jsonb("required_certifications").default([]),
  requiredSubjects: jsonb("required_subjects").default([]),
  description: text("description").notNull(),
  jobOverview: text("job_overview"),
  responsibilities: text("responsibilities"),
  requirements: text("requirements"),
  benefits: text("benefits"),
  notes: text("notes"),
  status: text("status").notNull().default("draft"),
  visibility: text("visibility").notNull().default("public"),
  autoCloseOnDeadline: boolean("auto_close_on_deadline").notNull().default(false),
  applicationDeadline: timestamp("application_deadline"),
  postedBy: text("posted_by"),
  assignedRecruiterId: integer("assigned_recruiter_id"),
  department: text("department"),
  joiningDate: timestamp("joining_date"),
  employerId: integer("employer_id"),
  createdById: integer("created_by_id"),
  lastUpdatedById: integer("last_updated_by_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const jobApplicationsTable = pgTable("job_applications", {
  id: serial("id").primaryKey(),
  candidateId: integer("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  jobId: integer("job_id").notNull().references(() => publishedJobsTable.id, { onDelete: "cascade" }),
  status: text("status").notNull().default("pending"),
  coverLetter: text("cover_letter"),
  appliedAt: timestamp("applied_at").notNull().defaultNow(),
  interviewDate: text("interview_date"),
  recruiterNotes: text("recruiter_notes"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const savedJobsTable = pgTable("saved_jobs", {
  id: serial("id").primaryKey(),
  candidateId: integer("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  jobId: integer("job_id").notNull().references(() => publishedJobsTable.id, { onDelete: "cascade" }),
  savedAt: timestamp("saved_at").notNull().defaultNow(),
});

export const jobSkillsTable = pgTable("job_skills", {
  id: serial("id").primaryKey(),
  jobId: integer("job_id").notNull().references(() => publishedJobsTable.id, { onDelete: "cascade" }),
  skillId: integer("skill_id").notNull().references(() => masterSkillsTable.id, { onDelete: "cascade" }),
  skillName: text("skill_name").notNull(),
  categoryName: text("category_name"),
  subcategoryName: text("subcategory_name"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const notificationsTable = pgTable("notifications", {
  id: serial("id").primaryKey(),
  candidateId: integer("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  type: text("type").notNull().default("info"),
  title: text("title").notNull(),
  message: text("message").notNull(),
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const interviewEvaluationsTable = pgTable("interview_evaluations", {
  id: serial("id").primaryKey(),
  candidateId: integer("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  jobId: integer("job_id").notNull().references(() => publishedJobsTable.id, { onDelete: "cascade" }),
  applicationId: integer("application_id").references(() => jobApplicationsTable.id, { onDelete: "set null" }),
  interviewDate: text("interview_date").notNull(),
  interviewRound: integer("interview_round").notNull().default(1),
  interviewType: text("interview_type").notNull().default("physical"),
  interviewerName: text("interviewer_name").notNull(),
  generalNotes: text("general_notes"),
  profileInsights: jsonb("profile_insights").notNull().default({}),
  skillsEvaluation: jsonb("skills_evaluation").notNull().default([]),
  candidateSkillsEvaluation: jsonb("candidate_skills_evaluation").notNull().default([]),
  otherEvaluation: jsonb("other_evaluation").notNull().default([]),
  redFlags: jsonb("red_flags").notNull().default([]),
  redFlagOther: text("red_flag_other"),
  overallRating: text("overall_rating"),
  finalDecision: text("final_decision"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertCandidateSchema = createInsertSchema(candidateProfilesTable).omit({ id: true, createdAt: true, updatedAt: true });
export const insertEducationSchema = createInsertSchema(candidateEducationTable).omit({ id: true, createdAt: true });
export const insertExperienceSchema = createInsertSchema(candidateExperienceTable).omit({ id: true, createdAt: true });
export const insertSkillSchema = createInsertSchema(candidateSkillsTable).omit({ id: true, createdAt: true });
export const insertCertificationSchema = createInsertSchema(candidateCertificationsTable).omit({ id: true, createdAt: true });
export const insertProjectSchema = createInsertSchema(candidateProjectsTable).omit({ id: true, createdAt: true });
export const insertStrengthSchema = createInsertSchema(candidateStrengthsTable).omit({ id: true, createdAt: true });
export const insertPreferencesSchema = createInsertSchema(candidateJobPreferencesTable).omit({ id: true, createdAt: true });
export const insertPrivacySchema = createInsertSchema(candidatePrivacySettingsTable).omit({ id: true, updatedAt: true });
export const insertSecuritySchema = createInsertSchema(candidateSecuritySettingsTable).omit({ id: true, updatedAt: true });
export const insertDocumentSchema = createInsertSchema(candidateDocumentsTable).omit({ id: true, uploadedAt: true });

export const emailSettingsTable = pgTable("email_settings", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type CandidateProfile = typeof candidateProfilesTable.$inferSelect;
export type InsertCandidate = z.infer<typeof insertCandidateSchema>;
export type Education = typeof candidateEducationTable.$inferSelect;
export type Experience = typeof candidateExperienceTable.$inferSelect;
export type Skill = typeof candidateSkillsTable.$inferSelect;
export type Certification = typeof candidateCertificationsTable.$inferSelect;
export type Project = typeof candidateProjectsTable.$inferSelect;
export type Strength = typeof candidateStrengthsTable.$inferSelect;
export type JobPreferences = typeof candidateJobPreferencesTable.$inferSelect;
export type PrivacySettings = typeof candidatePrivacySettingsTable.$inferSelect;
export type SecuritySettings = typeof candidateSecuritySettingsTable.$inferSelect;
export type ProfileInsights = typeof candidateProfileInsightsTable.$inferSelect;
export type Document = typeof candidateDocumentsTable.$inferSelect;
