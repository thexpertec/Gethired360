var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// db/index.ts
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";

// db/schema/index.ts
var schema_exports = {};
__export(schema_exports, {
  activityLogsTable: () => activityLogsTable,
  adminUsersTable: () => adminUsersTable,
  candidateCertificationsTable: () => candidateCertificationsTable,
  candidateDocumentsTable: () => candidateDocumentsTable,
  candidateEducationTable: () => candidateEducationTable,
  candidateExperienceTable: () => candidateExperienceTable,
  candidateJobPreferencesTable: () => candidateJobPreferencesTable,
  candidatePrivacySettingsTable: () => candidatePrivacySettingsTable,
  candidateProfileInsightsTable: () => candidateProfileInsightsTable,
  candidateProfilesTable: () => candidateProfilesTable,
  candidateProjectsTable: () => candidateProjectsTable,
  candidateSecuritySettingsTable: () => candidateSecuritySettingsTable,
  candidateSkillsTable: () => candidateSkillsTable,
  candidateStrengthsTable: () => candidateStrengthsTable,
  emailSettingsTable: () => emailSettingsTable,
  employerRequirementsTable: () => employerRequirementsTable,
  employersTable: () => employersTable,
  insertActivityLogSchema: () => insertActivityLogSchema,
  insertAdminUserSchema: () => insertAdminUserSchema,
  insertCandidateSchema: () => insertCandidateSchema,
  insertCertificationSchema: () => insertCertificationSchema,
  insertDocumentSchema: () => insertDocumentSchema,
  insertEducationSchema: () => insertEducationSchema,
  insertExperienceSchema: () => insertExperienceSchema,
  insertJobCategorySchema: () => insertJobCategorySchema,
  insertPreferencesSchema: () => insertPreferencesSchema,
  insertPrivacySchema: () => insertPrivacySchema,
  insertProjectSchema: () => insertProjectSchema,
  insertSecuritySchema: () => insertSecuritySchema,
  insertSkillSchema: () => insertSkillSchema,
  insertStrengthSchema: () => insertStrengthSchema,
  interviewEvaluationsTable: () => interviewEvaluationsTable,
  jobApplicationsExtTable: () => jobApplicationsExtTable,
  jobApplicationsTable: () => jobApplicationsTable,
  jobCategoriesTable: () => jobCategoriesTable,
  jobPipelineTable: () => jobPipelineTable,
  jobSkillsTable: () => jobSkillsTable,
  masterSkillCategoriesTable: () => masterSkillCategoriesTable,
  masterSkillSubcategoriesTable: () => masterSkillSubcategoriesTable,
  masterSkillsTable: () => masterSkillsTable,
  notificationsTable: () => notificationsTable,
  proposalCommentsTable: () => proposalCommentsTable,
  publishedJobsTable: () => publishedJobsTable,
  savedJobsTable: () => savedJobsTable,
  supportMessagesTable: () => supportMessagesTable
});

