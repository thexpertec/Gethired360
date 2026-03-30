import { mysqlTable, text, int, boolean, timestamp, json, varchar, decimal } from "drizzle-orm/mysql-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { candidateProfilesTable, publishedJobsTable, jobApplicationsTable } from "./candidates";

export const adminUsersTable = mysqlTable("admin_users", {
  id: int("id").primaryKey().autoincrement(),
  fullName: varchar("full_name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  role: varchar("role", { length: 50 }).notNull().default("recruiter"),
  phone: varchar("phone", { length: 50 }),
  avatar: text("avatar"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow(),
});

export const jobCategoriesTable = mysqlTable("job_categories", {
  id: int("id").primaryKey().autoincrement(),
  name: varchar("name", { length: 255 }).notNull(),
  parentId: int("parent_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const jobApplicationsExtTable = mysqlTable("job_applications_ext", {
  id: int("id").primaryKey().autoincrement(),
  candidateId: int("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  jobId: int("job_id").notNull().references(() => publishedJobsTable.id, { onDelete: "cascade" }),
  status: varchar("status", { length: 50 }).notNull().default("pending"),
  pipelineStage: varchar("pipeline_stage", { length: 50 }).notNull().default("applied"),
  matchScore: int("match_score"),
  screeningScore: int("screening_score"),
  screeningInsights: json("screening_insights"),
  coverLetter: text("cover_letter"),
  source: varchar("source", { length: 50 }).default("direct"),
  appliedAt: timestamp("applied_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow(),
});

export const jobPipelineTable = mysqlTable("job_pipeline", {
  id: int("id").primaryKey().autoincrement(),
  applicationId: int("application_id").notNull().references(() => jobApplicationsExtTable.id, { onDelete: "cascade" }),
  jobId: int("job_id").notNull().references(() => publishedJobsTable.id, { onDelete: "cascade" }),
  candidateId: int("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  stage: varchar("stage", { length: 50 }).notNull().default("applied"),
  updatedBy: int("updated_by"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow(),
});

export const activityLogsTable = mysqlTable("activity_logs", {
  id: int("id").primaryKey().autoincrement(),
  entityType: varchar("entity_type", { length: 100 }).notNull(),
  entityId: int("entity_id").notNull(),
  action: varchar("action", { length: 100 }).notNull(),
  description: text("description").notNull(),
  performedBy: int("performed_by"),
  performedByName: varchar("performed_by_name", { length: 255 }),
  metadata: json("metadata"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const employersTable = mysqlTable("employers", {
  id: int("id").primaryKey().autoincrement(),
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
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow(),
});

export const employerRequirementsTable = mysqlTable("employer_requirements", {
  id: int("id").primaryKey().autoincrement(),
  employerId: int("employer_id").references(() => employersTable.id, { onDelete: "set null" }),
  companyName: varchar("company_name", { length: 255 }).notNull(),
  companyAddress: text("company_address"),
  contactPerson: varchar("contact_person", { length: 255 }),
  contactEmail: varchar("contact_email", { length: 255 }),
  contactPhone: varchar("contact_phone", { length: 50 }),
  jobTitle: varchar("job_title", { length: 500 }).notNull(),
  department: varchar("department", { length: 255 }),
  jobCategory: varchar("job_category", { length: 255 }),
  jobSubcategory: varchar("job_subcategory", { length: 255 }),
  numberOfPositions: int("number_of_positions").notNull().default(1),
  jobType: varchar("job_type", { length: 50 }).notNull().default("Full-time"),
  workMode: varchar("work_mode", { length: 50 }).notNull().default("On-site"),
  location: varchar("location", { length: 255 }),
  experienceMin: int("experience_min"),
  experienceMax: int("experience_max"),
  requiredEducation: varchar("required_education", { length: 255 }),
  requiredDegree: varchar("required_degree", { length: 255 }),
  requiredSkills: json("required_skills").notNull().default([]),
  skillIds: json("skill_ids").notNull().default([]),
  preferredCertifications: json("preferred_certifications").notNull().default([]),
  salaryMin: int("salary_min"),
  salaryMax: int("salary_max"),
  salaryNegotiable: boolean("salary_negotiable").notNull().default(false),
  joiningDate: varchar("joining_date", { length: 50 }),
  jobDescription: text("job_description"),
  responsibilities: text("responsibilities"),
  additionalRequirements: text("additional_requirements"),
  benefits: text("benefits"),
  status: varchar("status", { length: 50 }).notNull().default("submitted"),
  priority: varchar("priority", { length: 50 }).notNull().default("normal"),
  convertedJobId: int("converted_job_id").references(() => publishedJobsTable.id, { onDelete: "set null" }),
  termsAndConditions: text("terms_and_conditions"),
  proposedCharges: decimal("proposed_charges", { precision: 12, scale: 2 }),
  chargesType: varchar("charges_type", { length: 50 }).default("per_hire"),
  chargesNotes: text("charges_notes"),
  paymentStatus: varchar("payment_status", { length: 50 }).notNull().default("unpaid"),
  payments: json("payments").notNull().default([]),
  selectedPackage: varchar("selected_package", { length: 100 }),
  jobStage: varchar("job_stage", { length: 50 }).notNull().default("requirement"),
  adminNotes: text("admin_notes"),
  submittedBy: varchar("submitted_by", { length: 255 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow(),
});

export const proposalCommentsTable = mysqlTable("proposal_comments", {
  id: int("id").primaryKey().autoincrement(),
  requirementId: int("requirement_id").notNull().references(() => employerRequirementsTable.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  comment: text("comment").notNull(),
  status: varchar("status", { length: 50 }).notNull().default("approved"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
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
