import { mysqlTable, text, int, boolean, timestamp, json, varchar } from "drizzle-orm/mysql-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const candidateProfilesTable = mysqlTable("candidate_profiles", {
  id: int("id").primaryKey().autoincrement(),
  fullName: varchar("full_name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  phone: varchar("phone", { length: 50 }).notNull(),
  cnic: varchar("cnic", { length: 50 }),
  dateOfBirth: varchar("date_of_birth", { length: 50 }),
  gender: varchar("gender", { length: 20 }),
  country: varchar("country", { length: 100 }),
  state: varchar("state", { length: 100 }),
  city: varchar("city", { length: 100 }),
  area: varchar("area", { length: 255 }),
  currentAddress: text("current_address"),
  socialProfile: varchar("social_profile", { length: 500 }),
  portfolioWebsite: varchar("portfolio_website", { length: 500 }),
  professionalSummary: text("professional_summary"),
  professionalOverview: text("professional_overview"),
  profilePhotoUrl: text("profile_photo_url"),
  passwordHash: varchar("password_hash", { length: 255 }),
  emailVerified: boolean("email_verified").notNull().default(false),
  phoneVerified: boolean("phone_verified").notNull().default(false),
  profileStatus: varchar("profile_status", { length: 50 }).notNull().default("draft"),
  currentStage: varchar("current_stage", { length: 50 }).notNull().default("applied"),
  skillBased: text("skill_based"),
  adminNotes: text("admin_notes"),
  adminAreasOfStrength: text("admin_areas_of_strength"),
  adminAreasOfImprovement: text("admin_areas_of_improvement"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow(),
});