// db/schema/candidates.ts
import { mysqlTable, text, int, boolean, timestamp, json, varchar } from "drizzle-orm/mysql-core";
import { createInsertSchema } from "drizzle-zod";
var candidateProfilesTable = mysqlTable("candidate_profiles", {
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
  updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow()
});
var candidateEducationTable = mysqlTable("candidate_education", {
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
  createdAt: timestamp("created_at").notNull().defaultNow()
});
var candidateExperienceTable = mysqlTable("candidate_experience", {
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
  createdAt: timestamp("created_at").notNull().defaultNow()
});
var masterSkillCategoriesTable = mysqlTable("master_skill_categories", {
  id: int("id").primaryKey().autoincrement(),
  name: varchar("name", { length: 255 }).notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow()
});
var masterSkillSubcategoriesTable = mysqlTable("master_skill_subcategories", {
  id: int("id").primaryKey().autoincrement(),
  categoryId: int("category_id").notNull().references(() => masterSkillCategoriesTable.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow()
});
var masterSkillsTable = mysqlTable("master_skills", {
  id: int("id").primaryKey().autoincrement(),
  categoryId: int("category_id").notNull().references(() => masterSkillCategoriesTable.id, { onDelete: "cascade" }),
  subcategoryId: int("subcategory_id").notNull().references(() => masterSkillSubcategoriesTable.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow()
});
var candidateSkillsTable = mysqlTable("candidate_skills", {
  id: int("id").primaryKey().autoincrement(),
  candidateId: int("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  skillName: varchar("skill_name", { length: 255 }).notNull(),
  skillCategory: varchar("skill_category", { length: 255 }).notNull(),
  proficiencyLevel: varchar("proficiency_level", { length: 50 }).notNull(),
  yearsOfExperience: int("years_of_experience"),
  isPrimary: boolean("is_primary").notNull().default(false),
  masterSkillId: int("master_skill_id").references(() => masterSkillsTable.id),
  createdAt: timestamp("created_at").notNull().defaultNow()
});
var candidateCertificationsTable = mysqlTable("candidate_certifications", {
  id: int("id").primaryKey().autoincrement(),
  candidateId: int("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  certificationTitle: varchar("certification_title", { length: 500 }).notNull(),
  issuingOrganization: varchar("issuing_organization", { length: 500 }).notNull(),
  issueDate: varchar("issue_date", { length: 50 }).notNull(),
  expiryDate: varchar("expiry_date", { length: 50 }),
  createdAt: timestamp("created_at").notNull().defaultNow()
});
var candidateProjectsTable = mysqlTable("candidate_projects", {
  id: int("id").primaryKey().autoincrement(),
  candidateId: int("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  projectTitle: varchar("project_title", { length: 500 }).notNull(),
  projectType: varchar("project_type", { length: 100 }).notNull(),
  description: text("description").notNull(),
  toolsTechnologies: text("tools_technologies").notNull(),
  roleInProject: varchar("role_in_project", { length: 255 }).notNull(),
  projectLink: varchar("project_link", { length: 500 }),
  createdAt: timestamp("created_at").notNull().defaultNow()
});
var candidateStrengthsTable = mysqlTable("candidate_strengths", {
  id: int("id").primaryKey().autoincrement(),
  candidateId: int("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  type: varchar("type", { length: 50 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").notNull().defaultNow()
});
var candidateJobPreferencesTable = mysqlTable("candidate_job_preferences", {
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
  createdAt: timestamp("created_at").notNull().defaultNow()
});
var candidatePrivacySettingsTable = mysqlTable("candidate_privacy_settings", {
  id: int("id").primaryKey().autoincrement(),
  candidateId: int("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }).unique(),
  profileVisibility: varchar("profile_visibility", { length: 50 }).notNull().default("public"),
  updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow()
});
var candidateSecuritySettingsTable = mysqlTable("candidate_security_settings", {
  id: int("id").primaryKey().autoincrement(),
  candidateId: int("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }).unique(),
  emailNotifications: boolean("email_notifications").notNull().default(true),
  whatsappNotifications: boolean("whatsapp_notifications").notNull().default(false),
  updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow()
});
var candidateProfileInsightsTable = mysqlTable("candidate_profile_insights", {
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
  updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow()
});
var candidateDocumentsTable = mysqlTable("candidate_documents", {
  id: int("id").primaryKey().autoincrement(),
  candidateId: int("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  fileName: varchar("file_name", { length: 500 }).notNull(),
  fileType: varchar("file_type", { length: 50 }).notNull(),
  fileSize: int("file_size"),
  fileUrl: text("file_url").notNull(),
  documentType: varchar("document_type", { length: 50 }).notNull().default("resume"),
  uploadedAt: timestamp("uploaded_at").notNull().defaultNow()
});
var publishedJobsTable = mysqlTable("published_jobs", {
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
  updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow()
});
var jobApplicationsTable = mysqlTable("job_applications", {
  id: int("id").primaryKey().autoincrement(),
  candidateId: int("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  jobId: int("job_id").notNull().references(() => publishedJobsTable.id, { onDelete: "cascade" }),
  status: varchar("status", { length: 50 }).notNull().default("pending"),
  coverLetter: text("cover_letter"),
  appliedAt: timestamp("applied_at").notNull().defaultNow(),
  interviewDate: varchar("interview_date", { length: 50 }),
  recruiterNotes: text("recruiter_notes"),
  updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow()
});
var savedJobsTable = mysqlTable("saved_jobs", {
  id: int("id").primaryKey().autoincrement(),
  candidateId: int("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  jobId: int("job_id").notNull().references(() => publishedJobsTable.id, { onDelete: "cascade" }),
  savedAt: timestamp("saved_at").notNull().defaultNow()
});
var jobSkillsTable = mysqlTable("job_skills", {
  id: int("id").primaryKey().autoincrement(),
  jobId: int("job_id").notNull().references(() => publishedJobsTable.id, { onDelete: "cascade" }),
  skillId: int("skill_id").notNull().references(() => masterSkillsTable.id, { onDelete: "cascade" }),
  skillName: varchar("skill_name", { length: 255 }).notNull(),
  categoryName: varchar("category_name", { length: 255 }),
  subcategoryName: varchar("subcategory_name", { length: 255 }),
  createdAt: timestamp("created_at").notNull().defaultNow()
});
var notificationsTable = mysqlTable("notifications", {
  id: int("id").primaryKey().autoincrement(),
  candidateId: int("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  type: varchar("type", { length: 50 }).notNull().default("info"),
  title: varchar("title", { length: 500 }).notNull(),
  message: text("message").notNull(),
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow()
});
var interviewEvaluationsTable = mysqlTable("interview_evaluations", {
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
  updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow()
});
var insertCandidateSchema = createInsertSchema(candidateProfilesTable).omit({ id: true, createdAt: true, updatedAt: true });
var insertEducationSchema = createInsertSchema(candidateEducationTable).omit({ id: true, createdAt: true });
var insertExperienceSchema = createInsertSchema(candidateExperienceTable).omit({ id: true, createdAt: true });
var insertSkillSchema = createInsertSchema(candidateSkillsTable).omit({ id: true, createdAt: true });
var insertCertificationSchema = createInsertSchema(candidateCertificationsTable).omit({ id: true, createdAt: true });
var insertProjectSchema = createInsertSchema(candidateProjectsTable).omit({ id: true, createdAt: true });
var insertStrengthSchema = createInsertSchema(candidateStrengthsTable).omit({ id: true, createdAt: true });
var insertPreferencesSchema = createInsertSchema(candidateJobPreferencesTable).omit({ id: true, createdAt: true });
var insertPrivacySchema = createInsertSchema(candidatePrivacySettingsTable).omit({ id: true, updatedAt: true });
var insertSecuritySchema = createInsertSchema(candidateSecuritySettingsTable).omit({ id: true, updatedAt: true });
var insertDocumentSchema = createInsertSchema(candidateDocumentsTable).omit({ id: true, uploadedAt: true });
var emailSettingsTable = mysqlTable("email_settings", {
  id: int("id").primaryKey().autoincrement(),
  key: varchar("key", { length: 255 }).notNull().unique(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow()
});

// db/schema/support-messages.ts
import { mysqlTable as mysqlTable2, int as int2, text as text2, timestamp as timestamp2, boolean as boolean2, varchar as varchar2 } from "drizzle-orm/mysql-core";
var supportMessagesTable = mysqlTable2("support_messages", {
  id: int2("id").primaryKey().autoincrement(),
  candidateId: int2("candidate_id").references(() => candidateProfilesTable.id),
  senderName: varchar2("sender_name", { length: 255 }).notNull(),
  senderEmail: varchar2("sender_email", { length: 255 }).notNull(),
  subject: varchar2("subject", { length: 500 }).notNull(),
  message: text2("message").notNull(),
  isRead: boolean2("is_read").default(false),
  repliedAt: timestamp2("replied_at"),
  createdAt: timestamp2("created_at").defaultNow()
});

// db/schema/admin.ts
import { mysqlTable as mysqlTable3, text as text3, int as int3, boolean as boolean3, timestamp as timestamp3, json as json2, varchar as varchar3, decimal } from "drizzle-orm/mysql-core";
import { createInsertSchema as createInsertSchema2 } from "drizzle-zod";
var adminUsersTable = mysqlTable3("admin_users", {
  id: int3("id").primaryKey().autoincrement(),
  fullName: varchar3("full_name", { length: 255 }).notNull(),
  email: varchar3("email", { length: 255 }).notNull().unique(),
  passwordHash: varchar3("password_hash", { length: 255 }).notNull(),
  role: varchar3("role", { length: 50 }).notNull().default("recruiter"),
  phone: varchar3("phone", { length: 50 }),
  avatar: text3("avatar"),
  isActive: boolean3("is_active").notNull().default(true),
  createdAt: timestamp3("created_at").notNull().defaultNow(),
  updatedAt: timestamp3("updated_at").notNull().defaultNow().onUpdateNow()
});
var jobCategoriesTable = mysqlTable3("job_categories", {
  id: int3("id").primaryKey().autoincrement(),
  name: varchar3("name", { length: 255 }).notNull(),
  parentId: int3("parent_id"),
  createdAt: timestamp3("created_at").notNull().defaultNow()
});
var jobApplicationsExtTable = mysqlTable3("job_applications_ext", {
  id: int3("id").primaryKey().autoincrement(),
  candidateId: int3("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  jobId: int3("job_id").notNull().references(() => publishedJobsTable.id, { onDelete: "cascade" }),
  status: varchar3("status", { length: 50 }).notNull().default("pending"),
  pipelineStage: varchar3("pipeline_stage", { length: 50 }).notNull().default("applied"),
  matchScore: int3("match_score"),
  screeningScore: int3("screening_score"),
  screeningInsights: json2("screening_insights"),
  coverLetter: text3("cover_letter"),
  source: varchar3("source", { length: 50 }).default("direct"),
  appliedAt: timestamp3("applied_at").notNull().defaultNow(),
  updatedAt: timestamp3("updated_at").notNull().defaultNow().onUpdateNow()
});
var jobPipelineTable = mysqlTable3("job_pipeline", {
  id: int3("id").primaryKey().autoincrement(),
  applicationId: int3("application_id").notNull().references(() => jobApplicationsExtTable.id, { onDelete: "cascade" }),
  jobId: int3("job_id").notNull().references(() => publishedJobsTable.id, { onDelete: "cascade" }),
  candidateId: int3("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  stage: varchar3("stage", { length: 50 }).notNull().default("applied"),
  updatedBy: int3("updated_by"),
  notes: text3("notes"),
  createdAt: timestamp3("created_at").notNull().defaultNow(),
  updatedAt: timestamp3("updated_at").notNull().defaultNow().onUpdateNow()
});
var activityLogsTable = mysqlTable3("activity_logs", {
  id: int3("id").primaryKey().autoincrement(),
  entityType: varchar3("entity_type", { length: 100 }).notNull(),
  entityId: int3("entity_id").notNull(),
  action: varchar3("action", { length: 100 }).notNull(),
  description: text3("description").notNull(),
  performedBy: int3("performed_by"),
  performedByName: varchar3("performed_by_name", { length: 255 }),
  metadata: json2("metadata"),
  createdAt: timestamp3("created_at").notNull().defaultNow()
});
var employersTable = mysqlTable3("employers", {
  id: int3("id").primaryKey().autoincrement(),
  employerName: varchar3("employer_name", { length: 255 }).notNull(),
  email: varchar3("email", { length: 255 }).notNull().unique(),
  phone: varchar3("phone", { length: 50 }),
  passwordHash: varchar3("password_hash", { length: 255 }),
  designation: varchar3("designation", { length: 255 }),
  companyName: varchar3("company_name", { length: 255 }).notNull(),
  industry: varchar3("industry", { length: 255 }),
  companySize: varchar3("company_size", { length: 50 }),
  website: varchar3("website", { length: 500 }),
  location: varchar3("location", { length: 255 }),
  aboutCompany: text3("about_company"),
  isActive: boolean3("is_active").notNull().default(true),
  createdAt: timestamp3("created_at").notNull().defaultNow(),
  updatedAt: timestamp3("updated_at").notNull().defaultNow().onUpdateNow()
});
var employerRequirementsTable = mysqlTable3("employer_requirements", {
  id: int3("id").primaryKey().autoincrement(),
  employerId: int3("employer_id").references(() => employersTable.id, { onDelete: "set null" }),
  companyName: varchar3("company_name", { length: 255 }).notNull(),
  companyAddress: text3("company_address"),
  contactPerson: varchar3("contact_person", { length: 255 }),
  contactEmail: varchar3("contact_email", { length: 255 }),
  contactPhone: varchar3("contact_phone", { length: 50 }),
  jobTitle: varchar3("job_title", { length: 500 }).notNull(),
  department: varchar3("department", { length: 255 }),
  jobCategory: varchar3("job_category", { length: 255 }),
  jobSubcategory: varchar3("job_subcategory", { length: 255 }),
  numberOfPositions: int3("number_of_positions").notNull().default(1),
  jobType: varchar3("job_type", { length: 50 }).notNull().default("Full-time"),
  workMode: varchar3("work_mode", { length: 50 }).notNull().default("On-site"),
  location: varchar3("location", { length: 255 }),
  experienceMin: int3("experience_min"),
  experienceMax: int3("experience_max"),
  requiredEducation: varchar3("required_education", { length: 255 }),
  requiredDegree: varchar3("required_degree", { length: 255 }),
  requiredSkills: json2("required_skills").notNull().default([]),
  skillIds: json2("skill_ids").notNull().default([]),
  preferredCertifications: json2("preferred_certifications").notNull().default([]),
  salaryMin: int3("salary_min"),
  salaryMax: int3("salary_max"),
  salaryNegotiable: boolean3("salary_negotiable").notNull().default(false),
  joiningDate: varchar3("joining_date", { length: 50 }),
  jobDescription: text3("job_description"),
  responsibilities: text3("responsibilities"),
  additionalRequirements: text3("additional_requirements"),
  benefits: text3("benefits"),
  status: varchar3("status", { length: 50 }).notNull().default("submitted"),
  priority: varchar3("priority", { length: 50 }).notNull().default("normal"),
  convertedJobId: int3("converted_job_id").references(() => publishedJobsTable.id, { onDelete: "set null" }),
  termsAndConditions: text3("terms_and_conditions"),
  proposedCharges: decimal("proposed_charges", { precision: 12, scale: 2 }),
  chargesType: varchar3("charges_type", { length: 50 }).default("per_hire"),
  chargesNotes: text3("charges_notes"),
  paymentStatus: varchar3("payment_status", { length: 50 }).notNull().default("unpaid"),
  payments: json2("payments").notNull().default([]),
  selectedPackage: varchar3("selected_package", { length: 100 }),
  jobStage: varchar3("job_stage", { length: 50 }).notNull().default("requirement"),
  adminNotes: text3("admin_notes"),
  submittedBy: varchar3("submitted_by", { length: 255 }),
  createdAt: timestamp3("created_at").notNull().defaultNow(),
  updatedAt: timestamp3("updated_at").notNull().defaultNow().onUpdateNow()
});
var proposalCommentsTable = mysqlTable3("proposal_comments", {
  id: int3("id").primaryKey().autoincrement(),
  requirementId: int3("requirement_id").notNull().references(() => employerRequirementsTable.id, { onDelete: "cascade" }),
  name: varchar3("name", { length: 255 }).notNull(),
  comment: text3("comment").notNull(),
  status: varchar3("status", { length: 50 }).notNull().default("approved"),
  createdAt: timestamp3("created_at").notNull().defaultNow()
});
var insertAdminUserSchema = createInsertSchema2(adminUsersTable).omit({ id: true, createdAt: true, updatedAt: true });
var insertJobCategorySchema = createInsertSchema2(jobCategoriesTable).omit({ id: true, createdAt: true });
var insertActivityLogSchema = createInsertSchema2(activityLogsTable).omit({ id: true, createdAt: true });

// db/index.ts
if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Format: mysql://user:pass@host:port/database"
  );
}
var pool = mysql.createPool(process.env.DATABASE_URL);
var db = drizzle(pool, { schema: schema_exports, mode: "default" });

// api-server/src/seed.ts
import { eq as eq2, sql } from "drizzle-orm";
import bcrypt from "bcryptjs";

// db/db-helpers.ts
import { eq } from "drizzle-orm";
async function insertAndReturn(table, values) {
  const result = await db.insert(table).values(values);
  const insertId = result[0]?.insertId;
  if (!insertId) return null;
  const [row] = await db.select().from(table).where(eq(table.id, insertId));
  return row || null;
}

// api-server/src/seed.ts
var hash = (pw) => bcrypt.hashSync(pw, 10);
var DEFAULT_PW = hash("password123");
var PAKISTAN_CITIES = [
  { city: "Islamabad", state: "Islamabad Capital Territory", area: "F-8" },
  { city: "Lahore", state: "Punjab", area: "Gulberg" },
  { city: "Karachi", state: "Sindh", area: "Clifton" },
  { city: "Rawalpindi", state: "Punjab", area: "Satellite Town" },
  { city: "Faisalabad", state: "Punjab", area: "Madina Town" },
  { city: "Peshawar", state: "Khyber Pakhtunkhwa", area: "Hayatabad" },
  { city: "Multan", state: "Punjab", area: "Bosan Road" },
  { city: "Sialkot", state: "Punjab", area: "Cantt" },
  { city: "Quetta", state: "Balochistan", area: "Jinnah Town" },
  { city: "Hyderabad", state: "Sindh", area: "Latifabad" }
];
async function seedSkillCategories() {
  console.log("Seeding skill categories...");
  const categories = [
    {
      name: "Information Technology",
      subcategories: [
        { name: "Frontend Development", skills: ["React", "Angular", "Vue.js", "Next.js", "TypeScript", "HTML/CSS", "Tailwind CSS", "jQuery", "Bootstrap", "Svelte"] },
        { name: "Backend Development", skills: ["Node.js", "Python", "Java", "PHP", "C#", ".NET", "Go", "Ruby on Rails", "Express.js", "NestJS", "Django", "Laravel", "Spring Boot"] },
        { name: "Mobile Development", skills: ["React Native", "Flutter", "Swift", "Kotlin", "Dart", "Ionic", "Xamarin"] },
        { name: "DevOps & Cloud", skills: ["AWS", "Azure", "GCP", "Docker", "Kubernetes", "Jenkins", "Terraform", "CI/CD", "Linux Administration", "Nginx"] },
        { name: "Database", skills: ["PostgreSQL", "MySQL", "MongoDB", "Redis", "SQL Server", "Oracle DB", "Firebase", "DynamoDB", "Elasticsearch"] },
        { name: "AI & Machine Learning", skills: ["TensorFlow", "PyTorch", "Scikit-learn", "NLP", "Computer Vision", "Deep Learning", "OpenAI API", "LangChain", "Data Analysis"] },
        { name: "Quality Assurance", skills: ["Selenium", "Cypress", "Jest", "Playwright", "Manual Testing", "API Testing", "Performance Testing", "Test Automation"] },
        { name: "Cybersecurity", skills: ["Penetration Testing", "Network Security", "SIEM", "Ethical Hacking", "Compliance (ISO 27001)", "Firewalls", "Vulnerability Assessment"] }
      ]
    },
    {
      name: "Design & Creative",
      subcategories: [
        { name: "UI/UX Design", skills: ["Figma", "Adobe XD", "Sketch", "Wireframing", "Prototyping", "User Research", "Design Systems", "Responsive Design"] },
        { name: "Graphic Design", skills: ["Adobe Photoshop", "Adobe Illustrator", "Canva", "InDesign", "CorelDRAW", "Brand Identity", "Typography"] },
        { name: "Video & Animation", skills: ["After Effects", "Premiere Pro", "DaVinci Resolve", "Motion Graphics", "3D Animation", "Blender"] }
      ]
    },
    {
      name: "Digital Marketing",
      subcategories: [
        { name: "SEO & Content", skills: ["SEO Strategy", "Content Writing", "Copywriting", "Blog Management", "Keyword Research", "Google Analytics", "Technical SEO"] },
        { name: "Social Media", skills: ["Facebook Ads", "Instagram Marketing", "LinkedIn Marketing", "TikTok Marketing", "Social Media Strategy", "Community Management"] },
        { name: "Paid Advertising", skills: ["Google Ads", "PPC Management", "Display Advertising", "Programmatic Ads", "Retargeting", "Campaign Optimization"] },
        { name: "Email Marketing", skills: ["Mailchimp", "HubSpot", "Email Automation", "Newsletter Design", "A/B Testing", "Drip Campaigns"] }
      ]
    },
    {
      name: "Business & Management",
      subcategories: [
        { name: "Project Management", skills: ["Agile/Scrum", "JIRA", "Trello", "Risk Management", "Stakeholder Management", "PMP", "Kanban", "Resource Planning"] },
        { name: "Business Analysis", skills: ["Requirements Gathering", "Process Mapping", "Data Modeling", "SWOT Analysis", "Gap Analysis", "Business Process Improvement"] },
        { name: "Sales & BD", skills: ["B2B Sales", "Lead Generation", "CRM (Salesforce)", "Negotiation", "Client Relationship Management", "Proposal Writing"] },
        { name: "Human Resources", skills: ["Talent Acquisition", "Employee Engagement", "Performance Management", "HR Analytics", "Payroll Management", "Labor Law Compliance"] }
      ]
    },
    {
      name: "Finance & Accounting",
      subcategories: [
        { name: "Accounting", skills: ["Financial Reporting", "Bookkeeping", "Tax Filing", "Auditing", "QuickBooks", "SAP", "Tally", "IFRS"] },
        { name: "Financial Analysis", skills: ["Financial Modeling", "Budgeting", "Forecasting", "Investment Analysis", "Risk Assessment", "Valuation"] }
      ]
    },
    {
      name: "Engineering",
      subcategories: [
        { name: "Electrical Engineering", skills: ["Circuit Design", "PLC Programming", "AutoCAD Electrical", "Power Systems", "Embedded Systems", "IoT"] },
        { name: "Mechanical Engineering", skills: ["SolidWorks", "AutoCAD", "HVAC", "Manufacturing Processes", "Quality Control", "Six Sigma"] },
        { name: "Civil Engineering", skills: ["Structural Analysis", "AutoCAD Civil", "Project Estimation", "Surveying", "Construction Management"] }
      ]
    }
  ];
  for (const cat of categories) {
    let catRow;
    try {
      catRow = await insertAndReturn(masterSkillCategoriesTable, { name: cat.name });
    } catch (e) {
      if (e?.code === "ER_DUP_ENTRY") continue;
      throw e;
    }
    if (!catRow) continue;
    for (const sub of cat.subcategories) {
      const subRow = await insertAndReturn(masterSkillSubcategoriesTable, { categoryId: catRow.id, name: sub.name });
      for (const skill of sub.skills) {
        await db.insert(masterSkillsTable).values({ categoryId: catRow.id, subcategoryId: subRow.id, name: skill });
      }
    }
  }
  console.log(`  \u2713 ${categories.length} categories, ${categories.reduce((a, c) => a + c.subcategories.length, 0)} subcategories, ${categories.reduce((a, c) => a + c.subcategories.reduce((b, s) => b + s.skills.length, 0), 0)} skills`);
}
async function seedCandidates() {
  console.log("Seeding candidates...");
  const candidates = [
    {
      fullName: "Fatima Zahra Khan",
      email: "fatima.khan@example.com",
      phone: "0301-2345678",
      gender: "Female",
      dateOfBirth: "1996-03-15",
      cnic: "61101-1234567-8",
      ...PAKISTAN_CITIES[0],
      country: "Pakistan",
      professionalSummary: "Full-stack developer with 5+ years of experience building scalable web applications using React, Node.js, and PostgreSQL. Passionate about clean architecture and user-centric design.",
      profileStatus: "verified",
      currentStage: "applied",
      skillBased: "White Collar",
      education: [
        { degreeLevel: "Master's", degreeTitle: "MS Computer Science", majorSubjects: "Software Engineering, AI", institute: "COMSATS University Islamabad", startYear: "2018", completionYear: "2020", percentage: "88%" },
        { degreeLevel: "Bachelor's", degreeTitle: "BS Computer Science", majorSubjects: "Programming, Data Structures, Databases", institute: "FAST-NUCES Islamabad", startYear: "2014", completionYear: "2018", percentage: "82%" }
      ],
      experience: [
        { jobTitle: "Senior Full-Stack Developer", companyName: "Systems Limited", employmentType: "Full-time", industry: "Information Technology", location: "Lahore", startDate: "2021-01", currentlyWorking: true, keyResponsibilities: "Lead frontend architecture using React/Next.js, mentor junior developers, implement CI/CD pipelines", lastDrawnSalary: "280,000 PKR" },
        { jobTitle: "Software Engineer", companyName: "Netsol Technologies", employmentType: "Full-time", industry: "Information Technology", location: "Lahore", startDate: "2018-07", endDate: "2020-12", keyResponsibilities: "Developed RESTful APIs, database optimization, unit testing" }
      ],
      skills: [
        { skillName: "React", skillCategory: "Information Technology", proficiencyLevel: "Expert", yearsOfExperience: 5 },
        { skillName: "Node.js", skillCategory: "Information Technology", proficiencyLevel: "Expert", yearsOfExperience: 5 },
        { skillName: "TypeScript", skillCategory: "Information Technology", proficiencyLevel: "Advanced", yearsOfExperience: 4 },
        { skillName: "PostgreSQL", skillCategory: "Information Technology", proficiencyLevel: "Advanced", yearsOfExperience: 4 },
        { skillName: "AWS", skillCategory: "Information Technology", proficiencyLevel: "Intermediate", yearsOfExperience: 2 }
      ],
      certifications: [
        { certificationTitle: "AWS Certified Solutions Architect", issuingOrganization: "Amazon Web Services", issueDate: "2023-06" }
      ],
      preferences: { preferredIndustries: ["Information Technology", "FinTech"], preferredJobTypes: ["Full-time"], preferredWorkModes: ["Remote", "Hybrid"], preferredLocations: ["Islamabad", "Lahore", "Remote"], expectedSalary: "350,000 PKR", currentSalary: "280,000 PKR", availability: "Immediately", willingToRelocate: true }
    },
    {
      fullName: "Muhammad Usman Ali",
      email: "usman.ali@example.com",
      phone: "0333-9876543",
      gender: "Male",
      dateOfBirth: "1993-08-22",
      cnic: "35202-9876543-1",
      ...PAKISTAN_CITIES[1],
      country: "Pakistan",
      professionalSummary: "DevOps engineer with expertise in AWS, Docker, Kubernetes, and CI/CD pipelines. 7 years of experience managing cloud infrastructure for high-traffic applications.",
      profileStatus: "verified",
      currentStage: "applied",
      skillBased: "White Collar",
      education: [
        { degreeLevel: "Bachelor's", degreeTitle: "BS Information Technology", majorSubjects: "Networking, Cloud Computing", institute: "University of Engineering & Technology Lahore", startYear: "2011", completionYear: "2015", percentage: "78%" }
      ],
      experience: [
        { jobTitle: "Lead DevOps Engineer", companyName: "Arbisoft", employmentType: "Full-time", industry: "Information Technology", location: "Lahore", startDate: "2020-03", currentlyWorking: true, keyResponsibilities: "Managing AWS infrastructure, implementing Kubernetes clusters, setting up monitoring with Prometheus/Grafana", lastDrawnSalary: "350,000 PKR" },
        { jobTitle: "DevOps Engineer", companyName: "10Pearls", employmentType: "Full-time", industry: "Information Technology", location: "Islamabad", startDate: "2017-01", endDate: "2020-02", keyResponsibilities: "CI/CD pipeline setup, Docker containerization, server management" },
        { jobTitle: "System Administrator", companyName: "PTCL", employmentType: "Full-time", industry: "Telecommunications", location: "Islamabad", startDate: "2015-06", endDate: "2016-12", keyResponsibilities: "Linux server administration, network monitoring" }
      ],
      skills: [
        { skillName: "AWS", skillCategory: "Information Technology", proficiencyLevel: "Expert", yearsOfExperience: 6 },
        { skillName: "Docker", skillCategory: "Information Technology", proficiencyLevel: "Expert", yearsOfExperience: 5 },
        { skillName: "Kubernetes", skillCategory: "Information Technology", proficiencyLevel: "Advanced", yearsOfExperience: 4 },
        { skillName: "Terraform", skillCategory: "Information Technology", proficiencyLevel: "Advanced", yearsOfExperience: 3 },
        { skillName: "Jenkins", skillCategory: "Information Technology", proficiencyLevel: "Advanced", yearsOfExperience: 5 },
        { skillName: "Linux Administration", skillCategory: "Information Technology", proficiencyLevel: "Expert", yearsOfExperience: 7 }
      ],
      certifications: [
        { certificationTitle: "AWS Certified DevOps Engineer - Professional", issuingOrganization: "Amazon Web Services", issueDate: "2022-01" },
        { certificationTitle: "Certified Kubernetes Administrator (CKA)", issuingOrganization: "CNCF", issueDate: "2021-09" }
      ],
      preferences: { preferredIndustries: ["Information Technology", "Cloud Computing"], preferredJobTypes: ["Full-time", "Contract"], preferredWorkModes: ["Remote"], preferredLocations: ["Lahore", "Remote"], expectedSalary: "450,000 PKR", currentSalary: "350,000 PKR", availability: "1 month notice", willingToRelocate: false }
    },
    {
      fullName: "Ayesha Siddiqui",
      email: "ayesha.siddiqui@example.com",
      phone: "0321-5551234",
      gender: "Female",
      dateOfBirth: "1998-11-05",
      cnic: "42101-5551234-6",
      ...PAKISTAN_CITIES[2],
      country: "Pakistan",
      professionalSummary: "UI/UX Designer with a keen eye for aesthetics and deep understanding of user behavior. Experienced in designing mobile apps, web platforms, and design systems for startups and enterprises.",
      profileStatus: "verified",
      currentStage: "shortlisted",
      skillBased: "White Collar",
      education: [
        { degreeLevel: "Bachelor's", degreeTitle: "BFA Visual Communication", majorSubjects: "Graphic Design, Typography, Digital Media", institute: "Indus Valley School of Art & Architecture", startYear: "2016", completionYear: "2020", percentage: "85%" }
      ],
      experience: [
        { jobTitle: "Senior UI/UX Designer", companyName: "Airlift (ex)", employmentType: "Full-time", industry: "Technology/Startup", location: "Lahore", startDate: "2021-06", endDate: "2023-08", keyResponsibilities: "Led design system creation, conducted user research, designed consumer app experiences for 2M+ users", lastDrawnSalary: "200,000 PKR" },
        { jobTitle: "UI Designer", companyName: "VentureDive", employmentType: "Full-time", industry: "Information Technology", location: "Karachi", startDate: "2020-02", endDate: "2021-05", keyResponsibilities: "Mobile app UI design, wireframing, prototyping" }
      ],
      skills: [
        { skillName: "Figma", skillCategory: "Design & Creative", proficiencyLevel: "Expert", yearsOfExperience: 4 },
        { skillName: "Adobe XD", skillCategory: "Design & Creative", proficiencyLevel: "Advanced", yearsOfExperience: 3 },
        { skillName: "User Research", skillCategory: "Design & Creative", proficiencyLevel: "Advanced", yearsOfExperience: 3 },
        { skillName: "Prototyping", skillCategory: "Design & Creative", proficiencyLevel: "Expert", yearsOfExperience: 4 },
        { skillName: "Design Systems", skillCategory: "Design & Creative", proficiencyLevel: "Advanced", yearsOfExperience: 2 },
        { skillName: "HTML/CSS", skillCategory: "Information Technology", proficiencyLevel: "Intermediate", yearsOfExperience: 2 }
      ],
      preferences: { preferredIndustries: ["Information Technology", "E-commerce", "FinTech"], preferredJobTypes: ["Full-time", "Freelance"], preferredWorkModes: ["Hybrid", "Remote"], preferredLocations: ["Karachi", "Remote"], expectedSalary: "250,000 PKR", currentSalary: "200,000 PKR", availability: "Immediately", willingToRelocate: false }
    },
    {
      fullName: "Bilal Ahmed Qureshi",
      email: "bilal.qureshi@example.com",
      phone: "0345-7778899",
      gender: "Male",
      dateOfBirth: "1991-05-12",
      cnic: "37405-7778899-3",
      ...PAKISTAN_CITIES[3],
      country: "Pakistan",
      professionalSummary: "Seasoned project manager with PMP certification and 10+ years of experience delivering complex IT projects. Expert in Agile/Scrum methodologies and cross-functional team leadership.",
      profileStatus: "verified",
      currentStage: "interview",
      skillBased: "White Collar",
      education: [
        { degreeLevel: "Master's", degreeTitle: "MBA Project Management", majorSubjects: "Project Management, Operations", institute: "IBA Karachi", startYear: "2016", completionYear: "2018", percentage: "84%" },
        { degreeLevel: "Bachelor's", degreeTitle: "BS Software Engineering", majorSubjects: "Software Engineering, Databases", institute: "NUST Islamabad", startYear: "2009", completionYear: "2013", percentage: "79%" }
      ],
      experience: [
        { jobTitle: "Senior Project Manager", companyName: "i2c Inc.", employmentType: "Full-time", industry: "FinTech", location: "Lahore", startDate: "2019-04", currentlyWorking: true, keyResponsibilities: "Managing portfolio of 5+ projects, stakeholder communication, resource allocation, budget tracking", lastDrawnSalary: "450,000 PKR" },
        { jobTitle: "Project Manager", companyName: "TPS Pakistan", employmentType: "Full-time", industry: "FinTech", location: "Karachi", startDate: "2015-06", endDate: "2019-03", keyResponsibilities: "Led payment gateway integration projects, Agile ceremonies, sprint planning" }
      ],
      skills: [
        { skillName: "Agile/Scrum", skillCategory: "Business & Management", proficiencyLevel: "Expert", yearsOfExperience: 8 },
        { skillName: "JIRA", skillCategory: "Business & Management", proficiencyLevel: "Expert", yearsOfExperience: 7 },
        { skillName: "Stakeholder Management", skillCategory: "Business & Management", proficiencyLevel: "Expert", yearsOfExperience: 8 },
        { skillName: "Risk Management", skillCategory: "Business & Management", proficiencyLevel: "Advanced", yearsOfExperience: 6 },
        { skillName: "PMP", skillCategory: "Business & Management", proficiencyLevel: "Expert", yearsOfExperience: 5 }
      ],
      certifications: [
        { certificationTitle: "Project Management Professional (PMP)", issuingOrganization: "PMI", issueDate: "2019-02" },
        { certificationTitle: "Certified Scrum Master (CSM)", issuingOrganization: "Scrum Alliance", issueDate: "2017-10" }
      ],
      preferences: { preferredIndustries: ["FinTech", "Information Technology", "Banking"], preferredJobTypes: ["Full-time"], preferredWorkModes: ["On-site", "Hybrid"], preferredLocations: ["Islamabad", "Lahore", "Rawalpindi"], expectedSalary: "550,000 PKR", currentSalary: "450,000 PKR", availability: "1 month notice", willingToRelocate: true }
    },
    {
      fullName: "Zara Noor Malik",
      email: "zara.malik@example.com",
      phone: "0312-1112233",
      gender: "Female",
      dateOfBirth: "1999-07-20",
      cnic: "61101-1112233-4",
      ...PAKISTAN_CITIES[0],
      country: "Pakistan",
      professionalSummary: "Digital marketing specialist with expertise in SEO, social media, and performance marketing. Have grown organic traffic by 400%+ for multiple Pakistani startups.",
      profileStatus: "reviewed",
      currentStage: "applied",
      skillBased: "White Collar",
      education: [
        { degreeLevel: "Bachelor's", degreeTitle: "BBA Marketing", majorSubjects: "Digital Marketing, Consumer Behavior, Branding", institute: "Bahria University Islamabad", startYear: "2017", completionYear: "2021", percentage: "80%" }
      ],
      experience: [
        { jobTitle: "Digital Marketing Manager", companyName: "Zameen.com", employmentType: "Full-time", industry: "Real Estate/Tech", location: "Lahore", startDate: "2022-03", currentlyWorking: true, keyResponsibilities: "Managing SEO strategy, Google Ads campaigns (PKR 5M+/month budget), social media team of 4", lastDrawnSalary: "180,000 PKR" },
        { jobTitle: "Marketing Executive", companyName: "Daraz Pakistan", employmentType: "Full-time", industry: "E-commerce", location: "Karachi", startDate: "2021-01", endDate: "2022-02", keyResponsibilities: "Social media management, campaign analytics, influencer partnerships" }
      ],
      skills: [
        { skillName: "SEO Strategy", skillCategory: "Digital Marketing", proficiencyLevel: "Expert", yearsOfExperience: 4 },
        { skillName: "Google Ads", skillCategory: "Digital Marketing", proficiencyLevel: "Advanced", yearsOfExperience: 3 },
        { skillName: "Google Analytics", skillCategory: "Digital Marketing", proficiencyLevel: "Advanced", yearsOfExperience: 4 },
        { skillName: "Facebook Ads", skillCategory: "Digital Marketing", proficiencyLevel: "Advanced", yearsOfExperience: 3 },
        { skillName: "Content Writing", skillCategory: "Digital Marketing", proficiencyLevel: "Advanced", yearsOfExperience: 4 }
      ],
      preferences: { preferredIndustries: ["Technology", "E-commerce", "Digital Marketing"], preferredJobTypes: ["Full-time", "Freelance"], preferredWorkModes: ["Remote", "Hybrid"], preferredLocations: ["Islamabad", "Lahore", "Remote"], expectedSalary: "220,000 PKR", currentSalary: "180,000 PKR", availability: "2 weeks", willingToRelocate: false }
    },
    {
      fullName: "Hassan Raza Sheikh",
      email: "hassan.sheikh@example.com",
      phone: "0300-4445566",
      gender: "Male",
      dateOfBirth: "1994-02-10",
      cnic: "35201-4445566-7",
      ...PAKISTAN_CITIES[1],
      country: "Pakistan",
      professionalSummary: "Data scientist and machine learning engineer with strong foundation in Python, deep learning, and NLP. Published researcher with experience building production ML models at scale.",
      profileStatus: "verified",
      currentStage: "offered",
      skillBased: "White Collar",
      education: [
        { degreeLevel: "Master's", degreeTitle: "MS Data Science", majorSubjects: "Machine Learning, Statistics, Big Data", institute: "LUMS Lahore", startYear: "2017", completionYear: "2019", percentage: "90%" },
        { degreeLevel: "Bachelor's", degreeTitle: "BS Computer Science", majorSubjects: "Algorithms, AI, Mathematics", institute: "Punjab University Lahore", startYear: "2012", completionYear: "2016", percentage: "83%" }
      ],
      experience: [
        { jobTitle: "Senior Data Scientist", companyName: "Afiniti", employmentType: "Full-time", industry: "AI/Technology", location: "Islamabad", startDate: "2020-06", currentlyWorking: true, keyResponsibilities: "Building NLP models for customer interactions, A/B testing frameworks, mentoring data science team", lastDrawnSalary: "400,000 PKR" },
        { jobTitle: "Data Scientist", companyName: "Careem", employmentType: "Full-time", industry: "Ride-hailing/Technology", location: "Lahore", startDate: "2019-02", endDate: "2020-05", keyResponsibilities: "Demand prediction models, driver-rider matching algorithms, pricing optimization" }
      ],
      skills: [
        { skillName: "Python", skillCategory: "Information Technology", proficiencyLevel: "Expert", yearsOfExperience: 7 },
        { skillName: "TensorFlow", skillCategory: "Information Technology", proficiencyLevel: "Expert", yearsOfExperience: 5 },
        { skillName: "NLP", skillCategory: "Information Technology", proficiencyLevel: "Expert", yearsOfExperience: 4 },
        { skillName: "Deep Learning", skillCategory: "Information Technology", proficiencyLevel: "Advanced", yearsOfExperience: 4 },
        { skillName: "Data Analysis", skillCategory: "Information Technology", proficiencyLevel: "Expert", yearsOfExperience: 6 },
        { skillName: "Scikit-learn", skillCategory: "Information Technology", proficiencyLevel: "Expert", yearsOfExperience: 6 }
      ],
      certifications: [
        { certificationTitle: "Google Professional Machine Learning Engineer", issuingOrganization: "Google Cloud", issueDate: "2022-04" },
        { certificationTitle: "Deep Learning Specialization", issuingOrganization: "Coursera (Andrew Ng)", issueDate: "2020-01" }
      ],
      preferences: { preferredIndustries: ["Artificial Intelligence", "FinTech", "Healthcare Tech"], preferredJobTypes: ["Full-time"], preferredWorkModes: ["Hybrid", "Remote"], preferredLocations: ["Islamabad", "Lahore"], expectedSalary: "500,000 PKR", currentSalary: "400,000 PKR", availability: "1 month notice", willingToRelocate: true }
    },
    {
      fullName: "Sana Tariq",
      email: "sana.tariq@example.com",
      phone: "0334-6667788",
      gender: "Female",
      dateOfBirth: "1997-09-30",
      cnic: "42201-6667788-2",
      ...PAKISTAN_CITIES[2],
      country: "Pakistan",
      professionalSummary: "Flutter developer with 3 years of experience building cross-platform mobile apps. Passionate about creating smooth, responsive UIs with clean code architecture.",
      profileStatus: "reviewed",
      currentStage: "applied",
      skillBased: "White Collar",
      education: [
        { degreeLevel: "Bachelor's", degreeTitle: "BS Computer Science", majorSubjects: "Mobile Computing, Software Design", institute: "NED University Karachi", startYear: "2015", completionYear: "2019", percentage: "76%" }
      ],
      experience: [
        { jobTitle: "Flutter Developer", companyName: "Folio3", employmentType: "Full-time", industry: "Information Technology", location: "Karachi", startDate: "2021-09", currentlyWorking: true, keyResponsibilities: "Building cross-platform mobile apps, integrating REST APIs, state management with Riverpod", lastDrawnSalary: "150,000 PKR" },
        { jobTitle: "Junior Mobile Developer", companyName: "Tekrevol", employmentType: "Full-time", industry: "Information Technology", location: "Lahore", startDate: "2019-11", endDate: "2021-08", keyResponsibilities: "Android development with Java/Kotlin, bug fixes, testing" }
      ],
      skills: [
        { skillName: "Flutter", skillCategory: "Information Technology", proficiencyLevel: "Advanced", yearsOfExperience: 3 },
        { skillName: "Dart", skillCategory: "Information Technology", proficiencyLevel: "Advanced", yearsOfExperience: 3 },
        { skillName: "Kotlin", skillCategory: "Information Technology", proficiencyLevel: "Intermediate", yearsOfExperience: 2 },
        { skillName: "Firebase", skillCategory: "Information Technology", proficiencyLevel: "Advanced", yearsOfExperience: 3 },
        { skillName: "REST APIs", skillCategory: "Information Technology", proficiencyLevel: "Advanced", yearsOfExperience: 3 }
      ],
      preferences: { preferredIndustries: ["Information Technology", "Mobile Apps"], preferredJobTypes: ["Full-time"], preferredWorkModes: ["Hybrid"], preferredLocations: ["Karachi", "Lahore"], expectedSalary: "200,000 PKR", currentSalary: "150,000 PKR", availability: "Immediately", willingToRelocate: true }
    },
    {
      fullName: "Imran Khalid",
      email: "imran.khalid@example.com",
      phone: "0315-8889900",
      gender: "Male",
      dateOfBirth: "1990-12-01",
      cnic: "35101-8889900-5",
      ...PAKISTAN_CITIES[4],
      country: "Pakistan",
      professionalSummary: "Chartered accountant and financial analyst with 12 years of corporate finance experience. Expert in financial modeling, budgeting, and ERP systems.",
      profileStatus: "verified",
      currentStage: "hired",
      skillBased: "White Collar",
      education: [
        { degreeLevel: "Master's", degreeTitle: "ACCA", majorSubjects: "Financial Accounting, Audit, Taxation", institute: "ACCA Global", startYear: "2012", completionYear: "2015", percentage: "82%" },
        { degreeLevel: "Bachelor's", degreeTitle: "B.Com Accounting", majorSubjects: "Accounting, Business Law, Economics", institute: "University of Punjab", startYear: "2008", completionYear: "2012", percentage: "75%" }
      ],
      experience: [
        { jobTitle: "Finance Manager", companyName: "Engro Corporation", employmentType: "Full-time", industry: "Manufacturing/Energy", location: "Karachi", startDate: "2019-01", currentlyWorking: true, keyResponsibilities: "Financial planning, annual budgets of PKR 500M+, internal audits, ERP implementation", lastDrawnSalary: "500,000 PKR" },
        { jobTitle: "Senior Financial Analyst", companyName: "Packages Limited", employmentType: "Full-time", industry: "Manufacturing", location: "Lahore", startDate: "2015-06", endDate: "2018-12", keyResponsibilities: "Financial modeling, quarterly reporting, variance analysis" }
      ],
      skills: [
        { skillName: "Financial Modeling", skillCategory: "Finance & Accounting", proficiencyLevel: "Expert", yearsOfExperience: 10 },
        { skillName: "SAP", skillCategory: "Finance & Accounting", proficiencyLevel: "Expert", yearsOfExperience: 8 },
        { skillName: "Budgeting", skillCategory: "Finance & Accounting", proficiencyLevel: "Expert", yearsOfExperience: 10 },
        { skillName: "Financial Reporting", skillCategory: "Finance & Accounting", proficiencyLevel: "Expert", yearsOfExperience: 12 },
        { skillName: "Auditing", skillCategory: "Finance & Accounting", proficiencyLevel: "Advanced", yearsOfExperience: 8 }
      ],
      certifications: [
        { certificationTitle: "ACCA (Fellow Member)", issuingOrganization: "ACCA Global", issueDate: "2015-12" },
        { certificationTitle: "SAP FICO Consultant Certification", issuingOrganization: "SAP", issueDate: "2018-06" }
      ],
      preferences: { preferredIndustries: ["Manufacturing", "Banking", "Corporate"], preferredJobTypes: ["Full-time"], preferredWorkModes: ["On-site"], preferredLocations: ["Lahore", "Karachi", "Islamabad"], expectedSalary: "600,000 PKR", currentSalary: "500,000 PKR", availability: "2 months notice", willingToRelocate: true }
    },
    {
      fullName: "Nadia Pervez",
      email: "nadia.pervez@example.com",
      phone: "0322-2223344",
      gender: "Female",
      dateOfBirth: "1995-04-18",
      cnic: "61101-2223344-9",
      ...PAKISTAN_CITIES[5],
      country: "Pakistan",
      professionalSummary: "QA engineer specializing in test automation with Selenium, Cypress, and Playwright. Experienced in building test frameworks from scratch and implementing QA processes.",
      profileStatus: "new",
      currentStage: "applied",
      skillBased: "White Collar",
      education: [
        { degreeLevel: "Bachelor's", degreeTitle: "BS Software Engineering", majorSubjects: "Software Testing, Quality Assurance", institute: "University of Peshawar", startYear: "2013", completionYear: "2017", percentage: "77%" }
      ],
      experience: [
        { jobTitle: "QA Lead", companyName: "NetSol Technologies", employmentType: "Full-time", industry: "Information Technology", location: "Lahore", startDate: "2021-01", currentlyWorking: true, keyResponsibilities: "Leading QA team of 6, building automation frameworks, CI/CD integration for tests", lastDrawnSalary: "220,000 PKR" },
        { jobTitle: "QA Engineer", companyName: "Bentley Systems", employmentType: "Full-time", industry: "Information Technology", location: "Islamabad", startDate: "2017-08", endDate: "2020-12", keyResponsibilities: "Manual and automated testing, regression testing, defect tracking" }
      ],
      skills: [
        { skillName: "Selenium", skillCategory: "Information Technology", proficiencyLevel: "Expert", yearsOfExperience: 6 },
        { skillName: "Cypress", skillCategory: "Information Technology", proficiencyLevel: "Advanced", yearsOfExperience: 3 },
        { skillName: "Playwright", skillCategory: "Information Technology", proficiencyLevel: "Advanced", yearsOfExperience: 2 },
        { skillName: "Jest", skillCategory: "Information Technology", proficiencyLevel: "Advanced", yearsOfExperience: 3 },
        { skillName: "API Testing", skillCategory: "Information Technology", proficiencyLevel: "Expert", yearsOfExperience: 5 },
        { skillName: "Manual Testing", skillCategory: "Information Technology", proficiencyLevel: "Expert", yearsOfExperience: 7 }
      ],
      certifications: [
        { certificationTitle: "ISTQB Certified Tester - Foundation Level", issuingOrganization: "ISTQB", issueDate: "2018-03" }
      ],
      preferences: { preferredIndustries: ["Information Technology", "FinTech"], preferredJobTypes: ["Full-time"], preferredWorkModes: ["Remote", "Hybrid"], preferredLocations: ["Islamabad", "Lahore", "Remote"], expectedSalary: "280,000 PKR", currentSalary: "220,000 PKR", availability: "Immediately", willingToRelocate: true }
    },
    {
      fullName: "Tariq Mehmood",
      email: "tariq.mehmood@example.com",
      phone: "0346-5556677",
      gender: "Male",
      dateOfBirth: "1988-01-25",
      cnic: "35202-5556677-0",
      ...PAKISTAN_CITIES[6],
      country: "Pakistan",
      professionalSummary: "Electrical engineer with 14 years of experience in power systems, PLC programming, and industrial automation. Experienced in managing large-scale infrastructure projects.",
      profileStatus: "verified",
      currentStage: "applied",
      skillBased: "Grey Collar",
      education: [
        { degreeLevel: "Bachelor's", degreeTitle: "BSc Electrical Engineering", majorSubjects: "Power Systems, Control Systems, Electronics", institute: "UET Lahore", startYear: "2006", completionYear: "2010", percentage: "72%" }
      ],
      experience: [
        { jobTitle: "Senior Electrical Engineer", companyName: "Siemens Pakistan", employmentType: "Full-time", industry: "Engineering", location: "Lahore", startDate: "2016-03", currentlyWorking: true, keyResponsibilities: "PLC programming, power distribution design, project supervision for industrial clients", lastDrawnSalary: "300,000 PKR" },
        { jobTitle: "Electrical Engineer", companyName: "WAPDA", employmentType: "Full-time", industry: "Energy", location: "Multan", startDate: "2010-09", endDate: "2016-02", keyResponsibilities: "Power grid maintenance, transformer installation, site inspections" }
      ],
      skills: [
        { skillName: "PLC Programming", skillCategory: "Engineering", proficiencyLevel: "Expert", yearsOfExperience: 10 },
        { skillName: "AutoCAD Electrical", skillCategory: "Engineering", proficiencyLevel: "Expert", yearsOfExperience: 12 },
        { skillName: "Power Systems", skillCategory: "Engineering", proficiencyLevel: "Expert", yearsOfExperience: 14 },
        { skillName: "Circuit Design", skillCategory: "Engineering", proficiencyLevel: "Advanced", yearsOfExperience: 10 },
        { skillName: "IoT", skillCategory: "Engineering", proficiencyLevel: "Intermediate", yearsOfExperience: 2 }
      ],
      preferences: { preferredIndustries: ["Energy", "Engineering", "Manufacturing"], preferredJobTypes: ["Full-time"], preferredWorkModes: ["On-site"], preferredLocations: ["Lahore", "Multan", "Islamabad"], expectedSalary: "380,000 PKR", currentSalary: "300,000 PKR", availability: "1 month notice", willingToRelocate: true }
    },
    {
      fullName: "Rabia Anwar",
      email: "rabia.anwar@example.com",
      phone: "0311-3334455",
      gender: "Female",
      dateOfBirth: "2000-06-08",
      cnic: "61101-3334455-1",
      ...PAKISTAN_CITIES[0],
      country: "Pakistan",
      professionalSummary: "Fresh graduate with strong academic foundation in computer science. Eager to start a career in software development with skills in Java, Python, and web technologies.",
      profileStatus: "new",
      currentStage: "applied",
      skillBased: "New Collar",
      education: [
        { degreeLevel: "Bachelor's", degreeTitle: "BS Computer Science", majorSubjects: "Programming, Databases, Web Development", institute: "Air University Islamabad", startYear: "2019", completionYear: "2023", percentage: "86%" }
      ],
      experience: [
        { jobTitle: "Software Intern", companyName: "Techlogix", employmentType: "Internship", industry: "Information Technology", location: "Islamabad", startDate: "2023-06", endDate: "2023-12", keyResponsibilities: "Developed internal dashboard in React, API integration, code reviews" }
      ],
      skills: [
        { skillName: "Java", skillCategory: "Information Technology", proficiencyLevel: "Intermediate", yearsOfExperience: 1 },
        { skillName: "Python", skillCategory: "Information Technology", proficiencyLevel: "Intermediate", yearsOfExperience: 1 },
        { skillName: "React", skillCategory: "Information Technology", proficiencyLevel: "Beginner", yearsOfExperience: 1 },
        { skillName: "PostgreSQL", skillCategory: "Information Technology", proficiencyLevel: "Beginner", yearsOfExperience: 1 },
        { skillName: "HTML/CSS", skillCategory: "Information Technology", proficiencyLevel: "Intermediate", yearsOfExperience: 2 }
      ],
      preferences: { preferredIndustries: ["Information Technology"], preferredJobTypes: ["Full-time", "Internship"], preferredWorkModes: ["On-site", "Hybrid"], preferredLocations: ["Islamabad", "Rawalpindi"], expectedSalary: "80,000 PKR", availability: "Immediately", willingToRelocate: false }
    },
    {
      fullName: "Kamran Javed",
      email: "kamran.javed@example.com",
      phone: "0303-7778800",
      gender: "Male",
      dateOfBirth: "1992-10-14",
      cnic: "35202-7778800-4",
      ...PAKISTAN_CITIES[7],
      country: "Pakistan",
      professionalSummary: "HR professional with expertise in talent acquisition, employee engagement, and HR analytics. Successfully recruited 500+ professionals across tech and manufacturing sectors.",
      profileStatus: "verified",
      currentStage: "applied",
      skillBased: "White Collar",
      education: [
        { degreeLevel: "Master's", degreeTitle: "MBA Human Resource Management", majorSubjects: "HR Management, Organizational Behavior", institute: "LUMS Lahore", startYear: "2015", completionYear: "2017", percentage: "86%" },
        { degreeLevel: "Bachelor's", degreeTitle: "BBA", majorSubjects: "Business Administration", institute: "GCU Lahore", startYear: "2010", completionYear: "2014", percentage: "78%" }
      ],
      experience: [
        { jobTitle: "HR Manager", companyName: "Jazz (Mobilink)", employmentType: "Full-time", industry: "Telecommunications", location: "Islamabad", startDate: "2020-03", currentlyWorking: true, keyResponsibilities: "Talent acquisition strategy, performance management, employee engagement programs, HRIS management", lastDrawnSalary: "320,000 PKR" },
        { jobTitle: "Senior HR Executive", companyName: "Nestle Pakistan", employmentType: "Full-time", industry: "FMCG", location: "Lahore", startDate: "2017-06", endDate: "2020-02", keyResponsibilities: "Recruitment, onboarding, payroll coordination, training programs" }
      ],
      skills: [
        { skillName: "Talent Acquisition", skillCategory: "Business & Management", proficiencyLevel: "Expert", yearsOfExperience: 7 },
        { skillName: "Employee Engagement", skillCategory: "Business & Management", proficiencyLevel: "Advanced", yearsOfExperience: 5 },
        { skillName: "HR Analytics", skillCategory: "Business & Management", proficiencyLevel: "Advanced", yearsOfExperience: 4 },
        { skillName: "Performance Management", skillCategory: "Business & Management", proficiencyLevel: "Expert", yearsOfExperience: 6 },
        { skillName: "Payroll Management", skillCategory: "Business & Management", proficiencyLevel: "Advanced", yearsOfExperience: 5 }
      ],
      preferences: { preferredIndustries: ["Telecommunications", "Technology", "Banking"], preferredJobTypes: ["Full-time"], preferredWorkModes: ["On-site", "Hybrid"], preferredLocations: ["Islamabad", "Lahore"], expectedSalary: "400,000 PKR", currentSalary: "320,000 PKR", availability: "1 month notice", willingToRelocate: true }
    }
  ];
  const createdIds = [];
  for (const c of candidates) {
    const existing = await db.select({ id: candidateProfilesTable.id }).from(candidateProfilesTable).where(eq2(candidateProfilesTable.email, c.email));
    if (existing.length > 0) {
      createdIds.push(existing[0].id);
      continue;
    }
    const profile = await insertAndReturn(candidateProfilesTable, {
      fullName: c.fullName,
      email: c.email,
      phone: c.phone,
      passwordHash: DEFAULT_PW,
      cnic: c.cnic,
      dateOfBirth: c.dateOfBirth,
      gender: c.gender,
      country: c.country,
      state: c.state,
      city: c.city,
      area: c.area,
      professionalSummary: c.professionalSummary,
      profileStatus: c.profileStatus,
      currentStage: c.currentStage,
      skillBased: c.skillBased || null
    });
    createdIds.push(profile.id);
    for (const edu of c.education) {
      await db.insert(candidateEducationTable).values({ candidateId: profile.id, ...edu });
    }
    for (const exp of c.experience) {
      await db.insert(candidateExperienceTable).values({ candidateId: profile.id, ...exp });
    }
    for (const sk of c.skills) {
      await db.insert(candidateSkillsTable).values({ candidateId: profile.id, ...sk, isPrimary: sk === c.skills[0] });
    }
    if (c.certifications) {
      for (const cert of c.certifications) {
        await db.insert(candidateCertificationsTable).values({ candidateId: profile.id, ...cert });
      }
    }
    if (c.preferences) {
      await db.insert(candidateJobPreferencesTable).values({ candidateId: profile.id, ...c.preferences });
    }
    try {
      await db.insert(candidatePrivacySettingsTable).values({ candidateId: profile.id, profileVisibility: "public" });
    } catch {
    }
    try {
      await db.insert(candidateSecuritySettingsTable).values({ candidateId: profile.id });
    } catch {
    }
    try {
      await db.insert(candidateProfileInsightsTable).values({
        candidateId: profile.id,
        completionPercentage: Math.min(95, 60 + Math.floor(Math.random() * 35)),
        basicInfoComplete: true,
        educationComplete: true,
        experienceComplete: true,
        skillsComplete: true,
        certificationsComplete: !!c.certifications,
        preferencesComplete: !!c.preferences
      });
    } catch {
    }
  }
  console.log(`  \u2713 ${candidates.length} candidates seeded`);
  return createdIds;
}
async function seedEmployers() {
  console.log("Seeding employers...");
  const employers = [
    { employerName: "Ali Raza", email: "ali.raza@techvista.pk", phone: "0321-1111222", companyName: "TechVista Solutions", industry: "Information Technology", companySize: "51-200", website: "https://techvista.pk", location: "Islamabad", designation: "CTO", aboutCompany: "Leading software development company specializing in enterprise web and mobile applications. We serve clients across Pakistan, Middle East, and Europe." },
    { employerName: "Sarah Ahmed", email: "sarah@nexgen.com.pk", phone: "0300-3334444", companyName: "NexGen Digital", industry: "Digital Marketing", companySize: "11-50", website: "https://nexgen.com.pk", location: "Lahore", designation: "CEO", aboutCompany: "Full-service digital marketing agency helping businesses grow their online presence through SEO, social media, and performance marketing." },
    { employerName: "Omar Farooq", email: "omar@payfast.pk", phone: "0345-5556666", companyName: "PayFast Technologies", industry: "FinTech", companySize: "201-500", website: "https://payfast.pk", location: "Karachi", designation: "VP Engineering", aboutCompany: "Pakistan's fastest-growing fintech startup building the next generation of digital payment solutions." },
    { employerName: "Hina Bashir", email: "hina@greenergy.pk", phone: "0311-7778888", companyName: "Greenergy Pakistan", industry: "Energy/Engineering", companySize: "201-500", website: "https://greenergy.pk", location: "Lahore", designation: "HR Director", aboutCompany: "Renewable energy company focused on solar and wind power installations across Pakistan." },
    { employerName: "Aamir Hussain", email: "aamir@medilink.pk", phone: "0333-9990000", companyName: "MediLink Health", industry: "Healthcare Technology", companySize: "51-200", website: "https://medilink.pk", location: "Islamabad", designation: "Founder", aboutCompany: "Health-tech startup digitizing healthcare in Pakistan with telemedicine, e-prescriptions, and hospital management systems." },
    { employerName: "Maryam Khan", email: "maryam@buildpro.pk", phone: "0302-1112233", companyName: "BuildPro Construction", industry: "Construction/Engineering", companySize: "501-1000", website: "https://buildpro.pk", location: "Rawalpindi", designation: "Managing Director", aboutCompany: "One of Pakistan's top construction and civil engineering firms with projects worth PKR 10B+ completed." },
    { employerName: "Danish Malik", email: "danish@logixerp.pk", phone: "0346-4445566", companyName: "Logix ERP Solutions", industry: "Enterprise Software", companySize: "51-200", website: "https://logixerp.pk", location: "Lahore", designation: "Co-Founder", aboutCompany: "ERP solutions provider for Pakistani manufacturing and retail sectors. SAP and Oracle partner." },
    { employerName: "Amna Shah", email: "amna@eduvault.pk", phone: "0315-7778899", companyName: "EduVault", industry: "EdTech", companySize: "11-50", website: "https://eduvault.pk", location: "Islamabad", designation: "COO", aboutCompany: "EdTech startup providing online learning solutions for K-12 and professional development in Pakistan." }
  ];
  const createdIds = [];
  for (const emp of employers) {
    const existing = await db.select({ id: employersTable.id }).from(employersTable).where(eq2(employersTable.email, emp.email));
    if (existing.length > 0) {
      createdIds.push(existing[0].id);
      continue;
    }
    const row = await insertAndReturn(employersTable, { ...emp, passwordHash: hash("employer123") });
    createdIds.push(row.id);
  }
  console.log(`  \u2713 ${employers.length} employers seeded`);
  return createdIds;
}
async function seedJobs(employerIds) {
  console.log("Seeding additional jobs...");
  const jobs = [
    { title: "React Native Developer", company: "PayFast Technologies", location: "Karachi", salaryMin: 15e4, salaryMax: 28e4, jobType: "Full-time", workMode: "Hybrid", industry: "FinTech", experienceLevel: "Mid-level", experienceMin: 2, experienceMax: 5, requiredEducation: "Bachelor's", requiredSkills: ["React Native", "TypeScript", "Redux", "Firebase"], description: "<p>Join our mobile team to build the PayFast consumer app serving 1M+ users. You'll work on React Native for both iOS and Android, integrating payment APIs and biometric authentication.</p>", status: "active", employerId: employerIds[2] || null },
    { title: "SEO Specialist", company: "NexGen Digital", location: "Lahore", salaryMin: 8e4, salaryMax: 15e4, jobType: "Full-time", workMode: "On-site", industry: "Digital Marketing", experienceLevel: "Mid-level", experienceMin: 2, experienceMax: 4, requiredEducation: "Bachelor's", requiredSkills: ["SEO Strategy", "Google Analytics", "Keyword Research", "Content Writing", "Technical SEO"], description: "<p>We're looking for an SEO specialist to manage organic growth strategies for our portfolio of 20+ clients. You'll conduct keyword research, technical audits, and content optimization.</p>", status: "active", employerId: employerIds[1] || null },
    { title: "Machine Learning Engineer", company: "MediLink Health", location: "Islamabad", salaryMin: 3e5, salaryMax: 5e5, jobType: "Full-time", workMode: "Hybrid", industry: "Healthcare Technology", experienceLevel: "Senior", experienceMin: 4, experienceMax: 8, requiredEducation: "Master's", requiredSkills: ["Python", "TensorFlow", "Deep Learning", "NLP", "Computer Vision"], description: "<p>Build AI models for medical image analysis, drug interaction prediction, and patient outcome forecasting. Join our AI team that's transforming healthcare in Pakistan.</p>", status: "active", employerId: employerIds[4] || null },
    { title: "Senior PHP Laravel Developer", company: "Logix ERP Solutions", location: "Lahore", salaryMin: 2e5, salaryMax: 35e4, jobType: "Full-time", workMode: "On-site", industry: "Enterprise Software", experienceLevel: "Senior", experienceMin: 5, experienceMax: 8, requiredEducation: "Bachelor's", requiredSkills: ["PHP", "Laravel", "MySQL", "REST APIs", "Redis"], description: "<p>Develop and maintain ERP modules for manufacturing clients. Work with complex business logic, inventory management, and financial reporting systems.</p>", status: "active", employerId: employerIds[6] || null },
    { title: "Electrical Site Engineer", company: "Greenergy Pakistan", location: "Lahore", salaryMin: 12e4, salaryMax: 2e5, jobType: "Full-time", workMode: "On-site", industry: "Energy", experienceLevel: "Mid-level", experienceMin: 3, experienceMax: 6, requiredEducation: "Bachelor's", requiredSkills: ["Power Systems", "AutoCAD Electrical", "PLC Programming", "Circuit Design"], description: "<p>Manage solar panel installation projects across Punjab. Responsibilities include site surveys, electrical design, team supervision, and quality assurance.</p>", status: "active", employerId: employerIds[3] || null },
    { title: "HR Business Partner", company: "PayFast Technologies", location: "Karachi", salaryMin: 25e4, salaryMax: 4e5, jobType: "Full-time", workMode: "On-site", industry: "FinTech", experienceLevel: "Senior", experienceMin: 5, experienceMax: 10, requiredEducation: "Master's", requiredSkills: ["Talent Acquisition", "Employee Engagement", "Performance Management", "HR Analytics"], description: "<p>Partner with business leaders to drive HR strategy for our growing 300+ team. Lead talent acquisition, performance reviews, and culture building initiatives.</p>", status: "active", employerId: employerIds[2] || null },
    { title: "Full-Stack Developer (MERN)", company: "TechVista Solutions", location: "Islamabad", salaryMin: 18e4, salaryMax: 32e4, jobType: "Full-time", workMode: "Hybrid", industry: "Information Technology", experienceLevel: "Mid-level", experienceMin: 3, experienceMax: 5, requiredEducation: "Bachelor's", requiredSkills: ["React", "Node.js", "MongoDB", "Express.js", "TypeScript"], description: "<p>Build web applications for international clients using the MERN stack. We work on e-commerce, SaaS, and enterprise projects with agile methodology.</p>", status: "active", employerId: employerIds[0] || null },
    { title: "QA Automation Engineer", company: "TechVista Solutions", location: "Islamabad", salaryMin: 15e4, salaryMax: 25e4, jobType: "Full-time", workMode: "Remote", industry: "Information Technology", experienceLevel: "Mid-level", experienceMin: 2, experienceMax: 5, requiredEducation: "Bachelor's", requiredSkills: ["Selenium", "Cypress", "Jest", "API Testing", "CI/CD"], description: "<p>Build and maintain test automation frameworks for our client projects. Write end-to-end, integration, and unit tests. Integrate testing into CI/CD pipelines.</p>", status: "active", employerId: employerIds[0] || null },
    { title: "Civil Project Manager", company: "BuildPro Construction", location: "Rawalpindi", salaryMin: 35e4, salaryMax: 6e5, jobType: "Full-time", workMode: "On-site", industry: "Construction", experienceLevel: "Senior", experienceMin: 8, experienceMax: 15, requiredEducation: "Bachelor's", requiredSkills: ["Construction Management", "Project Estimation", "AutoCAD Civil", "Structural Analysis"], description: "<p>Lead large-scale construction projects (commercial & residential). Oversee budgets of PKR 500M+, coordinate with architects, and ensure timely project delivery.</p>", status: "active", employerId: employerIds[5] || null },
    { title: "EdTech Product Designer", company: "EduVault", location: "Islamabad", salaryMin: 12e4, salaryMax: 22e4, jobType: "Full-time", workMode: "Hybrid", industry: "EdTech", experienceLevel: "Mid-level", experienceMin: 2, experienceMax: 5, requiredEducation: "Bachelor's", requiredSkills: ["Figma", "User Research", "Prototyping", "Design Systems", "Responsive Design"], description: "<p>Design intuitive learning experiences for students and teachers. Conduct user research with Pakistani students, create wireframes, and build our design system.</p>", status: "active", employerId: employerIds[7] || null },
    { title: "Financial Controller", company: "Greenergy Pakistan", location: "Lahore", salaryMin: 4e5, salaryMax: 7e5, jobType: "Full-time", workMode: "On-site", industry: "Energy", experienceLevel: "Senior", experienceMin: 8, experienceMax: 15, requiredEducation: "Master's", requiredSkills: ["Financial Reporting", "Budgeting", "SAP", "Auditing", "IFRS"], description: "<p>Oversee all financial operations for the company. Manage financial reporting, budgeting, internal audits, and compliance. Report directly to the CFO.</p>", status: "active", employerId: employerIds[3] || null },
    { title: "DevOps Engineer", company: "MediLink Health", location: "Islamabad", salaryMin: 2e5, salaryMax: 38e4, jobType: "Full-time", workMode: "Remote", industry: "Healthcare Technology", experienceLevel: "Mid-level", experienceMin: 3, experienceMax: 6, requiredEducation: "Bachelor's", requiredSkills: ["AWS", "Docker", "Kubernetes", "Terraform", "CI/CD", "Linux Administration"], description: "<p>Manage cloud infrastructure for our HIPAA-compliant health platform. Build scalable, secure infrastructure on AWS with automated deployments.</p>", status: "active", employerId: employerIds[4] || null }
  ];
  let count = 0;
  for (const job of jobs) {
    const existing = await db.select({ id: publishedJobsTable.id }).from(publishedJobsTable).where(eq2(publishedJobsTable.title, job.title));
    if (existing.length > 0) continue;
    await db.insert(publishedJobsTable).values({
      ...job,
      numberOfPositions: Math.floor(Math.random() * 3) + 1,
      postedBy: "Admin"
    });
    count++;
  }
  console.log(`  \u2713 ${count} new jobs seeded`);
}
async function seedRequirements(employerIds) {
  console.log("Seeding employer requirements...");
  const requirements = [
    { employerId: employerIds[0], companyName: "TechVista Solutions", contactPerson: "Ali Raza", contactEmail: "ali.raza@techvista.pk", contactPhone: "0321-1111222", jobTitle: "Angular Developer", numberOfPositions: 2, jobType: "Full-time", workMode: "Hybrid", location: "Islamabad", experienceMin: 3, experienceMax: 5, requiredEducation: "Bachelor's", requiredSkills: ["Angular", "TypeScript", "RxJS"], salaryMin: 18e4, salaryMax: 3e5, jobDescription: "Need Angular developers for a government portal project.", status: "submitted" },
    { employerId: employerIds[2], companyName: "PayFast Technologies", contactPerson: "Omar Farooq", contactEmail: "omar@payfast.pk", contactPhone: "0345-5556666", jobTitle: "Blockchain Developer", numberOfPositions: 1, jobType: "Full-time", workMode: "Remote", location: "Karachi", experienceMin: 4, experienceMax: 7, requiredEducation: "Bachelor's", requiredSkills: ["Solidity", "Web3.js", "Ethereum", "Node.js"], salaryMin: 4e5, salaryMax: 6e5, jobDescription: "Building crypto payment integration for our platform.", status: "in_review" },
    { employerId: employerIds[4], companyName: "MediLink Health", contactPerson: "Aamir Hussain", contactEmail: "aamir@medilink.pk", contactPhone: "0333-9990000", jobTitle: "Backend Python Developer", numberOfPositions: 3, jobType: "Full-time", workMode: "Hybrid", location: "Islamabad", experienceMin: 2, experienceMax: 5, requiredEducation: "Bachelor's", requiredSkills: ["Python", "Django", "PostgreSQL", "REST APIs"], salaryMin: 15e4, salaryMax: 28e4, jobDescription: "Developing backend services for our telemedicine platform.", status: "submitted" },
    { employerId: employerIds[5], companyName: "BuildPro Construction", contactPerson: "Maryam Khan", contactEmail: "maryam@buildpro.pk", contactPhone: "0302-1112233", jobTitle: "Safety Engineer", numberOfPositions: 2, jobType: "Full-time", workMode: "On-site", location: "Rawalpindi", experienceMin: 3, experienceMax: 6, requiredEducation: "Bachelor's", requiredSkills: ["Safety Management", "OSHA", "Risk Assessment"], salaryMin: 12e4, salaryMax: 2e5, jobDescription: "Need safety engineers for our construction sites in Islamabad/Rawalpindi.", status: "approved" }
  ];
  let count = 0;
  for (const req of requirements) {
    const existing = await db.select({ id: employerRequirementsTable.id }).from(employerRequirementsTable).where(eq2(employerRequirementsTable.jobTitle, req.jobTitle));
    if (existing.length > 0) continue;
    await db.insert(employerRequirementsTable).values(req);
    count++;
  }
  console.log(`  \u2713 ${count} requirements seeded`);
}
async function seedApplications(candidateIds) {
  console.log("Seeding job applications...");
  const allJobs = await db.select({ id: publishedJobsTable.id, title: publishedJobsTable.title }).from(publishedJobsTable).where(eq2(publishedJobsTable.status, "active"));
  const applications = [
    { candidateIdx: 0, jobIdx: 0, status: "shortlisted" },
    { candidateIdx: 0, jobIdx: 3, status: "applied" },
    { candidateIdx: 1, jobIdx: 2, status: "interview" },
    { candidateIdx: 1, jobIdx: 5, status: "applied" },
    { candidateIdx: 2, jobIdx: 4, status: "shortlisted" },
    { candidateIdx: 3, jobIdx: 1, status: "interview" },
    { candidateIdx: 4, jobIdx: 6, status: "applied" },
    { candidateIdx: 5, jobIdx: 7, status: "offered" },
    { candidateIdx: 5, jobIdx: 0, status: "applied" },
    { candidateIdx: 6, jobIdx: 8, status: "applied" },
    { candidateIdx: 7, jobIdx: 9, status: "applied" },
    { candidateIdx: 8, jobIdx: 10, status: "screening" },
    { candidateIdx: 9, jobIdx: 11, status: "applied" },
    { candidateIdx: 10, jobIdx: 0, status: "applied" },
    { candidateIdx: 11, jobIdx: 3, status: "screening" },
    { candidateIdx: 0, jobIdx: 5, status: "applied" },
    { candidateIdx: 2, jobIdx: 1, status: "applied" },
    { candidateIdx: 3, jobIdx: 7, status: "applied" },
    { candidateIdx: 6, jobIdx: 0, status: "applied" },
    { candidateIdx: 8, jobIdx: 5, status: "applied" }
  ];
  let count = 0;
  for (const app of applications) {
    const candId = candidateIds[app.candidateIdx];
    const job = allJobs[app.jobIdx % allJobs.length];
    if (!candId || !job) continue;
    const existing = await db.select({ id: jobApplicationsTable.id }).from(jobApplicationsTable).where(sql`${jobApplicationsTable.candidateId} = ${candId} AND ${jobApplicationsTable.jobId} = ${job.id}`);
    if (existing.length > 0) continue;
    await db.insert(jobApplicationsTable).values({
      candidateId: candId,
      jobId: job.id,
      status: app.status
    });
    count++;
  }
  console.log(`  \u2713 ${count} applications seeded`);
}
async function seedNotifications(candidateIds) {
  console.log("Seeding notifications...");
  const notifs = [
    { candidateId: candidateIds[0], type: "success", title: "Application Shortlisted", message: "Your application for Senior Full-Stack Developer has been shortlisted!" },
    { candidateId: candidateIds[0], type: "info", title: "Profile Viewed", message: "Your profile was viewed by TechVista Solutions recruiter." },
    { candidateId: candidateIds[1], type: "info", title: "Interview Scheduled", message: "Your interview for DevOps Engineer at MediLink Health has been scheduled for next week." },
    { candidateId: candidateIds[2], type: "success", title: "Application Received", message: "Your application for EdTech Product Designer at EduVault has been received." },
    { candidateId: candidateIds[5], type: "success", title: "Job Offer!", message: "Congratulations! You've received an offer for Machine Learning Engineer at MediLink Health." }
  ];
  for (const n of notifs) {
    if (!n.candidateId) continue;
    await db.insert(notificationsTable).values(n);
  }
  console.log(`  \u2713 ${notifs.length} notifications seeded`);
}
async function main() {
  console.log("\n\u{1F331} GetHired360 Database Seeder\n" + "\u2550".repeat(40));
  await seedSkillCategories();
  const candidateIds = await seedCandidates();
  const employerIds = await seedEmployers();
  await seedJobs(employerIds);
  await seedRequirements(employerIds);
  await seedApplications(candidateIds);
  await seedNotifications(candidateIds);
  console.log("\n" + "\u2550".repeat(40));
  console.log("\u2705 Database seeding complete!");
  console.log("\nDemo credentials:");
  console.log("  Admin: admin@gethired360.com / admin123");
  console.log("  Candidate (any): password123");
  console.log("  Employer (any new): employer123");
  process.exit(0);
}
main().catch((e) => {
  console.error("Seed failed:", e);
  process.exit(1);
});
