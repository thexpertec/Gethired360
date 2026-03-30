import { pgTable, text, serial, boolean, integer, timestamp, jsonb, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { candidateProfilesTable, publishedJobsTable } from "./candidates";

export const adminUsersTable = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("recruiter"),
  phone: text("phone"),
  avatar: text("avatar"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const jobCategoriesTable = pgTable("job_categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  parentId: integer("parent_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const jobPipelineTable = pgTable("job_pipeline", {
  id: serial("id").primaryKey(),
  applicationId: integer("application_id").notNull().references(() => jobApplicationsExtTable.id, { onDelete: "cascade" }),
  jobId: integer("job_id").notNull().references(() => publishedJobsTable.id, { onDelete: "cascade" }),
  candidateId: integer("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  stage: text("stage").notNull().default("applied"),
  updatedBy: integer("updated_by"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const jobApplicationsExtTable = pgTable("job_applications_ext", {
  id: serial("id").primaryKey(),
  candidateId: integer("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
  jobId: integer("job_id").notNull().references(() => publishedJobsTable.id, { onDelete: "cascade" }),
  status: text("status").notNull().default("pending"),
  pipelineStage: text("pipeline_stage").notNull().default("applied"),
  matchScore: integer("match_score"),
  screeningScore: integer("screening_score"),
  screeningInsights: jsonb("screening_insights"),
  coverLetter: text("cover_letter"),
  source: text("source").default("direct"),
  appliedAt: timestamp("applied_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const activityLogsTable = pgTable("activity_logs", {
  id: serial("id").primaryKey(),
  entityType: text("entity_type").notNull(),
  entityId: integer("entity_id").notNull(),
  action: text("action").notNull(),
  description: text("description").notNull(),
  performedBy: integer("performed_by"),
  performedByName: text("performed_by_name"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const employersTable = pgTable("employers", {
  id: serial("id").primaryKey(),
  employerName: text("employer_name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone"),
  passwordHash: text("password_hash"),
  designation: text("designation"),
  companyName: text("company_name").notNull(),
  industry: text("industry"),
  companySize: text("company_size"),
  website: text("website"),
  location: text("location"),
  aboutCompany: text("about_company"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const employerRequirementsTable = pgTable("employer_requirements", {
  id: serial("id").primaryKey(),
  employerId: integer("employer_id").references(() => employersTable.id, { onDelete: "set null" }),
  companyName: text("company_name").notNull(),
  companyAddress: text("company_address"),
  contactPerson: text("contact_person"),
  contactEmail: text("contact_email"),
  contactPhone: text("contact_phone"),
  jobTitle: text("job_title").notNull(),
  department: text("department"),
  jobCategory: text("job_category"),
  jobSubcategory: text("job_subcategory"),
  numberOfPositions: integer("number_of_positions").notNull().default(1),
  jobType: text("job_type").notNull().default("Full-time"),
  workMode: text("work_mode").notNull().default("On-site"),
  location: text("location"),
  experienceMin: integer("experience_min"),
  experienceMax: integer("experience_max"),
  requiredEducation: text("required_education"),
  requiredDegree: text("required_degree"),
  requiredSkills: jsonb("required_skills").notNull().default([]),
  skillIds: jsonb("skill_ids").notNull().default([]),
  preferredCertifications: jsonb("preferred_certifications").notNull().default([]),
  salaryMin: integer("salary_min"),
  salaryMax: integer("salary_max"),
  salaryNegotiable: boolean("salary_negotiable").notNull().default(false),
  joiningDate: text("joining_date"),
  jobDescription: text("job_description"),
  responsibilities: text("responsibilities"),
  additionalRequirements: text("additional_requirements"),
  benefits: text("benefits"),
  status: text("status").notNull().default("submitted"),
  priority: text("priority").notNull().default("normal"),
  convertedJobId: integer("converted_job_id").references(() => publishedJobsTable.id, { onDelete: "set null" }),
  termsAndConditions: text("terms_and_conditions"),
  proposedCharges: numeric("proposed_charges"),
  chargesType: text("charges_type").default("per_hire"),
  chargesNotes: text("charges_notes"),
  paymentStatus: text("payment_status").notNull().default("unpaid"),
  payments: jsonb("payments").notNull().default([]),
  selectedPackage: text("selected_package"),
  jobStage: text("job_stage").notNull().default("requirement"),
  adminNotes: text("admin_notes"),
  submittedBy: text("submitted_by"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const proposalCommentsTable = pgTable("proposal_comments", {
  id: serial("id").primaryKey(),
  requirementId: integer("requirement_id").notNull().references(() => employerRequirementsTable.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  comment: text("comment").notNull(),
  status: text("status").notNull().default("approved"),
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
