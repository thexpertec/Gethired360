import { pgTable, text, integer, serial, boolean, timestamp, jsonb, varchar, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { candidateProfilesTable, publishedJobsTable, jobApplicationsTable } from "./candidates.ts";

export const adminUsersTable = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  fullName: varchar("full_name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  role: varchar("role", { length: 50 }).notNull().default("recruiter"),
  roleId: integer("role_id"),
  phone: varchar("phone", { length: 50 }),
  avatar: text("avatar"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const adminPasswordResetTokensTable = pgTable("admin_password_reset_tokens", {
  id: serial("id").primaryKey(),
  adminUserId: integer("admin_user_id").notNull().references(() => adminUsersTable.id, { onDelete: "cascade" }),
  token: varchar("token", { length: 128 }).notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  usedAt: timestamp("used_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const candidatePasswordResetTokensTable = pgTable("candidate_password_reset_tokens", {
  id: serial("id").primaryKey(),
  candidateId: integer("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  token: varchar("token", { length: 128 }).notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  usedAt: timestamp("used_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const employerPasswordResetTokensTable = pgTable("employer_password_reset_tokens", {
  id: serial("id").primaryKey(),
  employerId: integer("employer_id").notNull(),
  token: varchar("token", { length: 128 }).notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  usedAt: timestamp("used_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const jobCategoriesTable = pgTable("job_categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  parentId: integer("parent_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const jobApplicationsExtTable = pgTable("job_applications_ext", {
  id: serial("id").primaryKey(),
  candidateId: integer("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  jobId: integer("job_id").notNull().references(() => publishedJobsTable.id, { onDelete: "cascade" }),
  status: varchar("status", { length: 50 }).notNull().default("pending"),
  pipelineStage: varchar("pipeline_stage", { length: 50 }).notNull().default("applied"),
  matchScore: integer("match_score"),
  screeningScore: integer("screening_score"),
  screeningInsights: jsonb("screening_insights"),
  coverLetter: text("cover_letter"),
  source: varchar("source", { length: 50 }).default("direct"),
  appliedAt: timestamp("applied_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const jobPipelineTable = pgTable("job_pipeline", {
  id: serial("id").primaryKey(),
  applicationId: integer("application_id").notNull().references(() => jobApplicationsExtTable.id, { onDelete: "cascade" }),
  jobId: integer("job_id").notNull().references(() => publishedJobsTable.id, { onDelete: "cascade" }),
  candidateId: integer("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  stage: varchar("stage", { length: 50 }).notNull().default("applied"),
  updatedBy: integer("updated_by"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const activityLogsTable = pgTable("activity_logs", {
  id: serial("id").primaryKey(),
  entityType: varchar("entity_type", { length: 100 }).notNull(),
  entityId: integer("entity_id").notNull(),
  action: varchar("action", { length: 100 }).notNull(),
  description: text("description").notNull(),
  performedBy: integer("performed_by"),
  performedByName: varchar("performed_by_name", { length: 255 }),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const employersTable = pgTable("employers", {
  id: serial("id").primaryKey(),
  employerName: varchar("employer_name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  phone: varchar("phone", { length: 50 }),
  passwordHash: varchar("password_hash", { length: 255 }),
  designation: varchar("designation", { length: 255 }),
  companyName: varchar("company_name", { length: 255 }).notNull(),
  industry: varchar("industry", { length: 255 }),
  companySize: varchar("company_size", { length: 50 }),
  website: varchar("website", { length: 500 }),
  location: varchar("location", { length: 255 }),
  aboutCompany: text("about_company"),
  emailVerified: boolean("email_verified").notNull().default(false),
  phoneVerified: boolean("phone_verified").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
  employerStatus: varchar("employer_status", { length: 50 }).notNull().default("Lead"),
  isSignupLead: boolean("is_signup_lead").notNull().default(false),
  servicesReceived: integer("services_received").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const employerRequirementsTable = pgTable("employer_requirements", {
  id: serial("id").primaryKey(),
  employerId: integer("employer_id").references(() => employersTable.id, { onDelete: "set null" }),
  leadId: integer("lead_id"),
  companyName: varchar("company_name", { length: 255 }).notNull(),
  companyAddress: text("company_address"),
  contactPerson: varchar("contact_person", { length: 255 }),
  contactEmail: varchar("contact_email", { length: 255 }),
  contactPhone: varchar("contact_phone", { length: 50 }),
  jobTitle: varchar("job_title", { length: 500 }).notNull(),
  department: varchar("department", { length: 255 }),
  jobCategory: varchar("job_category", { length: 255 }),
  jobSubcategory: varchar("job_subcategory", { length: 255 }),
  numberOfPositions: integer("number_of_positions").notNull().default(1),
  jobType: varchar("job_type", { length: 50 }).notNull().default("Full-time"),
  workMode: varchar("work_mode", { length: 50 }).notNull().default("On-site"),
  location: varchar("location", { length: 255 }),
  experienceMin: integer("experience_min"),
  experienceMax: integer("experience_max"),
  requiredEducation: varchar("required_education", { length: 255 }),
  requiredDegree: varchar("required_degree", { length: 255 }),
  requiredSkills: jsonb("required_skills").notNull().default([]),
  skillIds: jsonb("skill_ids").notNull().default([]),
  preferredCertifications: jsonb("preferred_certifications").notNull().default([]),
  salaryMin: integer("salary_min"),
  salaryMax: integer("salary_max"),
  salaryNegotiable: boolean("salary_negotiable").notNull().default(false),
  joiningDate: varchar("joining_date", { length: 50 }),
  jobDescription: text("job_description"),
  responsibilities: text("responsibilities"),
  additionalRequirements: text("additional_requirements"),
  benefits: text("benefits"),
  status: varchar("status", { length: 50 }).notNull().default("submitted"),
  priority: varchar("priority", { length: 50 }).notNull().default("normal"),
  convertedJobId: integer("converted_job_id").references(() => publishedJobsTable.id, { onDelete: "set null" }),
  termsAndConditions: text("terms_and_conditions"),
  proposedCharges: numeric("proposed_charges", { precision: 12, scale: 2 }),
  chargesType: varchar("charges_type", { length: 50 }).default("per_hire"),
  chargesNotes: text("charges_notes"),
  agreedPaymentNote: text("agreed_payment_note"),
  paymentStatus: varchar("payment_status", { length: 50 }).notNull().default("unpaid"),
  payments: jsonb("payments").notNull().default([]),
  selectedPackage: varchar("selected_package", { length: 100 }),
  jobStage: varchar("job_stage", { length: 50 }).notNull().default("requirement"),
  documentIds: jsonb("document_ids").notNull().default([]),
  termsConditionsIds: jsonb("terms_conditions_ids").notNull().default([]),
  adminNotes: text("admin_notes"),
  submittedBy: varchar("submitted_by", { length: 255 }),
  assignedAdminUserId: integer("assigned_admin_user_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const proposalCommentsTable = pgTable("proposal_comments", {
  id: serial("id").primaryKey(),
  requirementId: integer("requirement_id").notNull().references(() => employerRequirementsTable.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  comment: text("comment").notNull(),
  status: varchar("status", { length: 50 }).notNull().default("approved"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const leadsTable = pgTable("leads", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  companyName: varchar("company_name", { length: 255 }),
  companyAddress: text("company_address"),
  city: varchar("city", { length: 255 }),
  phone: varchar("phone", { length: 50 }).notNull(),
  email: varchar("email", { length: 255 }),
  status: varchar("status", { length: 50 }).notNull().default("New"),
  source: varchar("source", { length: 100 }),
  note: text("note"),
  requiredStaff: varchar("required_staff", { length: 255 }),
  numberOfStaff: integer("number_of_staff"),
  responsiblePerson: varchar("responsible_person", { length: 255 }),
  assignedAdminUserId: integer("assigned_admin_user_id"),
  assignedAt: timestamp("assigned_at"),
  initialRequirements: text("initial_requirements"),
  isIrrelevant: boolean("is_irrelevant").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const leadRequirementsTable = pgTable("lead_requirements", {
  id: serial("id").primaryKey(),
  leadId: integer("lead_id").notNull(),
  srNo: integer("sr_no").notNull(),
  requiredStaff: varchar("required_staff", { length: 255 }),
  numberOfStaff: integer("number_of_staff"),
  urgency: varchar("urgency", { length: 50 }),
  typeOfJob: varchar("type_of_job", { length: 100 }),
  location: varchar("location", { length: 255 }),
  packagePreferences: text("package_preferences"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const leadCallLogsTable = pgTable("lead_call_logs", {
  id: serial("id").primaryKey(),
  leadId: integer("lead_id").notNull(),
  callDate: timestamp("call_date").notNull().defaultNow(),
  duration: varchar("duration", { length: 50 }),
  contactPerson: varchar("contact_person", { length: 255 }),
  outcome: varchar("outcome", { length: 100 }),
  notes: text("notes"),
  nextCallDate: timestamp("next_call_date"),
  nextCallNotes: text("next_call_notes"),
  calledBy: varchar("called_by", { length: 255 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const leadResponsiblePersonsTable = pgTable("lead_responsible_persons", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const rolesTable = pgTable("roles", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull().unique(),
  description: text("description"),
  permissions: jsonb("permissions").notNull().default({}),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const policyDocumentsTable = pgTable("policy_documents", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 500 }).notNull(),
  content: text("content").notNull(),
  category: varchar("category", { length: 100 }).default("general"),
  isActive: boolean("is_active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const termsConditionsTable = pgTable("terms_conditions", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  content: text("content").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const candidateCallLogsTable = pgTable("candidate_call_logs", {
  id: serial("id").primaryKey(),
  candidateId: integer("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  callDate: timestamp("call_date").notNull().defaultNow(),
  duration: varchar("duration", { length: 50 }),
  outcome: varchar("outcome", { length: 100 }),
  notes: text("notes"),
  nextCallDate: timestamp("next_call_date"),
  nextCallNotes: text("next_call_notes"),
  calledBy: varchar("called_by", { length: 255 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const cmsSettingsTable = pgTable("cms_settings", {
  id: serial("id").primaryKey(),
  key: varchar("key", { length: 255 }).notNull().unique(),
  value: text("value"),
  label: varchar("label", { length: 255 }),
  section: varchar("section", { length: 100 }),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertAdminUserSchema = createInsertSchema(adminUsersTable).omit({ id: true, createdAt: true, updatedAt: true });
export const insertJobCategorySchema = createInsertSchema(jobCategoriesTable).omit({ id: true, createdAt: true });
export const insertActivityLogSchema = createInsertSchema(activityLogsTable).omit({ id: true, createdAt: true });

export type AdminUser = typeof adminUsersTable.$inferSelect;
export type JobCategory = typeof jobCategoriesTable.$inferSelect;
export type ActivityLog = typeof activityLogsTable.$inferSelect;
export type JobApplicationExt = typeof jobApplicationsExtTable.$inferSelect;
export type JobPipeline = typeof jobPipelineTable.$inferSelect;
export type Employer = typeof employersTable.$inferSelect;
export type EmployerRequirement = typeof employerRequirementsTable.$inferSelect;
export type Lead = typeof leadsTable.$inferSelect;