export const candidateEducationTable = mysqlTable("candidate_education", {
  id: int("id").primaryKey().autoincrement(),
  candidateId: int("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  degreeLevel: varchar("degree_level", { length: 100 }).notNull(),
  degreeTitle: varchar("degree_title", { length: 255 }).notNull(),
  majorSubjects: varchar("major_subjects", { length: 500 }).notNull(),
  institute: varchar("institute", { length: 500 }).notNull(),
  startYear: varchar("start_year", { length: 10 }),
  completionYear: varchar("completion_year", { length: 10 }),
  currentlyStudying: boolean("currently_studying").notNull().default(false),
  percentage: varchar("percentage", { length: 20 }),
  otherDegreeLevel: varchar("other_degree_level", { length: 255 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const candidateExperienceTable = mysqlTable("candidate_experience", {
  id: int("id").primaryKey().autoincrement(),
  candidateId: int("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  jobTitle: varchar("job_title", { length: 255 }).notNull(),
  companyName: varchar("company_name", { length: 255 }).notNull(),
  employmentType: varchar("employment_type", { length: 50 }).notNull(),
  industry: varchar("industry", { length: 255 }),
  location: varchar("location", { length: 255 }),
  startDate: varchar("start_date", { length: 50 }),
  endDate: varchar("end_date", { length: 50 }),
  currentlyWorking: boolean("currently_working").notNull().default(false),
  keyResponsibilities: text("key_responsibilities"),
  achievements: text("achievements"),
  lastDrawnSalary: varchar("last_drawn_salary", { length: 50 }),
  noticePeriod: varchar("notice_period", { length: 50 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const masterSkillCategoriesTable = mysqlTable("master_skill_categories", {
  id: int("id").primaryKey().autoincrement(),
  name: varchar("name", { length: 255 }).notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const masterSkillSubcategoriesTable = mysqlTable("master_skill_subcategories", {
  id: int("id").primaryKey().autoincrement(),
  categoryId: int("category_id").notNull().references(() => masterSkillCategoriesTable.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const masterSkillsTable = mysqlTable("master_skills", {
  id: int("id").primaryKey().autoincrement(),
  categoryId: int("category_id").notNull().references(() => masterSkillCategoriesTable.id, { onDelete: "cascade" }),
  subcategoryId: int("subcategory_id").notNull().references(() => masterSkillSubcategoriesTable.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const candidateSkillsTable = mysqlTable("candidate_skills", {
  id: int("id").primaryKey().autoincrement(),
  candidateId: int("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  skillName: varchar("skill_name", { length: 255 }).notNull(),
  skillCategory: varchar("skill_category", { length: 255 }).notNull(),
  proficiencyLevel: varchar("proficiency_level", { length: 50 }).notNull(),
  yearsOfExperience: int("years_of_experience"),
  isPrimary: boolean("is_primary").notNull().default(false),
  masterSkillId: int("master_skill_id").references(() => masterSkillsTable.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const candidateCertificationsTable = mysqlTable("candidate_certifications", {
  id: int("id").primaryKey().autoincrement(),
  candidateId: int("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  certificationTitle: varchar("certification_title", { length: 500 }).notNull(),
  issuingOrganization: varchar("issuing_organization", { length: 500 }).notNull(),
  issueDate: varchar("issue_date", { length: 50 }).notNull(),
  expiryDate: varchar("expiry_date", { length: 50 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const candidateProjectsTable = mysqlTable("candidate_projects", {
  id: int("id").primaryKey().autoincrement(),
  candidateId: int("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  projectTitle: varchar("project_title", { length: 500 }).notNull(),
  projectType: varchar("project_type", { length: 100 }).notNull(),
  description: text("description").notNull(),
  toolsTechnologies: text("tools_technologies").notNull(),
  roleInProject: varchar("role_in_project", { length: 255 }).notNull(),
  projectLink: varchar("project_link", { length: 500 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const candidateStrengthsTable = mysqlTable("candidate_strengths", {
  id: int("id").primaryKey().autoincrement(),
  candidateId: int("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  type: varchar("type", { length: 50 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const candidateJobPreferencesTable = mysqlTable("candidate_job_preferences", {
  id: int("id").primaryKey().autoincrement(),
  candidateId: int("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }).unique(),
  preferredIndustries: json("preferred_industries").notNull().default([]),
  preferredJobTypes: json("preferred_job_types").notNull().default([]),
  preferredWorkModes: json("preferred_work_modes").notNull().default([]),
  preferredLocations: json("preferred_locations").notNull().default([]),
  expectedSalary: varchar("expected_salary", { length: 50 }),
  currentSalary: varchar("current_salary", { length: 50 }),
  availability: varchar("availability", { length: 100 }),
  willingToRelocate: boolean("willing_to_relocate").notNull().default(false),
  availableToJoin: varchar("available_to_join", { length: 100 }),
  preferredShiftTiming: varchar("preferred_shift_timing", { length: 100 }),
  otherJobType: varchar("other_job_type", { length: 255 }),
  otherWorkMode: varchar("other_work_mode", { length: 255 }),
  otherShiftTiming: varchar("other_shift_timing", { length: 255 }),
  otherIndustry: varchar("other_industry", { length: 255 }),
  otherLocation: varchar("other_location", { length: 255 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const candidatePrivacySettingsTable = mysqlTable("candidate_privacy_settings", {
  id: int("id").primaryKey().autoincrement(),
  candidateId: int("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }).unique(),
  profileVisibility: varchar("profile_visibility", { length: 50 }).notNull().default("public"),
  updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow(),
});

export const candidateSecuritySettingsTable = mysqlTable("candidate_security_settings", {
  id: int("id").primaryKey().autoincrement(),
  candidateId: int("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }).unique(),
  emailNotifications: boolean("email_notifications").notNull().default(true),
  whatsappNotifications: boolean("whatsapp_notifications").notNull().default(false),
  updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow(),
});

export const candidateProfileInsightsTable = mysqlTable("candidate_profile_insights", {
  id: int("id").primaryKey().autoincrement(),
  candidateId: int("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }).unique(),
  completionPercentage: int("completion_percentage").notNull().default(0),
  basicInfoComplete: boolean("basic_info_complete").notNull().default(false),
  educationComplete: boolean("education_complete").notNull().default(false),
  experienceComplete: boolean("experience_complete").notNull().default(false),
  skillsComplete: boolean("skills_complete").notNull().default(false),
  certificationsComplete: boolean("certifications_complete").notNull().default(false),
  projectsComplete: boolean("projects_complete").notNull().default(false),
  preferencesComplete: boolean("preferences_complete").notNull().default(false),
  resumeScore: int("resume_score"),
  aiSuggestions: json("ai_suggestions").notNull().default([]),
  skillGapAnalysis: json("skill_gap_analysis").notNull().default([]),
  aiJobMatchScore: int("ai_job_match_score"),
  missingSections: json("missing_sections").notNull().default([]),
  updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow(),
});

export const candidateDocumentsTable = mysqlTable("candidate_documents", {
  id: int("id").primaryKey().autoincrement(),
  candidateId: int("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  fileName: varchar("file_name", { length: 500 }).notNull(),
  fileType: varchar("file_type", { length: 50 }).notNull(),
  fileSize: int("file_size"),
  fileUrl: text("file_url").notNull(),
  documentType: varchar("document_type", { length: 50 }).notNull().default("resume"),
  uploadedAt: timestamp("uploaded_at").notNull().defaultNow(),
});

export const publishedJobsTable = mysqlTable("published_jobs", {
  id: int("id").primaryKey().autoincrement(),
  title: varchar("title", { length: 500 }).notNull(),
  company: varchar("company", { length: 255 }).notNull(),
  location: varchar("location", { length: 255 }).notNull(),
  salaryMin: int("salary_min"),
  salaryMax: int("salary_max"),
  salaryNegotiable: boolean("salary_negotiable").notNull().default(false),
  jobType: varchar("job_type", { length: 50 }).notNull().default("Full-time"),
  workMode: varchar("work_mode", { length: 50 }).notNull().default("On-site"),
  industry: varchar("industry", { length: 255 }),
  jobCategory: varchar("job_category", { length: 255 }),
  jobSubcategory: varchar("job_subcategory", { length: 255 }),
  numberOfPositions: int("number_of_positions").notNull().default(1),
  experienceLevel: varchar("experience_level", { length: 50 }),
  experienceMin: int("experience_min"),
  experienceMax: int("experience_max"),
  requiredExperienceYears: int("required_experience_years"),
  requiredEducation: varchar("required_education", { length: 255 }),
  requiredDegree: varchar("required_degree", { length: 255 }),
  requiredSkills: json("required_skills").notNull().default([]),
  optionalCertifications: json("optional_certifications").default([]),
  requiredCertifications: json("required_certifications").default([]),
  requiredSubjects: json("required_subjects").default([]),
  description: text("description").notNull(),
  jobOverview: text("job_overview"),
  responsibilities: text("responsibilities"),
  requirements: text("requirements"),
  benefits: text("benefits"),
  notes: text("notes"),
  status: varchar("status", { length: 50 }).notNull().default("draft"),
  visibility: varchar("visibility", { length: 50 }).notNull().default("public"),
  autoCloseOnDeadline: boolean("auto_close_on_deadline").notNull().default(false),
  applicationDeadline: timestamp("application_deadline"),
  postedBy: varchar("posted_by", { length: 255 }),
  assignedRecruiterId: int("assigned_recruiter_id"),
  department: varchar("department", { length: 255 }),
  joiningDate: timestamp("joining_date"),
  employerId: int("employer_id"),
  createdById: int("created_by_id"),
  lastUpdatedById: int("last_updated_by_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow(),
});

export const jobApplicationsTable = mysqlTable("job_applications", {
  id: int("id").primaryKey().autoincrement(),
  candidateId: int("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  jobId: int("job_id").notNull().references(() => publishedJobsTable.id, { onDelete: "cascade" }),
  status: varchar("status", { length: 50 }).notNull().default("pending"),
  coverLetter: text("cover_letter"),
  appliedAt: timestamp("applied_at").notNull().defaultNow(),
  interviewDate: varchar("interview_date", { length: 50 }),
  recruiterNotes: text("recruiter_notes"),
  updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow(),
});

export const savedJobsTable = mysqlTable("saved_jobs", {
  id: int("id").primaryKey().autoincrement(),
  candidateId: int("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  jobId: int("job_id").notNull().references(() => publishedJobsTable.id, { onDelete: "cascade" }),
  savedAt: timestamp("saved_at").notNull().defaultNow(),
});

export const jobSkillsTable = mysqlTable("job_skills", {
  id: int("id").primaryKey().autoincrement(),
  jobId: int("job_id").notNull().references(() => publishedJobsTable.id, { onDelete: "cascade" }),
  skillId: int("skill_id").notNull().references(() => masterSkillsTable.id, { onDelete: "cascade" }),
  skillName: varchar("skill_name", { length: 255 }).notNull(),
  categoryName: varchar("category_name", { length: 255 }),
  subcategoryName: varchar("subcategory_name", { length: 255 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const notificationsTable = mysqlTable("notifications", {
  id: int("id").primaryKey().autoincrement(),
  candidateId: int("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  type: varchar("type", { length: 50 }).notNull().default("info"),
  title: varchar("title", { length: 500 }).notNull(),
  message: text("message").notNull(),
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const interviewEvaluationsTable = mysqlTable("interview_evaluations", {
  id: int("id").primaryKey().autoincrement(),
  candidateId: int("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  jobId: int("job_id").notNull().references(() => publishedJobsTable.id, { onDelete: "cascade" }),
  applicationId: int("application_id").references(() => jobApplicationsTable.id, { onDelete: "set null" }),
  interviewDate: varchar("interview_date", { length: 50 }).notNull(),
  interviewRound: int("interview_round").notNull().default(1),
  interviewType: varchar("interview_type", { length: 50 }).notNull().default("physical"),
  interviewerName: varchar("interviewer_name", { length: 255 }).notNull(),
  generalNotes: text("general_notes"),
  profileInsights: json("profile_insights").notNull().default({}),
  skillsEvaluation: json("skills_evaluation").notNull().default([]),
  candidateSkillsEvaluation: json("candidate_skills_evaluation").notNull().default([]),
  otherEvaluation: json("other_evaluation").notNull().default([]),
  redFlags: json("red_flags").notNull().default([]),
  redFlagOther: text("red_flag_other"),
  overallRating: varchar("overall_rating", { length: 50 }),
  finalDecision: varchar("final_decision", { length: 50 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow(),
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

export const emailSettingsTable = mysqlTable("email_settings", {
  id: int("id").primaryKey().autoincrement(),
  key: varchar("key", { length: 255 }).notNull().unique(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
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
