var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// db/schema/candidates.ts
import { mysqlTable, text, int, boolean, timestamp, json, varchar } from "drizzle-orm/mysql-core";
import { createInsertSchema } from "drizzle-zod";
var candidateProfilesTable, candidateEducationTable, candidateExperienceTable, masterSkillCategoriesTable, masterSkillSubcategoriesTable, masterSkillsTable, candidateSkillsTable, candidateCertificationsTable, candidateProjectsTable, candidateStrengthsTable, candidateJobPreferencesTable, candidatePrivacySettingsTable, candidateSecuritySettingsTable, candidateProfileInsightsTable, candidateDocumentsTable, publishedJobsTable, jobApplicationsTable, savedJobsTable, jobSkillsTable, notificationsTable, interviewEvaluationsTable, insertCandidateSchema, insertEducationSchema, insertExperienceSchema, insertSkillSchema, insertCertificationSchema, insertProjectSchema, insertStrengthSchema, insertPreferencesSchema, insertPrivacySchema, insertSecuritySchema, insertDocumentSchema, emailSettingsTable;
var init_candidates = __esm({
  "db/schema/candidates.ts"() {
    "use strict";
    candidateProfilesTable = mysqlTable("candidate_profiles", {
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
    candidateEducationTable = mysqlTable("candidate_education", {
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
    candidateExperienceTable = mysqlTable("candidate_experience", {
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
    masterSkillCategoriesTable = mysqlTable("master_skill_categories", {
      id: int("id").primaryKey().autoincrement(),
      name: varchar("name", { length: 255 }).notNull().unique(),
      createdAt: timestamp("created_at").notNull().defaultNow()
    });
    masterSkillSubcategoriesTable = mysqlTable("master_skill_subcategories", {
      id: int("id").primaryKey().autoincrement(),
      categoryId: int("category_id").notNull().references(() => masterSkillCategoriesTable.id, { onDelete: "cascade" }),
      name: varchar("name", { length: 255 }).notNull(),
      createdAt: timestamp("created_at").notNull().defaultNow()
    });
    masterSkillsTable = mysqlTable("master_skills", {
      id: int("id").primaryKey().autoincrement(),
      categoryId: int("category_id").notNull().references(() => masterSkillCategoriesTable.id, { onDelete: "cascade" }),
      subcategoryId: int("subcategory_id").notNull().references(() => masterSkillSubcategoriesTable.id, { onDelete: "cascade" }),
      name: varchar("name", { length: 255 }).notNull(),
      createdAt: timestamp("created_at").notNull().defaultNow()
    });
    candidateSkillsTable = mysqlTable("candidate_skills", {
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
    candidateCertificationsTable = mysqlTable("candidate_certifications", {
      id: int("id").primaryKey().autoincrement(),
      candidateId: int("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
      certificationTitle: varchar("certification_title", { length: 500 }).notNull(),
      issuingOrganization: varchar("issuing_organization", { length: 500 }).notNull(),
      issueDate: varchar("issue_date", { length: 50 }).notNull(),
      expiryDate: varchar("expiry_date", { length: 50 }),
      createdAt: timestamp("created_at").notNull().defaultNow()
    });
    candidateProjectsTable = mysqlTable("candidate_projects", {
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
    candidateStrengthsTable = mysqlTable("candidate_strengths", {
      id: int("id").primaryKey().autoincrement(),
      candidateId: int("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
      type: varchar("type", { length: 50 }).notNull(),
      title: varchar("title", { length: 255 }).notNull(),
      description: text("description"),
      createdAt: timestamp("created_at").notNull().defaultNow()
    });
    candidateJobPreferencesTable = mysqlTable("candidate_job_preferences", {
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
    candidatePrivacySettingsTable = mysqlTable("candidate_privacy_settings", {
      id: int("id").primaryKey().autoincrement(),
      candidateId: int("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }).unique(),
      profileVisibility: varchar("profile_visibility", { length: 50 }).notNull().default("public"),
      updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow()
    });
    candidateSecuritySettingsTable = mysqlTable("candidate_security_settings", {
      id: int("id").primaryKey().autoincrement(),
      candidateId: int("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }).unique(),
      emailNotifications: boolean("email_notifications").notNull().default(true),
      whatsappNotifications: boolean("whatsapp_notifications").notNull().default(false),
      updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow()
    });
    candidateProfileInsightsTable = mysqlTable("candidate_profile_insights", {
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
    candidateDocumentsTable = mysqlTable("candidate_documents", {
      id: int("id").primaryKey().autoincrement(),
      candidateId: int("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
      fileName: varchar("file_name", { length: 500 }).notNull(),
      fileType: varchar("file_type", { length: 50 }).notNull(),
      fileSize: int("file_size"),
      fileUrl: text("file_url").notNull(),
      documentType: varchar("document_type", { length: 50 }).notNull().default("resume"),
      uploadedAt: timestamp("uploaded_at").notNull().defaultNow()
    });
    publishedJobsTable = mysqlTable("published_jobs", {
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
    jobApplicationsTable = mysqlTable("job_applications", {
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
    savedJobsTable = mysqlTable("saved_jobs", {
      id: int("id").primaryKey().autoincrement(),
      candidateId: int("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
      jobId: int("job_id").notNull().references(() => publishedJobsTable.id, { onDelete: "cascade" }),
      savedAt: timestamp("saved_at").notNull().defaultNow()
    });
    jobSkillsTable = mysqlTable("job_skills", {
      id: int("id").primaryKey().autoincrement(),
      jobId: int("job_id").notNull().references(() => publishedJobsTable.id, { onDelete: "cascade" }),
      skillId: int("skill_id").notNull().references(() => masterSkillsTable.id, { onDelete: "cascade" }),
      skillName: varchar("skill_name", { length: 255 }).notNull(),
      categoryName: varchar("category_name", { length: 255 }),
      subcategoryName: varchar("subcategory_name", { length: 255 }),
      createdAt: timestamp("created_at").notNull().defaultNow()
    });
    notificationsTable = mysqlTable("notifications", {
      id: int("id").primaryKey().autoincrement(),
      candidateId: int("candidate_id").notNull().references(() => candidateProfilesTable.id, { onDelete: "cascade" }),
      type: varchar("type", { length: 50 }).notNull().default("info"),
      title: varchar("title", { length: 500 }).notNull(),
      message: text("message").notNull(),
      isRead: boolean("is_read").notNull().default(false),
      createdAt: timestamp("created_at").notNull().defaultNow()
    });
    interviewEvaluationsTable = mysqlTable("interview_evaluations", {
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
    insertCandidateSchema = createInsertSchema(candidateProfilesTable).omit({ id: true, createdAt: true, updatedAt: true });
    insertEducationSchema = createInsertSchema(candidateEducationTable).omit({ id: true, createdAt: true });
    insertExperienceSchema = createInsertSchema(candidateExperienceTable).omit({ id: true, createdAt: true });
    insertSkillSchema = createInsertSchema(candidateSkillsTable).omit({ id: true, createdAt: true });
    insertCertificationSchema = createInsertSchema(candidateCertificationsTable).omit({ id: true, createdAt: true });
    insertProjectSchema = createInsertSchema(candidateProjectsTable).omit({ id: true, createdAt: true });
    insertStrengthSchema = createInsertSchema(candidateStrengthsTable).omit({ id: true, createdAt: true });
    insertPreferencesSchema = createInsertSchema(candidateJobPreferencesTable).omit({ id: true, createdAt: true });
    insertPrivacySchema = createInsertSchema(candidatePrivacySettingsTable).omit({ id: true, updatedAt: true });
    insertSecuritySchema = createInsertSchema(candidateSecuritySettingsTable).omit({ id: true, updatedAt: true });
    insertDocumentSchema = createInsertSchema(candidateDocumentsTable).omit({ id: true, uploadedAt: true });
    emailSettingsTable = mysqlTable("email_settings", {
      id: int("id").primaryKey().autoincrement(),
      key: varchar("key", { length: 255 }).notNull().unique(),
      value: text("value").notNull(),
      updatedAt: timestamp("updated_at").defaultNow().onUpdateNow()
    });
  }
});

// db/schema/support-messages.ts
import { mysqlTable as mysqlTable2, int as int2, text as text2, timestamp as timestamp2, boolean as boolean2, varchar as varchar2 } from "drizzle-orm/mysql-core";
var supportMessagesTable;
var init_support_messages = __esm({
  "db/schema/support-messages.ts"() {
    "use strict";
    init_candidates();
    supportMessagesTable = mysqlTable2("support_messages", {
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
  }
});

// db/schema/admin.ts
import { mysqlTable as mysqlTable3, text as text3, int as int3, boolean as boolean3, timestamp as timestamp3, json as json2, varchar as varchar3, decimal } from "drizzle-orm/mysql-core";
import { createInsertSchema as createInsertSchema2 } from "drizzle-zod";
var adminUsersTable, jobCategoriesTable, jobApplicationsExtTable, jobPipelineTable, activityLogsTable, employersTable, employerRequirementsTable, proposalCommentsTable, insertAdminUserSchema, insertJobCategorySchema, insertActivityLogSchema;
var init_admin = __esm({
  "db/schema/admin.ts"() {
    "use strict";
    init_candidates();
    adminUsersTable = mysqlTable3("admin_users", {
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
    jobCategoriesTable = mysqlTable3("job_categories", {
      id: int3("id").primaryKey().autoincrement(),
      name: varchar3("name", { length: 255 }).notNull(),
      parentId: int3("parent_id"),
      createdAt: timestamp3("created_at").notNull().defaultNow()
    });
    jobApplicationsExtTable = mysqlTable3("job_applications_ext", {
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
    jobPipelineTable = mysqlTable3("job_pipeline", {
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
    activityLogsTable = mysqlTable3("activity_logs", {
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
    employersTable = mysqlTable3("employers", {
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
    employerRequirementsTable = mysqlTable3("employer_requirements", {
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
    proposalCommentsTable = mysqlTable3("proposal_comments", {
      id: int3("id").primaryKey().autoincrement(),
      requirementId: int3("requirement_id").notNull().references(() => employerRequirementsTable.id, { onDelete: "cascade" }),
      name: varchar3("name", { length: 255 }).notNull(),
      comment: text3("comment").notNull(),
      status: varchar3("status", { length: 50 }).notNull().default("approved"),
      createdAt: timestamp3("created_at").notNull().defaultNow()
    });
    insertAdminUserSchema = createInsertSchema2(adminUsersTable).omit({ id: true, createdAt: true, updatedAt: true });
    insertJobCategorySchema = createInsertSchema2(jobCategoriesTable).omit({ id: true, createdAt: true });
    insertActivityLogSchema = createInsertSchema2(activityLogsTable).omit({ id: true, createdAt: true });
  }
});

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
var init_schema = __esm({
  "db/schema/index.ts"() {
    "use strict";
    init_candidates();
    init_support_messages();
    init_admin();
  }
});

// db/index.ts
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
var pool, db;
var init_db = __esm({
  "db/index.ts"() {
    "use strict";
    init_schema();
    init_schema();
    if (!process.env.DATABASE_URL) {
      throw new Error(
        "DATABASE_URL must be set. Format: mysql://user:pass@host:port/database"
      );
    }
    pool = mysql.createPool(process.env.DATABASE_URL);
    db = drizzle(pool, { schema: schema_exports, mode: "default" });
  }
});

// api-server/src/lib/email.ts
var email_exports = {};
__export(email_exports, {
  buildEmailTemplate: () => buildEmailTemplate,
  clearEmailCache: () => clearEmailCache,
  emailTemplates: () => emailTemplates,
  getAdminNotificationEmail: () => getAdminNotificationEmail,
  getDisabledTriggers: () => getDisabledTriggers,
  getEmailConfigForAdmin: () => getEmailConfigForAdmin,
  isEmailConfigured: () => isEmailConfigured,
  isEmailConfiguredSync: () => isEmailConfiguredSync,
  isTriggerEnabled: () => isTriggerEnabled,
  saveEmailSettings: () => saveEmailSettings,
  sendEmail: () => sendEmail,
  sendTriggeredEmail: () => sendTriggeredEmail,
  setDisabledTriggers: () => setDisabledTriggers,
  verifySmtpConnection: () => verifySmtpConnection
});
import nodemailer from "nodemailer";
import { eq } from "drizzle-orm";
async function loadDbSettings() {
  if (Date.now() - configLoadedAt < 3e4 && Object.keys(cachedConfig).length > 0) {
    return cachedConfig;
  }
  try {
    const rows = await db.select().from(emailSettingsTable);
    const map = {};
    for (const r of rows) map[r.key] = r.value;
    cachedConfig = map;
    configLoadedAt = Date.now();
    return map;
  } catch {
    return cachedConfig;
  }
}
function clearEmailCache() {
  cachedTransporter = null;
  cachedConfig = {};
  configLoadedAt = 0;
}
async function getSmtpConfig() {
  const dbSettings = await loadDbSettings();
  return {
    host: dbSettings.smtp_host || process.env.SMTP_HOST || "smtp.gmail.com",
    port: parseInt(dbSettings.smtp_port || process.env.SMTP_PORT || "587"),
    secure: (dbSettings.smtp_secure || process.env.SMTP_SECURE || "false") === "true",
    user: dbSettings.smtp_user || process.env.SMTP_USER || "",
    pass: dbSettings.smtp_pass || process.env.SMTP_PASS || "",
    fromName: dbSettings.smtp_from_name || process.env.SMTP_FROM_NAME || "GetHired360",
    fromEmail: dbSettings.smtp_from_email || process.env.SMTP_FROM_EMAIL || dbSettings.smtp_user || process.env.SMTP_USER || "noreply@gethired360.com",
    adminNotificationEmail: dbSettings.admin_notification_email || process.env.ADMIN_NOTIFICATION_EMAIL || ""
  };
}
async function getTransporter() {
  const cfg = await getSmtpConfig();
  if (!cfg.user || !cfg.pass) return null;
  cachedTransporter = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    auth: { user: cfg.user, pass: cfg.pass }
  });
  return cachedTransporter;
}
async function isEmailConfigured() {
  const cfg = await getSmtpConfig();
  return !!(cfg.user && cfg.pass);
}
function isEmailConfiguredSync() {
  return !!((cachedConfig.smtp_user || process.env.SMTP_USER) && (cachedConfig.smtp_pass || process.env.SMTP_PASS));
}
async function sendEmail({ to, subject, html, text: text4 }) {
  const configured = await isEmailConfigured();
  if (!configured) {
    console.warn("[Email] SMTP not configured \u2014 skipping email to", to);
    return false;
  }
  try {
    const transport = await getTransporter();
    if (!transport) return false;
    const cfg = await getSmtpConfig();
    const info = await transport.sendMail({
      from: `"${cfg.fromName}" <${cfg.fromEmail}>`,
      to,
      subject,
      html,
      text: text4 || html.replace(/<[^>]+>/g, "")
    });
    console.log("[Email] Sent:", info.messageId, "to:", to);
    return true;
  } catch (err) {
    console.error("[Email] Failed to send to", to, err);
    return false;
  }
}
async function verifySmtpConnection() {
  const configured = await isEmailConfigured();
  if (!configured) {
    console.warn("[Email] SMTP not configured \u2014 skipping verification");
    return false;
  }
  try {
    const transport = await getTransporter();
    if (!transport) return false;
    await transport.verify();
    console.log("[Email] SMTP connection verified successfully");
    return true;
  } catch (err) {
    console.error("[Email] SMTP connection failed:", err);
    return false;
  }
}
async function getEmailConfigForAdmin() {
  const cfg = await getSmtpConfig();
  const configured = !!(cfg.user && cfg.pass);
  let connectionStatus = "not_configured";
  if (configured) {
    try {
      const ok = await verifySmtpConnection();
      connectionStatus = ok ? "connected" : "failed";
    } catch {
      connectionStatus = "failed";
    }
  }
  return {
    configured,
    host: cfg.host,
    port: String(cfg.port),
    user: cfg.user ? `${cfg.user.substring(0, 3)}***` : "Not set",
    secure: cfg.secure,
    fromName: cfg.fromName,
    fromEmail: cfg.fromEmail,
    adminNotificationEmail: cfg.adminNotificationEmail || "Not set",
    connectionStatus,
    smtp_host: cfg.host,
    smtp_port: String(cfg.port),
    smtp_user: cfg.user,
    smtp_secure: String(cfg.secure),
    smtp_from_name: cfg.fromName,
    smtp_from_email: cfg.fromEmail,
    admin_notification_email: cfg.adminNotificationEmail
  };
}
async function saveEmailSettings(settings) {
  clearEmailCache();
  for (const [key, value] of Object.entries(settings)) {
    if (value === void 0 || value === null) continue;
    const existing = await db.select().from(emailSettingsTable).where(eq(emailSettingsTable.key, key));
    if (existing.length > 0) {
      await db.update(emailSettingsTable).set({ value, updatedAt: /* @__PURE__ */ new Date() }).where(eq(emailSettingsTable.key, key));
    } else {
      await db.insert(emailSettingsTable).values({ key, value });
    }
  }
}
async function getDisabledTriggers() {
  const dbSettings = await loadDbSettings();
  const val = dbSettings.disabled_triggers;
  if (!val) return [];
  try {
    return JSON.parse(val);
  } catch {
    return [];
  }
}
async function setDisabledTriggers(triggers) {
  await saveEmailSettings({ disabled_triggers: JSON.stringify(triggers) });
}
async function isTriggerEnabled(triggerKey) {
  const disabled = await getDisabledTriggers();
  return !disabled.includes(triggerKey);
}
async function sendTriggeredEmail(triggerKey, options) {
  const enabled = await isTriggerEnabled(triggerKey);
  if (!enabled) {
    console.log(`[Email] Trigger "${triggerKey}" is disabled \u2014 skipping email to ${options.to}`);
    return false;
  }
  return sendEmail(options);
}
async function getAdminNotificationEmail() {
  const cfg = await getSmtpConfig();
  return cfg.adminNotificationEmail;
}
function appUrl() {
  return process.env.APP_URL || "https://gethired360.com";
}
function buildEmailTemplate(content, title) {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title || "GetHired360"}</title>
</head>
<body style="margin:0;padding:0;background-color:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f8fafc;padding:32px 16px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.1);">
          <tr>
            <td style="background-color:#0f172a;padding:24px 32px;text-align:center;">
              <h1 style="margin:0;color:#ffffff;font-size:24px;font-weight:800;letter-spacing:-0.5px;">
                GET<span style="color:#22c55e;">HIRED</span>360
              </h1>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              ${content}
            </td>
          </tr>
          <tr>
            <td style="background-color:#f8fafc;padding:20px 32px;text-align:center;border-top:1px solid #e2e8f0;">
              <p style="margin:0;color:#94a3b8;font-size:12px;">
                &copy; ${(/* @__PURE__ */ new Date()).getFullYear()} GetHired360. All rights reserved.
              </p>
              <p style="margin:4px 0 0;color:#94a3b8;font-size:12px;">
                Smart Hiring. Faster Results. Better Talent.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
function btn(label, href, color = "#16a34a") {
  return `<table cellpadding="0" cellspacing="0" style="margin:24px 0;"><tr><td style="background-color:${color};border-radius:8px;padding:12px 28px;"><a href="${href}" style="color:#ffffff;text-decoration:none;font-weight:700;font-size:15px;">${label}</a></td></tr></table>`;
}
function p(text4) {
  return `<p style="margin:0 0 16px;color:#475569;font-size:15px;line-height:1.6;">${text4}</p>`;
}
function heading(text4) {
  return `<h2 style="margin:0 0 16px;color:#0f172a;font-size:22px;">${text4}</h2>`;
}
function infoBox(text4, bgColor = "#eff6ff", borderColor = "#bfdbfe", textColor = "#1e40af") {
  return `<div style="background-color:${bgColor};border:1px solid ${borderColor};border-radius:12px;padding:16px 20px;margin:16px 0;"><p style="margin:0;color:${textColor};font-size:14px;line-height:1.6;">${text4}</p></div>`;
}
var cachedTransporter, cachedConfig, configLoadedAt, emailTemplates;
var init_email = __esm({
  "api-server/src/lib/email.ts"() {
    "use strict";
    init_db();
    init_db();
    cachedTransporter = null;
    cachedConfig = {};
    configLoadedAt = 0;
    emailTemplates = {
      registration_candidate({ first_name, login_link }) {
        const link = login_link || `${appUrl()}/login`;
        return {
          subject: "Welcome to GetHired360 \u2014 Your Account is Ready",
          html: buildEmailTemplate(
            heading("Welcome to GetHired360!") + p(`Hi ${first_name},`) + p("Thank you for registering with GetHired360. Your candidate account has been created successfully.") + p("You can now browse job listings, set up your profile, and start applying for positions that match your skills and experience.") + p("A complete profile helps our system match you with the right opportunities. We recommend adding your education, skills, and work history as a first step.") + btn("Log In to Your Account", link) + p("If you did not create this account, please ignore this email."),
            "Welcome to GetHired360"
          )
        };
      },
      registration_employer({ first_name, company_name, login_link }) {
        const link = login_link || `${appUrl()}/employer-login`;
        return {
          subject: "Welcome to GetHired360 \u2014 Employer Account Created",
          html: buildEmailTemplate(
            heading("Welcome to GetHired360!") + p(`Hi ${first_name},`) + p(`Your employer account for <strong>${company_name || "your company"}</strong> has been created successfully.`) + p("You can now submit hiring requirements, explore our recruitment packages, and let our team find the best candidates for your open positions.") + p("Our recruitment experts are ready to help you hire quickly and reliably.") + btn("Go to Employer Dashboard", link, "#2563eb") + p("If you did not create this account, please ignore this email."),
            "Welcome to GetHired360"
          )
        };
      },
      forgot_password({ first_name, reset_link }) {
        const link = reset_link || `${appUrl()}/reset-password`;
        return {
          subject: "Reset Your Password \u2014 GetHired360",
          html: buildEmailTemplate(
            heading("Password Reset Request") + p(`Hi ${first_name},`) + p("We received a request to reset your password. Click the button below to set a new password. This link will expire in 1 hour.") + btn("Reset My Password", link, "#dc2626") + p("If you did not request a password reset, you can safely ignore this email. Your account remains secure.") + p(`<span style="color:#94a3b8;font-size:13px;">If the button does not work, copy and paste this link into your browser: ${link}</span>`),
            "Reset Your Password"
          )
        };
      },
      application_submitted({ first_name, job_title, company_name, login_link }) {
        const link = login_link || `${appUrl()}/login`;
        return {
          subject: `Application Submitted \u2014 ${job_title || "New Position"}`,
          html: buildEmailTemplate(
            heading("Application Submitted Successfully") + p(`Hi ${first_name},`) + p(`Your application for <strong>${job_title}</strong> at <strong>${company_name}</strong> has been received.`) + p("Our recruitment team will review your profile and get back to you with an update. In the meantime, make sure your profile is up to date for the best results.") + btn("View My Applications", link) + p("Thank you for choosing GetHired360. We wish you the best of luck."),
            `Application Submitted \u2014 ${job_title}`
          )
        };
      },
      shortlisted({ first_name, job_title, company_name, login_link }) {
        const link = login_link || `${appUrl()}/login`;
        return {
          subject: `You Have Been Shortlisted \u2014 ${job_title || "Position Update"}`,
          html: buildEmailTemplate(
            heading("Great News \u2014 You Are Shortlisted!") + p(`Hi ${first_name},`) + p(`Congratulations! You have been shortlisted for the position of <strong>${job_title}</strong> at <strong>${company_name}</strong>.`) + p("Our team is reviewing shortlisted candidates and will contact you soon with the next steps. Please make sure your contact details are correct.") + btn("View Application Status", link) + p("Keep an eye on your email and phone for further updates from our team."),
            `Shortlisted \u2014 ${job_title}`
          )
        };
      },
      interviewed({ first_name, job_title, company_name, login_link }) {
        const link = login_link || `${appUrl()}/login`;
        return {
          subject: `Interview Update \u2014 ${job_title || "Position Update"}`,
          html: buildEmailTemplate(
            heading("Interview Completed") + p(`Hi ${first_name},`) + p(`Thank you for attending the interview for <strong>${job_title}</strong> at <strong>${company_name}</strong>.`) + p("Our team is currently evaluating all candidates. We will share the outcome with you as soon as a decision is made. We appreciate your time and effort.") + btn("Check Application Status", link) + p("If you have any questions, feel free to reach out to our team."),
            `Interview Update \u2014 ${job_title}`
          )
        };
      },
      offered({ first_name, job_title, company_name, login_link }) {
        const link = login_link || `${appUrl()}/login`;
        return {
          subject: `Job Offer \u2014 ${job_title || "New Opportunity"} at ${company_name || "Company"}`,
          html: buildEmailTemplate(
            heading("You Have Received a Job Offer!") + p(`Hi ${first_name},`) + p(`We are pleased to inform you that you have been offered the position of <strong>${job_title}</strong> at <strong>${company_name}</strong>.`) + p("Please log in to your account to review the offer details. Our team will also reach out to discuss the next steps, including joining date and documentation.") + btn("Review Offer Details", link, "#2563eb") + p("Congratulations once again. We look forward to welcoming you on board."),
            `Job Offer \u2014 ${job_title}`
          )
        };
      },
      rejected({ first_name, job_title, company_name, login_link }) {
        const link = login_link || `${appUrl()}/jobs`;
        return {
          subject: `Application Update \u2014 ${job_title || "Position Update"}`,
          html: buildEmailTemplate(
            heading("Application Update") + p(`Hi ${first_name},`) + p(`Thank you for your interest in the <strong>${job_title}</strong> position at <strong>${company_name}</strong>.`) + p("After careful review, we regret to inform you that we have decided to move forward with other candidates at this time. This does not reflect on your abilities, and we encourage you to apply for other positions.") + btn("Browse More Jobs", link) + p("We appreciate the time you invested in the process. We wish you all the best in your job search."),
            `Application Update \u2014 ${job_title}`
          )
        };
      },
      hired({ first_name, job_title, company_name, login_link }) {
        const link = login_link || `${appUrl()}/login`;
        return {
          subject: `Welcome Aboard \u2014 ${job_title || "New Role"} at ${company_name || "Company"}`,
          html: buildEmailTemplate(
            heading("Welcome Aboard!") + p(`Hi ${first_name},`) + p(`We are excited to confirm that you have been hired for the position of <strong>${job_title}</strong> at <strong>${company_name}</strong>.`) + p("Our team will reach out shortly with your joining details, documentation requirements, and onboarding information. Please keep your phone and email accessible.") + btn("Go to Dashboard", link, "#16a34a") + p("Congratulations and welcome to the team. We are glad to have helped you find your next opportunity."),
            `Welcome Aboard \u2014 ${job_title}`
          )
        };
      },
      requirementSubmitted({ first_name, job_title, company_name }) {
        return {
          subject: `Requirement Received \u2014 ${job_title || "New Position"}`,
          html: buildEmailTemplate(
            heading("Hiring Requirement Received") + p(`Hi ${first_name},`) + p(`We have received your hiring requirement for <strong>${job_title}</strong> at <strong>${company_name}</strong>.`) + infoBox(
              "<strong>What happens next:</strong><br>Our recruitment team will review your requirement and begin sourcing candidates within 24 to 48 hours. You will receive shortlisted profiles directly.",
              "#f0fdf4",
              "#bbf7d0",
              "#166534"
            ) + p('If you have any questions, contact us at <a href="mailto:info@gethired360.com" style="color:#2563eb;font-weight:600;">info@gethired360.com</a>.'),
            `Requirement Received \u2014 ${job_title}`
          )
        };
      },
      adminNotification(subject, message) {
        return {
          subject: `[Admin] ${subject}`,
          html: buildEmailTemplate(
            heading(subject) + p(message),
            subject
          )
        };
      }
    };
  }
});

// server.ts
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

// api-server/src/routes/admin.ts
init_email();
init_db();
init_db();
import { Router } from "express";
import { eq as eq3, and, like, or, desc, asc, count, inArray, isNotNull } from "drizzle-orm";
import bcrypt from "bcryptjs";
import crypto from "crypto";

// db/db-helpers.ts
init_db();
import { eq as eq2 } from "drizzle-orm";
async function insertAndReturn(table, values) {
  const result = await db.insert(table).values(values);
  const insertId = result[0]?.insertId;
  if (!insertId) return null;
  const [row] = await db.select().from(table).where(eq2(table.id, insertId));
  return row || null;
}
async function updateAndReturn(table, setValues, condition) {
  await db.update(table).set(setValues).where(condition);
  const [row] = await db.select().from(table).where(condition);
  return row || null;
}

// api-server/src/routes/admin.ts
var router = Router();
var DEGREE_RANK = {
  "primary": 1,
  "middle": 2,
  "matric / ssc": 3,
  "matric": 3,
  "ssc": 3,
  "intermediate / hssc": 4,
  "intermediate": 4,
  "hssc": 4,
  "dae / diploma": 5,
  "dae": 5,
  "diploma": 5,
  "certificate": 6,
  "associate degree": 7,
  "associate": 7,
  "bachelor's degree": 8,
  "bachelors degree": 8,
  "bachelor": 8,
  "bachelors": 8,
  "bs": 8,
  "bsc": 8,
  "ba": 8,
  "bba": 8,
  "bcom": 8,
  "master's degree": 9,
  "masters degree": 9,
  "master": 9,
  "masters": 9,
  "ms": 9,
  "msc": 9,
  "ma": 9,
  "mba": 9,
  "mphil": 10,
  "m.phil": 10,
  "phd": 11,
  "ph.d": 11,
  "doctorate": 11,
  "post doctorate": 12,
  "post doc": 12,
  "postdoc": 12,
  "post doctoral": 12
};
function getDegreeRank(degreeLevel) {
  if (!degreeLevel) return -1;
  const lower = degreeLevel.toLowerCase().trim();
  if (DEGREE_RANK[lower] !== void 0) return DEGREE_RANK[lower];
  for (const [key, rank] of Object.entries(DEGREE_RANK)) {
    if (lower.includes(key) || key.includes(lower)) return rank;
  }
  return 0;
}
var adminSessions = /* @__PURE__ */ new Map();
function generateToken() {
  return crypto.randomBytes(32).toString("hex");
}
function adminAuth(req, res, next) {
  const token = req.headers.authorization?.replace("Bearer ", "");
  if (!token) return res.status(401).json({ error: "Authentication required" });
  const session = adminSessions.get(token);
  if (!session || session.expiresAt < Date.now()) {
    if (session) adminSessions.delete(token);
    return res.status(401).json({ error: "Session expired" });
  }
  req.adminUser = session;
  next();
}
function logActivity(entityType, entityId, action, description, performedBy, performedByName) {
  db.insert(activityLogsTable).values({ entityType, entityId, action, description, performedBy, performedByName }).catch(console.error);
}
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: "Email and password required" });
    const [user] = await db.select().from(adminUsersTable).where(eq3(adminUsersTable.email, email));
    if (!user) return res.status(401).json({ error: "Invalid credentials" });
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return res.status(401).json({ error: "Invalid credentials" });
    if (!user.isActive) return res.status(403).json({ error: "Account disabled" });
    const token = generateToken();
    adminSessions.set(token, { userId: user.id, role: user.role, email: user.email, fullName: user.fullName, expiresAt: Date.now() + 24 * 60 * 60 * 1e3 });
    res.json({ id: user.id, fullName: user.fullName, email: user.email, role: user.role, avatar: user.avatar, token });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.use(adminAuth);
router.get("/recruiters", async (_req, res) => {
  try {
    const users = await db.select({ id: adminUsersTable.id, fullName: adminUsersTable.fullName, email: adminUsersTable.email, role: adminUsersTable.role }).from(adminUsersTable).where(eq3(adminUsersTable.isActive, true));
    res.json(users);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.get("/dashboard/summary", async (_req, res) => {
  try {
    const allJobs = await db.select().from(publishedJobsTable);
    const totalApps = await db.select({ count: count() }).from(jobApplicationsTable);
    const now = /* @__PURE__ */ new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1e3);
    const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1e3);
    const draft = allJobs.filter((j) => j.status === "draft").length;
    const open = allJobs.filter((j) => j.status === "open" || j.status === "active").length;
    const closed = allJobs.filter((j) => j.status === "closed").length;
    const closingSoon = allJobs.filter((j) => j.applicationDeadline && new Date(j.applicationDeadline) <= sevenDaysFromNow && new Date(j.applicationDeadline) > now && (j.status === "open" || j.status === "active")).length;
    const recentlyPosted = allJobs.filter((j) => j.createdAt >= thirtyDaysAgo).length;
    const shortlisted = await db.select({ count: count() }).from(jobApplicationsTable).where(eq3(jobApplicationsTable.status, "shortlisted"));
    const hired = await db.select({ count: count() }).from(jobApplicationsTable).where(eq3(jobApplicationsTable.status, "hired"));
    res.json({
      totalJobs: allJobs.length,
      draftJobs: draft,
      openJobs: open,
      closedJobs: closed,
      closingSoon,
      recentlyPosted,
      totalApplications: totalApps[0]?.count ?? 0,
      totalShortlisted: shortlisted[0]?.count ?? 0,
      totalRecommended: 0,
      totalHired: hired[0]?.count ?? 0
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.get("/jobs", async (req, res) => {
  try {
    const { search, status, jobType, workMode, location, category, recruiterId, page = "1", limit = "20", sortBy = "createdAt", sortOrder = "desc" } = req.query;
    let allJobs = await db.select().from(publishedJobsTable).orderBy(sortOrder === "asc" ? asc(publishedJobsTable.createdAt) : desc(publishedJobsTable.createdAt));
    if (search) allJobs = allJobs.filter((j) => j.title.toLowerCase().includes(search.toLowerCase()));
    if (status) allJobs = allJobs.filter((j) => j.status === status);
    if (jobType) allJobs = allJobs.filter((j) => j.jobType === jobType);
    if (workMode) allJobs = allJobs.filter((j) => j.workMode === workMode);
    if (location) allJobs = allJobs.filter((j) => j.location?.toLowerCase().includes(location.toLowerCase()));
    if (category) allJobs = allJobs.filter((j) => j.jobCategory === category);
    if (recruiterId) allJobs = allJobs.filter((j) => j.assignedRecruiterId === parseInt(recruiterId));
    const apps = await db.select({ jobId: jobApplicationsTable.jobId, status: jobApplicationsTable.status }).from(jobApplicationsTable);
    const appsByJob = {};
    apps.forEach((a) => {
      if (!appsByJob[a.jobId]) appsByJob[a.jobId] = { total: 0, shortlisted: 0, recommended: 0 };
      appsByJob[a.jobId].total++;
      if (a.status === "shortlisted" || a.status === "interview") appsByJob[a.jobId].shortlisted++;
    });
    const pageNum = Math.max(1, parseInt(page));
    const lim = Math.min(100, Math.max(1, parseInt(limit)));
    const start = (pageNum - 1) * lim;
    const paginated = allJobs.slice(start, start + lim);
    const recruiters = await db.select({ id: adminUsersTable.id, fullName: adminUsersTable.fullName }).from(adminUsersTable);
    const recruiterMap = {};
    recruiters.forEach((r) => {
      recruiterMap[r.id] = r.fullName;
    });
    const jobs = paginated.map((j) => {
      const now = /* @__PURE__ */ new Date();
      const deadline = j.applicationDeadline ? new Date(j.applicationDeadline) : null;
      const daysToDeadline = deadline ? Math.ceil((deadline.getTime() - now.getTime()) / (1e3 * 60 * 60 * 24)) : null;
      return {
        id: j.id,
        title: j.title,
        company: j.company,
        location: j.location,
        jobCategory: j.jobCategory,
        jobType: j.jobType,
        workMode: j.workMode,
        numberOfPositions: j.numberOfPositions,
        salaryMin: j.salaryMin,
        salaryMax: j.salaryMax,
        salaryNegotiable: j.salaryNegotiable,
        status: j.status,
        applicationDeadline: j.applicationDeadline,
        daysToDeadline,
        assignedRecruiterId: j.assignedRecruiterId,
        assignedRecruiterName: j.assignedRecruiterId ? recruiterMap[j.assignedRecruiterId] ?? null : null,
        applicantsCount: appsByJob[j.id]?.total ?? 0,
        shortlistedCount: appsByJob[j.id]?.shortlisted ?? 0,
        recommendedCount: appsByJob[j.id]?.recommended ?? 0,
        createdAt: j.createdAt,
        updatedAt: j.updatedAt
      };
    });
    res.json({ jobs, total: allJobs.length, page: pageNum, totalPages: Math.ceil(allJobs.length / lim) });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.post("/jobs", async (req, res) => {
  try {
    const data = req.body;
    const job = await insertAndReturn(publishedJobsTable, {
      title: data.title,
      company: data.company || "GetHired360",
      location: data.location || "",
      salaryMin: data.salaryMin || null,
      salaryMax: data.salaryMax || null,
      salaryNegotiable: data.salaryNegotiable ?? false,
      jobType: data.jobType || "Full-time",
      workMode: data.workMode || "On-site",
      industry: data.industry || null,
      jobCategory: data.jobCategory || null,
      jobSubcategory: data.jobSubcategory || null,
      numberOfPositions: data.numberOfPositions || 1,
      experienceLevel: data.experienceLevel || null,
      experienceMin: data.experienceMin || null,
      experienceMax: data.experienceMax || null,
      requiredExperienceYears: data.requiredExperienceYears || null,
      requiredEducation: data.requiredEducation || null,
      requiredDegree: data.requiredDegree || null,
      requiredSkills: data.requiredSkills || [],
      optionalCertifications: data.optionalCertifications || [],
      requiredCertifications: data.requiredCertifications || [],
      requiredSubjects: data.requiredSubjects || [],
      description: data.description || "",
      jobOverview: data.jobOverview || null,
      responsibilities: data.responsibilities || null,
      requirements: data.requirements || null,
      benefits: data.benefits || null,
      notes: data.notes || null,
      status: data.status || "draft",
      applicationDeadline: data.applicationDeadline ? new Date(data.applicationDeadline) : null,
      postedBy: data.postedBy || null,
      assignedRecruiterId: data.assignedRecruiterId || null,
      employerId: data.employerId || null,
      department: data.department || null,
      joiningDate: data.joiningDate ? new Date(data.joiningDate) : null,
      createdById: data.createdById || null,
      lastUpdatedById: data.createdById || null
    });
    if (data.skillIds?.length > 0) {
      const skillRows = await db.select({
        id: masterSkillsTable.id,
        name: masterSkillsTable.name,
        catName: masterSkillCategoriesTable.name,
        subName: masterSkillSubcategoriesTable.name
      }).from(masterSkillsTable).innerJoin(masterSkillCategoriesTable, eq3(masterSkillsTable.categoryId, masterSkillCategoriesTable.id)).innerJoin(masterSkillSubcategoriesTable, eq3(masterSkillsTable.subcategoryId, masterSkillSubcategoriesTable.id)).where(inArray(masterSkillsTable.id, data.skillIds));
      if (skillRows.length > 0) {
        await db.insert(jobSkillsTable).values(skillRows.map((s) => ({
          jobId: job.id,
          skillId: s.id,
          skillName: s.name,
          categoryName: s.catName,
          subcategoryName: s.subName
        })));
      }
    }
    logActivity("job", job.id, "created", `Job "${job.title}" created`, data.createdById, data.createdByName);
    res.status(201).json(job);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.get("/jobs/list", async (req, res) => {
  try {
    const allJobs = await db.select({
      id: publishedJobsTable.id,
      title: publishedJobsTable.title,
      status: publishedJobsTable.status,
      createdAt: publishedJobsTable.createdAt
    }).from(publishedJobsTable).orderBy(desc(publishedJobsTable.createdAt));
    const jobs = allJobs.map((j) => ({
      id: j.id,
      title: j.title,
      status: j.status || "draft",
      postedDate: j.createdAt ? new Date(j.createdAt).toISOString().slice(0, 10) : ""
    }));
    res.json({ jobs });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.get("/jobs/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [job] = await db.select().from(publishedJobsTable).where(eq3(publishedJobsTable.id, id));
    if (!job) return res.status(404).json({ error: "Job not found" });
    const recruiters = await db.select({ id: adminUsersTable.id, fullName: adminUsersTable.fullName }).from(adminUsersTable);
    const recruiterMap = {};
    recruiters.forEach((r) => {
      recruiterMap[r.id] = r.fullName;
    });
    const jobSkills = await db.select().from(jobSkillsTable).where(eq3(jobSkillsTable.jobId, id));
    let employer = null;
    if (job.employerId) {
      const [emp] = await db.select().from(employersTable).where(eq3(employersTable.id, job.employerId));
      employer = emp || null;
    }
    res.json({
      ...job,
      assignedRecruiterName: job.assignedRecruiterId ? recruiterMap[job.assignedRecruiterId] ?? null : null,
      jobSkills,
      employer
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.patch("/jobs/:id/section", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { section, data } = req.body;
    if (!section || !data) return res.status(400).json({ error: "Section and data required" });
    const updateData = { updatedAt: /* @__PURE__ */ new Date() };
    if (data.lastUpdatedById) updateData.lastUpdatedById = data.lastUpdatedById;
    const allowedFields = {
      basicInfo: ["title", "company", "employerId", "department", "location", "jobType", "workMode", "jobCategory", "jobSubcategory", "numberOfPositions", "salaryMin", "salaryMax", "salaryNegotiable", "assignedRecruiterId"],
      requirements: ["requiredSkills", "experienceMin", "experienceMax", "requiredEducation", "requiredDegree", "requiredSubjects", "requiredCertifications", "optionalCertifications", "applicationDeadline"],
      description: ["jobOverview", "description", "responsibilities", "requirements", "benefits"],
      settings: ["applicationDeadline", "status", "visibility", "autoCloseOnDeadline", "notes"]
    };
    const fields = allowedFields[section];
    if (!fields) return res.status(400).json({ error: "Invalid section" });
    for (const field of fields) {
      if (data[field] !== void 0) {
        if (field === "applicationDeadline") {
          updateData[field] = data[field] ? new Date(data[field]) : null;
        } else {
          updateData[field] = data[field];
        }
      }
    }
    if (data.joiningDate !== void 0) {
      updateData.joiningDate = data.joiningDate ? new Date(data.joiningDate) : null;
    }
    const job = await updateAndReturn(publishedJobsTable, updateData, eq3(publishedJobsTable.id, id));
    if (!job) return res.status(404).json({ error: "Job not found" });
    if (section === "requirements" && data.skillIds !== void 0) {
      await db.delete(jobSkillsTable).where(eq3(jobSkillsTable.jobId, id));
      if (data.skillIds.length > 0) {
        const skillRows = await db.select({
          id: masterSkillsTable.id,
          name: masterSkillsTable.name,
          catName: masterSkillCategoriesTable.name,
          subName: masterSkillSubcategoriesTable.name
        }).from(masterSkillsTable).innerJoin(masterSkillCategoriesTable, eq3(masterSkillsTable.categoryId, masterSkillCategoriesTable.id)).innerJoin(masterSkillSubcategoriesTable, eq3(masterSkillsTable.subcategoryId, masterSkillSubcategoriesTable.id)).where(inArray(masterSkillsTable.id, data.skillIds));
        if (skillRows.length > 0) {
          await db.insert(jobSkillsTable).values(skillRows.map((s) => ({
            jobId: id,
            skillId: s.id,
            skillName: s.name,
            categoryName: s.catName,
            subcategoryName: s.subName
          })));
        }
      }
    }
    logActivity("job", job.id, "updated", `Job "${job.title}" section "${section}" updated`, data.lastUpdatedById);
    res.json(job);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.put("/jobs/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { skillIds, ...data } = req.body;
    data.applicationDeadline = data.applicationDeadline ? new Date(data.applicationDeadline) : null;
    data.joiningDate = data.joiningDate ? new Date(data.joiningDate) : null;
    data.updatedAt = /* @__PURE__ */ new Date();
    const job = await updateAndReturn(publishedJobsTable, data, eq3(publishedJobsTable.id, id));
    if (!job) return res.status(404).json({ error: "Job not found" });
    if (skillIds !== void 0) {
      await db.delete(jobSkillsTable).where(eq3(jobSkillsTable.jobId, id));
      if (skillIds.length > 0) {
        const skillRows = await db.select({
          id: masterSkillsTable.id,
          name: masterSkillsTable.name,
          catName: masterSkillCategoriesTable.name,
          subName: masterSkillSubcategoriesTable.name
        }).from(masterSkillsTable).innerJoin(masterSkillCategoriesTable, eq3(masterSkillsTable.categoryId, masterSkillCategoriesTable.id)).innerJoin(masterSkillSubcategoriesTable, eq3(masterSkillsTable.subcategoryId, masterSkillSubcategoriesTable.id)).where(inArray(masterSkillsTable.id, skillIds));
        if (skillRows.length > 0) {
          await db.insert(jobSkillsTable).values(skillRows.map((s) => ({
            jobId: id,
            skillId: s.id,
            skillName: s.name,
            categoryName: s.catName,
            subcategoryName: s.subName
          })));
        }
      }
    }
    logActivity("job", job.id, "updated", `Job "${job.title}" updated`, data.lastUpdatedById);
    res.json(job);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.delete("/jobs/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(publishedJobsTable).where(eq3(publishedJobsTable.id, id));
    logActivity("job", id, "deleted", `Job #${id} deleted`);
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.post("/jobs/:id/duplicate", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [original] = await db.select().from(publishedJobsTable).where(eq3(publishedJobsTable.id, id));
    if (!original) return res.status(404).json({ error: "Job not found" });
    const { id: _id, createdAt: _ca, updatedAt: _ua, ...rest } = original;
    const job = await insertAndReturn(publishedJobsTable, {
      ...rest,
      title: `${rest.title} (Copy)`,
      status: "draft"
    });
    logActivity("job", job.id, "duplicated", `Job "${job.title}" duplicated from #${id}`);
    res.status(201).json(job);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.put("/jobs/:id/status", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { status } = req.body;
    if (!["draft", "open", "closed"].includes(status)) return res.status(400).json({ error: "Invalid status" });
    const job = await updateAndReturn(publishedJobsTable, { status, updatedAt: /* @__PURE__ */ new Date() }, eq3(publishedJobsTable.id, id));
    if (!job) return res.status(404).json({ error: "Job not found" });
    logActivity("job", job.id, "status_changed", `Job "${job.title}" status changed to ${status}`);
    res.json(job);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.put("/jobs/:id/assign", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { recruiterId } = req.body;
    const job = await updateAndReturn(publishedJobsTable, { assignedRecruiterId: recruiterId, updatedAt: /* @__PURE__ */ new Date() }, eq3(publishedJobsTable.id, id));
    if (!job) return res.status(404).json({ error: "Job not found" });
    logActivity("job", job.id, "assigned", `Job "${job.title}" assigned to recruiter #${recruiterId}`);
    res.json(job);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.get("/jobs/:id/applicants", async (req, res) => {
  try {
    const jobId = parseInt(req.params.id);
    const apps = await db.select({ a: jobApplicationsTable, c: candidateProfilesTable }).from(jobApplicationsTable).innerJoin(candidateProfilesTable, eq3(jobApplicationsTable.candidateId, candidateProfilesTable.id)).where(eq3(jobApplicationsTable.jobId, jobId)).orderBy(desc(jobApplicationsTable.appliedAt));
    const [job] = await db.select().from(publishedJobsTable).where(eq3(publishedJobsTable.id, jobId));
    const candidateIds = apps.map((a) => a.c.id);
    let skillsMap = {};
    let expMap = {};
    let eduMap = {};
    let insightsMap = {};
    if (candidateIds.length > 0) {
      const [skills, exps, edus, insights] = await Promise.all([
        db.select().from(candidateSkillsTable).where(inArray(candidateSkillsTable.candidateId, candidateIds)),
        db.select().from(candidateExperienceTable).where(inArray(candidateExperienceTable.candidateId, candidateIds)),
        db.select().from(candidateEducationTable).where(inArray(candidateEducationTable.candidateId, candidateIds)),
        db.select().from(candidateProfileInsightsTable).where(inArray(candidateProfileInsightsTable.candidateId, candidateIds))
      ]);
      skills.forEach((s) => {
        (skillsMap[s.candidateId] ??= []).push(s);
      });
      exps.forEach((e) => {
        (expMap[e.candidateId] ??= []).push(e);
      });
      edus.forEach((e) => {
        (eduMap[e.candidateId] ??= []).push(e);
      });
      insights.forEach((i) => {
        insightsMap[i.candidateId] = i;
      });
    }
    const applicants = apps.map(({ a, c }) => {
      const cSkills = skillsMap[c.id] ?? [];
      const cExps = expMap[c.id] ?? [];
      const cEdus = eduMap[c.id] ?? [];
      const insight = insightsMap[c.id];
      const expYears = cExps.reduce((total, e) => {
        if (!e.startDate) return total;
        const start = new Date(e.startDate);
        const end = e.currentlyWorking || !e.endDate ? /* @__PURE__ */ new Date() : new Date(e.endDate);
        return total + Math.max(0, (end.getTime() - start.getTime()) / (1e3 * 60 * 60 * 24 * 365));
      }, 0);
      const highestDegree = cEdus.sort((a2, b) => {
        return getDegreeRank(b.degreeLevel) - getDegreeRank(a2.degreeLevel);
      })[0]?.degreeLevel ?? "";
      let matchScore = 0;
      if (job) {
        const jobSkills = job.requiredSkills ?? [];
        const candidateSkillNames = cSkills.map((s) => s.skillName?.toLowerCase() ?? "");
        const matched = jobSkills.filter((js) => candidateSkillNames.some((cs) => cs.includes(js.toLowerCase()) || js.toLowerCase().includes(cs)));
        const skillScore = jobSkills.length > 0 ? matched.length / jobSkills.length : 0.5;
        const reqExp = job.requiredExperienceYears ?? 0;
        const expScore = reqExp === 0 ? 1 : Math.min(1, Math.round(expYears) / reqExp);
        matchScore = Math.min(99, Math.max(10, Math.round(skillScore * 50 + expScore * 30 + 20)));
      }
      return {
        applicationId: a.id,
        candidateId: c.id,
        fullName: c.fullName,
        email: c.email,
        phone: c.phone,
        city: c.city,
        profilePhotoUrl: c.profilePhotoUrl,
        profileCompletion: insight?.completionPercentage ?? 0,
        matchScore,
        highestDegree,
        experienceYears: Math.round(expYears),
        skillsCount: cSkills.length,
        applicationDate: a.appliedAt,
        status: a.status,
        pipelineStage: a.status
      };
    });
    applicants.sort((a, b) => b.matchScore - a.matchScore);
    res.json({ applicants, total: applicants.length });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.put("/applications/:id/status", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { status } = req.body;
    const app2 = await updateAndReturn(jobApplicationsTable, { status, updatedAt: /* @__PURE__ */ new Date() }, eq3(jobApplicationsTable.id, id));
    if (!app2) return res.status(404).json({ error: "Application not found" });
    await db.update(candidateProfilesTable).set({ currentStage: status, updatedAt: /* @__PURE__ */ new Date() }).where(eq3(candidateProfilesTable.id, app2.candidateId));
    logActivity("application", id, "status_changed", `Application #${id} status changed to ${status}`);
    const STAGE_EMAIL_MAP = {
      shortlisted: "shortlisted",
      interview: "interviewed",
      offered: "offered",
      rejected: "rejected",
      hired: "hired"
    };
    const templateKey = STAGE_EMAIL_MAP[status];
    if (templateKey && typeof emailTemplates[templateKey] === "function") {
      const [candidate] = await db.select({ fullName: candidateProfilesTable.fullName, email: candidateProfilesTable.email }).from(candidateProfilesTable).where(eq3(candidateProfilesTable.id, app2.candidateId));
      const [job] = await db.select({ title: publishedJobsTable.title, company: publishedJobsTable.company }).from(publishedJobsTable).where(eq3(publishedJobsTable.id, app2.jobId));
      if (candidate?.email && job) {
        const tmpl = emailTemplates[templateKey]({ first_name: candidate.fullName, job_title: job.title, company_name: job.company });
        sendTriggeredEmail(templateKey, { to: candidate.email, ...tmpl }).catch(() => {
        });
      }
    }
    res.json(app2);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.get("/jobs/:id/activity", async (req, res) => {
  try {
    const jobId = parseInt(req.params.id);
    const logs = await db.select().from(activityLogsTable).where(and(eq3(activityLogsTable.entityType, "job"), eq3(activityLogsTable.entityId, jobId))).orderBy(desc(activityLogsTable.createdAt)).limit(50);
    res.json(logs);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.post("/jobs/bulk-action", async (req, res) => {
  try {
    const { jobIds, action, recruiterId } = req.body;
    if (!jobIds || !Array.isArray(jobIds) || jobIds.length === 0) return res.status(400).json({ error: "jobIds required" });
    if (action === "open") {
      await db.update(publishedJobsTable).set({ status: "open", updatedAt: /* @__PURE__ */ new Date() }).where(inArray(publishedJobsTable.id, jobIds));
    } else if (action === "close") {
      await db.update(publishedJobsTable).set({ status: "closed", updatedAt: /* @__PURE__ */ new Date() }).where(inArray(publishedJobsTable.id, jobIds));
    } else if (action === "delete") {
      await db.delete(publishedJobsTable).where(inArray(publishedJobsTable.id, jobIds));
    } else if (action === "assign" && recruiterId) {
      await db.update(publishedJobsTable).set({ assignedRecruiterId: recruiterId, updatedAt: /* @__PURE__ */ new Date() }).where(inArray(publishedJobsTable.id, jobIds));
    } else {
      return res.status(400).json({ error: "Invalid action" });
    }
    res.json({ success: true, affected: jobIds.length });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.get("/candidates/filter-options", async (req, res) => {
  try {
    const allSkills = await db.select({ skillName: candidateSkillsTable.skillName, skillCategory: candidateSkillsTable.skillCategory }).from(candidateSkillsTable);
    const allEducation = await db.select({ degreeLevel: candidateEducationTable.degreeLevel, degreeTitle: candidateEducationTable.degreeTitle, majorSubjects: candidateEducationTable.majorSubjects }).from(candidateEducationTable);
    const allProfiles = await db.select({ city: candidateProfilesTable.city }).from(candidateProfilesTable);
    const allJobs = await db.select({ jobCategory: publishedJobsTable.jobCategory, jobSubcategory: publishedJobsTable.jobSubcategory }).from(publishedJobsTable);
    const categories = await db.select().from(jobCategoriesTable);
    const masterCategories = await db.select().from(masterSkillCategoriesTable).orderBy(masterSkillCategoriesTable.name);
    const skillNames = [...new Set(allSkills.map((s) => s.skillName).filter(Boolean))].sort();
    const skillCategories = masterCategories.length > 0 ? masterCategories.map((c) => c.name) : [...new Set(allSkills.map((s) => s.skillCategory).filter(Boolean))].sort();
    const subjects = [...new Set(allEducation.map((e) => e.majorSubjects).filter(Boolean))].sort();
    const degreeNames = [...new Set(allEducation.map((e) => e.degreeTitle).filter(Boolean))].sort();
    const degreeLevels = [...new Set(allEducation.map((e) => e.degreeLevel).filter(Boolean))].sort();
    const cities = [...new Set(allProfiles.map((p2) => p2.city).filter(Boolean))].sort();
    const jobCategories = [...new Set(allJobs.map((j) => j.jobCategory).filter(Boolean))].sort();
    const jobSubcategories = [...new Set(allJobs.map((j) => j.jobSubcategory).filter(Boolean))].sort();
    const parentCategories = categories.filter((c) => !c.parentId);
    const subcategoryMap = {};
    categories.filter((c) => c.parentId).forEach((c) => {
      if (!subcategoryMap[c.parentId]) subcategoryMap[c.parentId] = [];
      subcategoryMap[c.parentId].push({ id: c.id, name: c.name });
    });
    const categoryOptions = parentCategories.length > 0 ? parentCategories.map((c) => ({ value: c.name, label: c.name, subcategories: (subcategoryMap[c.id] || []).map((s) => s.name) })) : jobCategories.map((c) => ({ value: c, label: c, subcategories: [] }));
    const allSubcategories = parentCategories.length > 0 ? categories.filter((c) => c.parentId).map((c) => c.name) : jobSubcategories;
    res.json({
      categories: categoryOptions,
      subcategories: [...new Set(allSubcategories)].sort(),
      skillCategories,
      skills: skillNames,
      subjects,
      degreeNames,
      degreeLevels,
      cities
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.get("/candidates", async (req, res) => {
  try {
    const {
      search,
      page = "1",
      limit = "20",
      sort,
      order,
      city,
      stage,
      status,
      degree,
      minCompletion,
      maxCompletion,
      fromDate,
      toDate,
      category,
      subcategory,
      skills: skillsFilter,
      subjects: subjectsFilter,
      degreeName,
      jobId,
      profileStatus: profileStatusFilter,
      skillBased: skillBasedFilter
    } = req.query;
    const allProfiles = await db.select().from(candidateProfilesTable).orderBy(desc(candidateProfilesTable.createdAt));
    const allInsights = await db.select().from(candidateProfileInsightsTable);
    const allSkills = await db.select().from(candidateSkillsTable);
    const allEducation = await db.select().from(candidateEducationTable);
    const allExperience = await db.select().from(candidateExperienceTable);
    const allApplications = await db.select().from(jobApplicationsTable);
    const insightsMap = new Map(allInsights.map((i) => [i.candidateId, i]));
    const skillsMap = /* @__PURE__ */ new Map();
    allSkills.forEach((s) => {
      const arr = skillsMap.get(s.candidateId) || [];
      arr.push(s);
      skillsMap.set(s.candidateId, arr);
    });
    const educationMap = /* @__PURE__ */ new Map();
    allEducation.forEach((e) => {
      const arr = educationMap.get(e.candidateId) || [];
      arr.push(e);
      educationMap.set(e.candidateId, arr);
    });
    const experienceMap = /* @__PURE__ */ new Map();
    allExperience.forEach((e) => {
      const arr = experienceMap.get(e.candidateId) || [];
      arr.push(e);
      experienceMap.set(e.candidateId, arr);
    });
    const appsMap = /* @__PURE__ */ new Map();
    allApplications.forEach((a) => {
      const arr = appsMap.get(a.candidateId) || [];
      arr.push(a);
      appsMap.set(a.candidateId, arr);
    });
    let candidates = allProfiles.map((c) => {
      const insights = insightsMap.get(c.id);
      const skills = skillsMap.get(c.id) || [];
      const education = educationMap.get(c.id) || [];
      const experience = experienceMap.get(c.id) || [];
      const applications = appsMap.get(c.id) || [];
      const highestDegree = education.length > 0 ? education.reduce((best, e) => {
        return getDegreeRank(e.degreeLevel) > getDegreeRank(best?.degreeLevel) ? e : best;
      }, education[0]) : null;
      const totalExpYears = experience.reduce((sum, e) => {
        if (!e.startDate) return sum;
        const start2 = new Date(e.startDate);
        const end = e.currentlyWorking ? /* @__PURE__ */ new Date() : e.endDate ? new Date(e.endDate) : /* @__PURE__ */ new Date();
        return sum + Math.max(0, (end.getTime() - start2.getTime()) / (365.25 * 24 * 60 * 60 * 1e3));
      }, 0);
      const latestApp = applications.length > 0 ? applications.sort((a, b) => new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime())[0] : null;
      return {
        id: c.id,
        fullName: c.fullName,
        email: c.email,
        phone: c.phone,
        city: c.city,
        profilePhotoUrl: c.profilePhotoUrl,
        profileStatus: c.profileStatus || "new",
        createdAt: c.createdAt,
        completionPercentage: insights?.completionPercentage ?? 0,
        matchScore: insights?.aiJobMatchScore ?? null,
        highestDegree: highestDegree?.degreeLevel || null,
        totalExperience: Math.round(totalExpYears * 10) / 10,
        skillsCount: skills.length,
        appliedJobsCount: applications.length,
        currentStage: c.currentStage || latestApp?.status || "applied",
        skillBased: c.skillBased || null,
        status: c.profileStatus || "new"
      };
    });
    if (jobId) {
      const jid = parseInt(jobId);
      if (!isNaN(jid)) {
        const applicantIds = new Set(
          allApplications.filter((a) => a.jobId === jid).map((a) => a.candidateId)
        );
        candidates = candidates.filter((c) => applicantIds.has(c.id));
      }
    }
    if (search) {
      const s = search.toLowerCase();
      candidates = candidates.filter(
        (c) => c.fullName.toLowerCase().includes(s) || c.email.toLowerCase().includes(s) || c.phone && c.phone.includes(s) || c.city && c.city.toLowerCase().includes(s) || (skillsMap.get(c.id) || []).some((sk) => sk.skillName?.toLowerCase().includes(s))
      );
    }
    if (city) candidates = candidates.filter((c) => c.city?.toLowerCase().includes(city.toLowerCase()));
    if (stage && stage !== "all") candidates = candidates.filter((c) => c.currentStage === stage);
    if (status && status !== "all") candidates = candidates.filter((c) => c.status === status);
    if (profileStatusFilter && profileStatusFilter !== "all") candidates = candidates.filter((c) => c.profileStatus === profileStatusFilter);
    if (skillBasedFilter && skillBasedFilter !== "all") candidates = candidates.filter((c) => c.skillBased === skillBasedFilter);
    if (degree && degree !== "all") candidates = candidates.filter((c) => c.highestDegree?.toLowerCase() === degree.toLowerCase());
    if (minCompletion) candidates = candidates.filter((c) => c.completionPercentage >= parseInt(minCompletion));
    if (maxCompletion) candidates = candidates.filter((c) => c.completionPercentage <= parseInt(maxCompletion));
    if (fromDate) candidates = candidates.filter((c) => c.createdAt && new Date(c.createdAt) >= new Date(fromDate));
    if (toDate) candidates = candidates.filter((c) => c.createdAt && new Date(c.createdAt) <= new Date(toDate));
    if (skillsFilter) {
      const filterSkills = skillsFilter.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
      if (filterSkills.length > 0) {
        candidates = candidates.filter((c) => {
          const cSkills = (skillsMap.get(c.id) || []).map((sk) => sk.skillName?.toLowerCase());
          return filterSkills.some((fs) => cSkills.includes(fs));
        });
      }
    }
    if (subjectsFilter) {
      const filterSubjects = subjectsFilter.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
      if (filterSubjects.length > 0) {
        candidates = candidates.filter((c) => {
          const cSubjects = (educationMap.get(c.id) || []).map((e) => e.majorSubjects?.toLowerCase()).filter(Boolean);
          return filterSubjects.some((fs) => cSubjects.some((cs) => cs.includes(fs)));
        });
      }
    }
    if (degreeName) {
      const dn = degreeName.toLowerCase();
      candidates = candidates.filter((c) => {
        const cDegrees = (educationMap.get(c.id) || []).map((e) => e.degreeTitle?.toLowerCase()).filter(Boolean);
        return cDegrees.some((d) => d.includes(dn));
      });
    }
    if (category) {
      const cat = category.toLowerCase();
      candidates = candidates.filter((c) => {
        const cSkillCats = (skillsMap.get(c.id) || []).map((sk) => sk.skillCategory?.toLowerCase()).filter(Boolean);
        return cSkillCats.some((sc) => sc.includes(cat));
      });
    }
    if (subcategory) {
      const sub = subcategory.toLowerCase();
      candidates = candidates.filter((c) => {
        const cSkillCats = (skillsMap.get(c.id) || []).map((sk) => sk.skillCategory?.toLowerCase()).filter(Boolean);
        return cSkillCats.some((sc) => sc.includes(sub));
      });
    }
    if (sort) {
      const dir = order === "asc" ? 1 : -1;
      candidates.sort((a, b) => {
        const av = a[sort] ?? "";
        const bv = b[sort] ?? "";
        if (typeof av === "number" && typeof bv === "number") return (av - bv) * dir;
        return String(av).localeCompare(String(bv)) * dir;
      });
    }
    const pageNum = Math.max(1, parseInt(page));
    const lim = Math.min(100, Math.max(1, parseInt(limit)));
    const start = (pageNum - 1) * lim;
    const paginated = candidates.slice(start, start + lim);
    res.json({
      candidates: paginated,
      total: candidates.length,
      page: pageNum,
      totalPages: Math.ceil(candidates.length / lim)
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.get("/candidates/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [profile] = await db.select().from(candidateProfilesTable).where(eq3(candidateProfilesTable.id, id));
    if (!profile) return res.status(404).json({ error: "Candidate not found" });
    const education = await db.select().from(candidateEducationTable).where(eq3(candidateEducationTable.candidateId, id));
    const experience = await db.select().from(candidateExperienceTable).where(eq3(candidateExperienceTable.candidateId, id));
    const skills = await db.select().from(candidateSkillsTable).where(eq3(candidateSkillsTable.candidateId, id));
    const certifications = await db.select().from(candidateCertificationsTable).where(eq3(candidateCertificationsTable.candidateId, id));
    const projects = await db.select().from(candidateProjectsTable).where(eq3(candidateProjectsTable.candidateId, id));
    const strengths = await db.select().from(candidateStrengthsTable).where(eq3(candidateStrengthsTable.candidateId, id));
    const [preferences] = await db.select().from(candidateJobPreferencesTable).where(eq3(candidateJobPreferencesTable.candidateId, id));
    const [insights] = await db.select().from(candidateProfileInsightsTable).where(eq3(candidateProfileInsightsTable.candidateId, id));
    const documents = await db.select().from(candidateDocumentsTable).where(eq3(candidateDocumentsTable.candidateId, id));
    const [privacy] = await db.select().from(candidatePrivacySettingsTable).where(eq3(candidatePrivacySettingsTable.candidateId, id));
    const applications = await db.select().from(jobApplicationsTable).where(eq3(jobApplicationsTable.candidateId, id)).orderBy(desc(jobApplicationsTable.appliedAt));
    const jobIds = applications.map((a) => a.jobId);
    let appliedJobs = [];
    if (jobIds.length > 0) {
      const jobs = await db.select().from(publishedJobsTable).where(inArray(publishedJobsTable.id, jobIds));
      appliedJobs = applications.map((app2) => {
        const job = jobs.find((j) => j.id === app2.jobId);
        return {
          applicationId: app2.id,
          jobId: app2.jobId,
          jobTitle: job?.title || "Unknown",
          company: job?.company || "",
          status: app2.status,
          appliedAt: app2.appliedAt,
          interviewDate: app2.interviewDate,
          recruiterNotes: app2.recruiterNotes,
          coverLetter: app2.coverLetter
        };
      });
    }
    res.json({
      profile: {
        id: profile.id,
        fullName: profile.fullName,
        email: profile.email,
        phone: profile.phone,
        cnic: profile.cnic,
        dateOfBirth: profile.dateOfBirth,
        gender: profile.gender,
        country: profile.country,
        state: profile.state,
        city: profile.city,
        area: profile.area,
        currentAddress: profile.currentAddress,
        socialProfile: profile.socialProfile,
        portfolioWebsite: profile.portfolioWebsite,
        professionalSummary: profile.professionalSummary,
        professionalOverview: profile.professionalOverview,
        profilePhotoUrl: profile.profilePhotoUrl,
        profileStatus: profile.profileStatus,
        adminNotes: profile.adminNotes || "",
        adminAreasOfStrength: profile.adminAreasOfStrength || strengths.filter((s) => s.type === "strength").map((s) => s.title).join(", "),
        adminAreasOfImprovement: profile.adminAreasOfImprovement || strengths.filter((s) => s.type === "improvement").map((s) => s.title).join(", "),
        createdAt: profile.createdAt,
        updatedAt: profile.updatedAt
      },
      education,
      experience,
      skills,
      certifications,
      projects,
      strengths,
      preferences,
      insights,
      documents,
      privacy,
      appliedJobs
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.delete("/candidates/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [profile] = await db.select().from(candidateProfilesTable).where(eq3(candidateProfilesTable.id, id));
    if (!profile) return res.status(404).json({ error: "Candidate not found" });
    await db.delete(candidateProfilesTable).where(eq3(candidateProfilesTable.id, id));
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.put("/candidates/:id/stage", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { stage, applicationId } = req.body;
    await db.update(candidateProfilesTable).set({ currentStage: stage, updatedAt: /* @__PURE__ */ new Date() }).where(eq3(candidateProfilesTable.id, id));
    if (applicationId) {
      await db.update(jobApplicationsTable).set({ status: stage, updatedAt: /* @__PURE__ */ new Date() }).where(eq3(jobApplicationsTable.id, applicationId));
    } else {
      const apps = await db.select().from(jobApplicationsTable).where(eq3(jobApplicationsTable.candidateId, id)).orderBy(desc(jobApplicationsTable.appliedAt));
      if (apps.length > 0) {
        await db.update(jobApplicationsTable).set({ status: stage, updatedAt: /* @__PURE__ */ new Date() }).where(eq3(jobApplicationsTable.id, apps[0].id));
      }
    }
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.put("/candidates/:id/profile-status", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { profileStatus } = req.body;
    const validStatuses = ["new", "reviewed", "verified", "blacklisted"];
    if (!validStatuses.includes(profileStatus)) return res.status(400).json({ error: "Invalid profile status" });
    await db.update(candidateProfilesTable).set({ profileStatus, updatedAt: /* @__PURE__ */ new Date() }).where(eq3(candidateProfilesTable.id, id));
    logActivity("candidate", id, "profile_status_updated", `Profile status changed to ${profileStatus}`);
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.put("/candidates/:id/skill-based", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { skillBased } = req.body;
    const validValues = ["blue_collar", "grey_collar", "white_collar", "new_collar", null];
    if (!validValues.includes(skillBased)) return res.status(400).json({ error: "Invalid skill based value" });
    await db.update(candidateProfilesTable).set({ skillBased, updatedAt: /* @__PURE__ */ new Date() }).where(eq3(candidateProfilesTable.id, id));
    logActivity("candidate", id, "skill_based_updated", `Skill classification changed to ${skillBased || "unset"}`);
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.put("/candidates/:id/admin-notes", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { adminNotes, adminAreasOfStrength, adminAreasOfImprovement } = req.body;
    await db.update(candidateProfilesTable).set({
      adminNotes: adminNotes ?? null,
      adminAreasOfStrength: adminAreasOfStrength ?? null,
      adminAreasOfImprovement: adminAreasOfImprovement ?? null,
      updatedAt: /* @__PURE__ */ new Date()
    }).where(eq3(candidateProfilesTable.id, id));
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.post("/candidates/bulk-action", async (req, res) => {
  try {
    const { candidateIds, action, stage } = req.body;
    if (!candidateIds?.length) return res.status(400).json({ error: "No candidates selected" });
    if (action === "delete") {
      await db.delete(candidateProfilesTable).where(inArray(candidateProfilesTable.id, candidateIds));
    } else if (action === "updateStage" && stage) {
      await db.update(candidateProfilesTable).set({ currentStage: stage, updatedAt: /* @__PURE__ */ new Date() }).where(inArray(candidateProfilesTable.id, candidateIds));
      for (const cid of candidateIds) {
        const apps = await db.select().from(jobApplicationsTable).where(eq3(jobApplicationsTable.candidateId, cid)).orderBy(desc(jobApplicationsTable.appliedAt));
        if (apps.length > 0) {
          await db.update(jobApplicationsTable).set({ status: stage, updatedAt: /* @__PURE__ */ new Date() }).where(eq3(jobApplicationsTable.id, apps[0].id));
        }
      }
    } else {
      return res.status(400).json({ error: "Invalid action" });
    }
    res.json({ success: true, affected: candidateIds.length });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.get("/candidates/:id/eval-prefill", async (req, res) => {
  try {
    const candidateId = parseInt(req.params.id);
    const [profile] = await db.select().from(candidateProfilesTable).where(eq3(candidateProfilesTable.id, candidateId));
    if (!profile) return res.status(404).json({ error: "Candidate not found" });
    const [preferences] = await db.select().from(candidateJobPreferencesTable).where(eq3(candidateJobPreferencesTable.candidateId, candidateId));
    const experience = await db.select().from(candidateExperienceTable).where(eq3(candidateExperienceTable.candidateId, candidateId)).orderBy(desc(candidateExperienceTable.createdAt));
    const strengths = await db.select().from(candidateStrengthsTable).where(eq3(candidateStrengthsTable.candidateId, candidateId));
    const latestExp = experience[0];
    const currentJobStatus = latestExp?.currentlyWorking ? "Currently Employed" : experience.length > 0 ? "Not Currently Employed" : "No Experience";
    const lastDrawnSalary = latestExp?.lastDrawnSalary || "";
    const salaryExpectation = preferences?.expectedSalary || "";
    const whenCanJoin = preferences?.availableToJoin || preferences?.availability || "";
    const areasOfStrength = strengths.filter((s) => s.type === "strength").map((s) => s.title).join(", ");
    const areasOfImprovement = strengths.filter((s) => s.type === "improvement").map((s) => s.title).join(", ");
    res.json({
      currentJobStatus,
      lastDrawnSalary,
      salaryExpectation,
      whenCanJoin,
      areasOfStrength,
      areasOfImprovement
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.get("/jobs/:jobId/evaluations", async (req, res) => {
  try {
    const jobId = parseInt(req.params.jobId);
    const evals = await db.select().from(interviewEvaluationsTable).where(eq3(interviewEvaluationsTable.jobId, jobId)).orderBy(desc(interviewEvaluationsTable.createdAt));
    const evalsByCandidate = {};
    for (const ev of evals) {
      if (!evalsByCandidate[ev.candidateId]) {
        evalsByCandidate[ev.candidateId] = {
          latestRound: ev.interviewRound,
          overallRating: ev.overallRating,
          finalDecision: ev.finalDecision,
          interviewerName: ev.interviewerName,
          lastEvaluatedDate: ev.updatedAt || ev.createdAt,
          totalRounds: 0
        };
      }
      evalsByCandidate[ev.candidateId].totalRounds++;
    }
    res.json({ evaluations: evals, summary: evalsByCandidate });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.get("/evaluations/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [ev] = await db.select().from(interviewEvaluationsTable).where(eq3(interviewEvaluationsTable.id, id));
    if (!ev) return res.status(404).json({ error: "Evaluation not found" });
    res.json(ev);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.get("/evaluations/candidate/:candidateId/job/:jobId", async (req, res) => {
  try {
    const candidateId = parseInt(req.params.candidateId);
    const jobId = parseInt(req.params.jobId);
    const evals = await db.select().from(interviewEvaluationsTable).where(and(eq3(interviewEvaluationsTable.candidateId, candidateId), eq3(interviewEvaluationsTable.jobId, jobId))).orderBy(desc(interviewEvaluationsTable.interviewRound));
    res.json({ evaluations: evals });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.post("/evaluations", async (req, res) => {
  try {
    const {
      candidateId,
      jobId,
      applicationId,
      interviewDate,
      interviewRound,
      interviewType,
      interviewerName,
      generalNotes,
      profileInsights,
      skillsEvaluation,
      candidateSkillsEvaluation,
      otherEvaluation,
      redFlags,
      redFlagOther,
      overallRating,
      finalDecision
    } = req.body;
    if (!candidateId || !jobId || !interviewDate || !interviewerName) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    const ev = await insertAndReturn(interviewEvaluationsTable, {
      candidateId,
      jobId,
      applicationId: applicationId || null,
      interviewDate,
      interviewRound: interviewRound || 1,
      interviewType: interviewType || "physical",
      interviewerName,
      generalNotes: generalNotes || null,
      profileInsights: profileInsights || {},
      skillsEvaluation: skillsEvaluation || [],
      candidateSkillsEvaluation: candidateSkillsEvaluation || [],
      otherEvaluation: otherEvaluation || [],
      redFlags: redFlags || [],
      redFlagOther: redFlagOther || null,
      overallRating: overallRating || null,
      finalDecision: finalDecision || null
    });
    logActivity("evaluation", ev.id, "created", `Interview evaluation created for candidate ${candidateId} - Round ${interviewRound || 1}`, void 0, interviewerName);
    const DECISION_STAGE_MAP = { reject: "rejected", hire: "hired", recommended: "offered", next_interview: "interview" };
    const mappedStage = DECISION_STAGE_MAP[finalDecision];
    if (mappedStage && (applicationId || ev.applicationId)) {
      const appId = applicationId || ev.applicationId;
      await db.update(jobApplicationsTable).set({ status: mappedStage, updatedAt: /* @__PURE__ */ new Date() }).where(eq3(jobApplicationsTable.id, appId));
      await db.update(candidateProfilesTable).set({ currentStage: mappedStage, updatedAt: /* @__PURE__ */ new Date() }).where(eq3(candidateProfilesTable.id, candidateId));
      const STAGE_EMAIL_MAP = { offered: "offered", rejected: "rejected", hired: "hired" };
      const evalTriggerMap = { reject: "eval_reject", hire: "eval_hire", recommended: "eval_recommended" };
      const tmplKey = STAGE_EMAIL_MAP[mappedStage];
      if (tmplKey && typeof emailTemplates[tmplKey] === "function") {
        const [cand] = await db.select({ fullName: candidateProfilesTable.fullName, email: candidateProfilesTable.email }).from(candidateProfilesTable).where(eq3(candidateProfilesTable.id, candidateId));
        const [j] = await db.select({ title: publishedJobsTable.title, company: publishedJobsTable.company }).from(publishedJobsTable).where(eq3(publishedJobsTable.id, jobId));
        if (cand?.email && j) {
          const tmpl = emailTemplates[tmplKey]({ first_name: cand.fullName, job_title: j.title, company_name: j.company });
          const triggerKey = evalTriggerMap[finalDecision] || mappedStage;
          sendTriggeredEmail(triggerKey, { to: cand.email, ...tmpl }).catch(() => {
          });
        }
      }
    }
    res.json(ev);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.put("/evaluations/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const {
      interviewDate,
      interviewRound,
      interviewType,
      interviewerName,
      generalNotes,
      profileInsights,
      skillsEvaluation,
      candidateSkillsEvaluation,
      otherEvaluation,
      redFlags,
      redFlagOther,
      overallRating,
      finalDecision
    } = req.body;
    const updates = { updatedAt: /* @__PURE__ */ new Date() };
    if (interviewDate !== void 0) updates.interviewDate = interviewDate;
    if (interviewRound !== void 0) updates.interviewRound = interviewRound;
    if (interviewType !== void 0) updates.interviewType = interviewType;
    if (interviewerName !== void 0) updates.interviewerName = interviewerName;
    if (generalNotes !== void 0) updates.generalNotes = generalNotes;
    if (profileInsights !== void 0) updates.profileInsights = profileInsights;
    if (skillsEvaluation !== void 0) updates.skillsEvaluation = skillsEvaluation;
    if (candidateSkillsEvaluation !== void 0) updates.candidateSkillsEvaluation = candidateSkillsEvaluation;
    if (otherEvaluation !== void 0) updates.otherEvaluation = otherEvaluation;
    if (redFlags !== void 0) updates.redFlags = redFlags;
    if (redFlagOther !== void 0) updates.redFlagOther = redFlagOther;
    if (overallRating !== void 0) updates.overallRating = overallRating;
    if (finalDecision !== void 0) updates.finalDecision = finalDecision;
    const ev = await updateAndReturn(interviewEvaluationsTable, updates, eq3(interviewEvaluationsTable.id, id));
    if (!ev) return res.status(404).json({ error: "Evaluation not found" });
    if (finalDecision) {
      const DECISION_STAGE_MAP = { reject: "rejected", hire: "hired", recommended: "offered", next_interview: "interview" };
      const mappedStage = DECISION_STAGE_MAP[finalDecision];
      if (mappedStage && ev.applicationId) {
        await db.update(jobApplicationsTable).set({ status: mappedStage, updatedAt: /* @__PURE__ */ new Date() }).where(eq3(jobApplicationsTable.id, ev.applicationId));
        await db.update(candidateProfilesTable).set({ currentStage: mappedStage, updatedAt: /* @__PURE__ */ new Date() }).where(eq3(candidateProfilesTable.id, ev.candidateId));
        const STAGE_EMAIL_MAP = { offered: "offered", rejected: "rejected", hired: "hired" };
        const evalTriggerMap = { reject: "eval_reject", hire: "eval_hire", recommended: "eval_recommended" };
        const tmplKey = STAGE_EMAIL_MAP[mappedStage];
        if (tmplKey && typeof emailTemplates[tmplKey] === "function") {
          const [cand] = await db.select({ fullName: candidateProfilesTable.fullName, email: candidateProfilesTable.email }).from(candidateProfilesTable).where(eq3(candidateProfilesTable.id, ev.candidateId));
          const [j] = await db.select({ title: publishedJobsTable.title, company: publishedJobsTable.company }).from(publishedJobsTable).where(eq3(publishedJobsTable.id, ev.jobId));
          if (cand?.email && j) {
            const tmpl = emailTemplates[tmplKey]({ first_name: cand.fullName, job_title: j.title, company_name: j.company });
            const triggerKey = evalTriggerMap[finalDecision] || mappedStage;
            sendTriggeredEmail(triggerKey, { to: cand.email, ...tmpl }).catch(() => {
            });
          }
        }
      }
    }
    res.json(ev);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.get("/skills/all", async (req, res) => {
  try {
    const { search, categoryId, subcategoryId } = req.query;
    const conditions = [];
    if (categoryId) conditions.push(eq3(masterSkillsTable.categoryId, Number(categoryId)));
    if (subcategoryId) conditions.push(eq3(masterSkillsTable.subcategoryId, Number(subcategoryId)));
    if (search) conditions.push(like(masterSkillsTable.name, `%${search}%`));
    const skills = await db.select({
      id: masterSkillsTable.id,
      name: masterSkillsTable.name,
      categoryId: masterSkillsTable.categoryId,
      subcategoryId: masterSkillsTable.subcategoryId,
      categoryName: masterSkillCategoriesTable.name,
      subcategoryName: masterSkillSubcategoriesTable.name,
      createdAt: masterSkillsTable.createdAt
    }).from(masterSkillsTable).leftJoin(masterSkillCategoriesTable, eq3(masterSkillsTable.categoryId, masterSkillCategoriesTable.id)).leftJoin(masterSkillSubcategoriesTable, eq3(masterSkillsTable.subcategoryId, masterSkillSubcategoriesTable.id)).where(conditions.length ? and(...conditions) : void 0).orderBy(asc(masterSkillCategoriesTable.name), asc(masterSkillSubcategoriesTable.name), asc(masterSkillsTable.name));
    res.json(skills);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.get("/skills/categories", async (_req, res) => {
  try {
    const cats = await db.select().from(masterSkillCategoriesTable).orderBy(asc(masterSkillCategoriesTable.name));
    res.json(cats);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.get("/skills/subcategories", async (req, res) => {
  try {
    const { categoryId } = req.query;
    const conditions = [];
    if (categoryId) conditions.push(eq3(masterSkillSubcategoriesTable.categoryId, Number(categoryId)));
    const subs = await db.select({
      id: masterSkillSubcategoriesTable.id,
      categoryId: masterSkillSubcategoriesTable.categoryId,
      name: masterSkillSubcategoriesTable.name,
      categoryName: masterSkillCategoriesTable.name,
      createdAt: masterSkillSubcategoriesTable.createdAt
    }).from(masterSkillSubcategoriesTable).leftJoin(masterSkillCategoriesTable, eq3(masterSkillSubcategoriesTable.categoryId, masterSkillCategoriesTable.id)).where(conditions.length ? and(...conditions) : void 0).orderBy(asc(masterSkillCategoriesTable.name), asc(masterSkillSubcategoriesTable.name));
    res.json(subs);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.post("/skills/categories", async (req, res) => {
  try {
    const { name } = req.body;
    if (!name?.trim()) return res.status(400).json({ error: "Name is required" });
    const cat = await insertAndReturn(masterSkillCategoriesTable, { name: name.trim() });
    res.json(cat);
  } catch (e) {
    if (e?.constraint || e?.code === "23505") return res.status(409).json({ error: "Category already exists" });
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.put("/skills/categories/:id", async (req, res) => {
  try {
    const { name } = req.body;
    if (!name?.trim()) return res.status(400).json({ error: "Name is required" });
    const cat = await updateAndReturn(masterSkillCategoriesTable, { name: name.trim() }, eq3(masterSkillCategoriesTable.id, Number(req.params.id)));
    if (!cat) return res.status(404).json({ error: "Not found" });
    res.json(cat);
  } catch (e) {
    if (e?.constraint || e?.code === "23505") return res.status(409).json({ error: "Category name already exists" });
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.delete("/skills/categories/:id", async (req, res) => {
  try {
    await db.delete(masterSkillCategoriesTable).where(eq3(masterSkillCategoriesTable.id, Number(req.params.id)));
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.post("/skills/subcategories", async (req, res) => {
  try {
    const { name, categoryId } = req.body;
    if (!name?.trim() || !categoryId) return res.status(400).json({ error: "Name and categoryId required" });
    const sub = await insertAndReturn(masterSkillSubcategoriesTable, { name: name.trim(), categoryId: Number(categoryId) });
    res.json(sub);
  } catch (e) {
    if (e?.constraint || e?.code === "23505") return res.status(409).json({ error: "Subcategory already exists" });
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.put("/skills/subcategories/:id", async (req, res) => {
  try {
    const { name, categoryId } = req.body;
    if (!name?.trim()) return res.status(400).json({ error: "Name is required" });
    const updates = { name: name.trim() };
    if (categoryId) updates.categoryId = Number(categoryId);
    const sub = await updateAndReturn(masterSkillSubcategoriesTable, updates, eq3(masterSkillSubcategoriesTable.id, Number(req.params.id)));
    if (!sub) return res.status(404).json({ error: "Not found" });
    res.json(sub);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.delete("/skills/subcategories/:id", async (req, res) => {
  try {
    await db.delete(masterSkillSubcategoriesTable).where(eq3(masterSkillSubcategoriesTable.id, Number(req.params.id)));
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.post("/skills", async (req, res) => {
  try {
    const { name, categoryId, subcategoryId } = req.body;
    if (!name?.trim() || !categoryId || !subcategoryId) return res.status(400).json({ error: "Name, categoryId, and subcategoryId required" });
    const [sub] = await db.select().from(masterSkillSubcategoriesTable).where(eq3(masterSkillSubcategoriesTable.id, Number(subcategoryId)));
    if (!sub || sub.categoryId !== Number(categoryId)) return res.status(400).json({ error: "Subcategory does not belong to the selected category" });
    const skill = await insertAndReturn(masterSkillsTable, { name: name.trim(), categoryId: Number(categoryId), subcategoryId: Number(subcategoryId) });
    res.json(skill);
  } catch (e) {
    if (e?.constraint || e?.code === "23505") return res.status(409).json({ error: "Skill already exists in this subcategory" });
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.put("/skills/:id", async (req, res) => {
  try {
    const { name, categoryId, subcategoryId } = req.body;
    if (!name?.trim()) return res.status(400).json({ error: "Name is required" });
    if (categoryId && subcategoryId) {
      const [sub] = await db.select().from(masterSkillSubcategoriesTable).where(eq3(masterSkillSubcategoriesTable.id, Number(subcategoryId)));
      if (!sub || sub.categoryId !== Number(categoryId)) return res.status(400).json({ error: "Subcategory does not belong to the selected category" });
    }
    const updates = { name: name.trim() };
    if (categoryId) updates.categoryId = Number(categoryId);
    if (subcategoryId) updates.subcategoryId = Number(subcategoryId);
    const skill = await updateAndReturn(masterSkillsTable, updates, eq3(masterSkillsTable.id, Number(req.params.id)));
    if (!skill) return res.status(404).json({ error: "Not found" });
    res.json(skill);
  } catch (e) {
    if (e?.constraint || e?.code === "23505") return res.status(409).json({ error: "Skill already exists in this subcategory" });
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.delete("/skills/:id", async (req, res) => {
  try {
    await db.delete(masterSkillsTable).where(eq3(masterSkillsTable.id, Number(req.params.id)));
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.post("/skills/bulk-import", async (req, res) => {
  try {
    const { records } = req.body;
    if (!Array.isArray(records) || records.length === 0) return res.status(400).json({ error: "No records provided" });
    let imported = 0, skipped = 0, duplicates = 0, failed = 0;
    const errors = [];
    for (const record of records) {
      const categoryName = record.category?.trim();
      const subcategoryName = record.subcategory?.trim();
      const skillName = record.skill?.trim();
      if (!categoryName || !subcategoryName || !skillName) {
        skipped++;
        continue;
      }
      try {
        let [cat] = await db.select().from(masterSkillCategoriesTable).where(like(masterSkillCategoriesTable.name, categoryName));
        if (!cat) {
          cat = await insertAndReturn(masterSkillCategoriesTable, { name: categoryName });
        }
        let [sub] = await db.select().from(masterSkillSubcategoriesTable).where(and(eq3(masterSkillSubcategoriesTable.categoryId, cat.id), like(masterSkillSubcategoriesTable.name, subcategoryName)));
        if (!sub) {
          sub = await insertAndReturn(masterSkillSubcategoriesTable, { name: subcategoryName, categoryId: cat.id });
        }
        const [existing] = await db.select().from(masterSkillsTable).where(and(eq3(masterSkillsTable.subcategoryId, sub.id), like(masterSkillsTable.name, skillName)));
        if (existing) {
          duplicates++;
          continue;
        }
        await db.insert(masterSkillsTable).values({ name: skillName, categoryId: cat.id, subcategoryId: sub.id });
        imported++;
      } catch (e) {
        failed++;
        errors.push(`Row: ${categoryName}/${subcategoryName}/${skillName}: ${e?.message || "Unknown error"}`);
      }
    }
    res.json({ imported, skipped, duplicates, failed, total: records.length, errors: errors.slice(0, 10) });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.get("/skills/stats", async (_req, res) => {
  try {
    const [catCount] = await db.select({ count: count() }).from(masterSkillCategoriesTable);
    const [subCount] = await db.select({ count: count() }).from(masterSkillSubcategoriesTable);
    const [skillCount] = await db.select({ count: count() }).from(masterSkillsTable);
    res.json({
      categories: { total: catCount.count },
      subcategories: { total: subCount.count },
      skills: { total: skillCount.count }
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.get("/employers", async (req, res) => {
  try {
    const { search, industry, page = "1", limit = "20" } = req.query;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
    const offset = (pageNum - 1) * limitNum;
    let query = db.select().from(employersTable).$dynamic();
    const conditions = [];
    if (search) {
      conditions.push(
        or(
          like(employersTable.employerName, `%${search}%`),
          like(employersTable.companyName, `%${search}%`),
          like(employersTable.email, `%${search}%`)
        )
      );
    }
    if (industry) {
      conditions.push(eq3(employersTable.industry, industry));
    }
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    const employers = await query.orderBy(desc(employersTable.createdAt)).limit(limitNum).offset(offset);
    const [totalResult] = conditions.length > 0 ? await db.select({ count: count() }).from(employersTable).where(and(...conditions)) : await db.select({ count: count() }).from(employersTable);
    const jobCounts = await db.select({ employerId: publishedJobsTable.employerId, count: count() }).from(publishedJobsTable).where(isNotNull(publishedJobsTable.employerId)).groupBy(publishedJobsTable.employerId);
    const jobCountMap = Object.fromEntries(jobCounts.map((j) => [j.employerId, j.count]));
    const enriched = employers.map((emp) => ({
      ...emp,
      jobCount: jobCountMap[emp.id] || 0
    }));
    res.json({
      employers: enriched,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: totalResult.count,
        totalPages: Math.ceil(totalResult.count / limitNum)
      }
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.get("/employers/list", async (_req, res) => {
  try {
    const employers = await db.select({
      id: employersTable.id,
      employerName: employersTable.employerName,
      companyName: employersTable.companyName
    }).from(employersTable).where(eq3(employersTable.isActive, true)).orderBy(employersTable.companyName);
    res.json(employers);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.get("/employers/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [employer] = await db.select().from(employersTable).where(eq3(employersTable.id, id));
    if (!employer) return res.status(404).json({ error: "Employer not found" });
    const jobs = await db.select({
      id: publishedJobsTable.id,
      title: publishedJobsTable.title,
      status: publishedJobsTable.status,
      jobType: publishedJobsTable.jobType,
      location: publishedJobsTable.location,
      createdAt: publishedJobsTable.createdAt
    }).from(publishedJobsTable).where(eq3(publishedJobsTable.employerId, id)).orderBy(desc(publishedJobsTable.createdAt));
    res.json({ ...employer, jobs });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.post("/employers", async (req, res) => {
  try {
    const { employerName, email, phone, designation, companyName, industry, companySize, website, location, aboutCompany } = req.body;
    if (!employerName || !email || !companyName) return res.status(400).json({ error: "Employer name, email, and company name are required" });
    const employer = await insertAndReturn(employersTable, {
      employerName,
      email,
      phone,
      designation,
      companyName,
      industry,
      companySize,
      website,
      location,
      aboutCompany
    });
    res.json(employer);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.put("/employers/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { employerName, email, phone, designation, companyName, industry, companySize, website, location, aboutCompany, isActive } = req.body;
    const employer = await updateAndReturn(employersTable, {
      ...employerName !== void 0 && { employerName },
      ...email !== void 0 && { email },
      ...phone !== void 0 && { phone },
      ...designation !== void 0 && { designation },
      ...companyName !== void 0 && { companyName },
      ...industry !== void 0 && { industry },
      ...companySize !== void 0 && { companySize },
      ...website !== void 0 && { website },
      ...location !== void 0 && { location },
      ...aboutCompany !== void 0 && { aboutCompany },
      ...isActive !== void 0 && { isActive },
      updatedAt: /* @__PURE__ */ new Date()
    }, eq3(employersTable.id, id));
    if (!employer) return res.status(404).json({ error: "Employer not found" });
    res.json(employer);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.delete("/employers/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.update(publishedJobsTable).set({ employerId: null }).where(eq3(publishedJobsTable.employerId, id));
    await db.delete(employersTable).where(eq3(employersTable.id, id));
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.put("/employers/:id/password", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { password } = req.body;
    if (!password || password.length < 6) return res.status(400).json({ error: "Password must be at least 6 characters" });
    const hash = await bcrypt.hash(password, 10);
    const employer = await updateAndReturn(employersTable, { passwordHash: hash, updatedAt: /* @__PURE__ */ new Date() }, eq3(employersTable.id, id));
    if (!employer) return res.status(404).json({ error: "Employer not found" });
    logActivity("employer", id, "password_changed", `Password changed for employer "${employer.employerName}"`, req.adminUser?.userId);
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.put("/candidates/:id/password", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { password } = req.body;
    if (!password || password.length < 6) return res.status(400).json({ error: "Password must be at least 6 characters" });
    const hash = await bcrypt.hash(password, 10);
    const candidate = await updateAndReturn(candidateProfilesTable, { passwordHash: hash, updatedAt: /* @__PURE__ */ new Date() }, eq3(candidateProfilesTable.id, id));
    if (!candidate) return res.status(404).json({ error: "Candidate not found" });
    logActivity("candidate", id, "password_changed", `Password changed for candidate "${candidate.fullName}"`, req.adminUser?.userId);
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.get("/requirements", async (req, res) => {
  try {
    const { search, status, priority, employerId, page = "1", limit = "20" } = req.query;
    const conditions = [];
    if (search) {
      conditions.push(or(
        like(employerRequirementsTable.jobTitle, `%${search}%`),
        like(employerRequirementsTable.companyName, `%${search}%`),
        like(employerRequirementsTable.contactPerson, `%${search}%`)
      ));
    }
    if (status && status !== "all") conditions.push(eq3(employerRequirementsTable.status, status));
    if (priority && priority !== "all") conditions.push(eq3(employerRequirementsTable.priority, priority));
    if (employerId) conditions.push(eq3(employerRequirementsTable.employerId, Number(employerId)));
    const where = conditions.length > 0 ? and(...conditions) : void 0;
    const offset = (Number(page) - 1) * Number(limit);
    const [requirements, [{ total }]] = await Promise.all([
      db.select().from(employerRequirementsTable).where(where).orderBy(desc(employerRequirementsTable.createdAt)).limit(Number(limit)).offset(offset),
      db.select({ total: count() }).from(employerRequirementsTable).where(where)
    ]);
    res.json({ requirements, total, page: Number(page), limit: Number(limit) });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.get("/requirements/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [req_item] = await db.select().from(employerRequirementsTable).where(eq3(employerRequirementsTable.id, id));
    if (!req_item) return res.status(404).json({ error: "Requirement not found" });
    let employer = null;
    if (req_item.employerId) {
      const [emp] = await db.select().from(employersTable).where(eq3(employersTable.id, req_item.employerId));
      employer = emp || null;
    }
    res.json({ ...req_item, employer });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.post("/requirements", async (req, res) => {
  try {
    const {
      employerId,
      companyName,
      contactPerson,
      contactEmail,
      contactPhone,
      jobTitle,
      department,
      jobCategory,
      jobSubcategory,
      numberOfPositions,
      jobType,
      workMode,
      location,
      experienceMin,
      experienceMax,
      requiredEducation,
      requiredDegree,
      requiredSkills,
      skillIds,
      preferredCertifications,
      salaryMin,
      salaryMax,
      salaryNegotiable,
      joiningDate,
      jobDescription,
      responsibilities,
      additionalRequirements,
      benefits,
      priority,
      termsAndConditions,
      proposedCharges,
      chargesType,
      chargesNotes,
      paymentStatus,
      payments,
      adminNotes,
      submittedBy
    } = req.body;
    if (!jobTitle || !companyName) {
      return res.status(400).json({ error: "Job title and company name are required" });
    }
    const created = await insertAndReturn(employerRequirementsTable, {
      employerId: employerId || null,
      companyName,
      contactPerson: contactPerson || null,
      contactEmail: contactEmail || null,
      contactPhone: contactPhone || null,
      jobTitle,
      department: department || null,
      jobCategory: jobCategory || null,
      jobSubcategory: jobSubcategory || null,
      numberOfPositions: numberOfPositions || 1,
      jobType: jobType || "Full-time",
      workMode: workMode || "On-site",
      location: location || null,
      experienceMin: experienceMin || null,
      experienceMax: experienceMax || null,
      requiredEducation: requiredEducation || null,
      requiredDegree: requiredDegree || null,
      requiredSkills: requiredSkills || [],
      skillIds: skillIds || [],
      preferredCertifications: preferredCertifications || [],
      salaryMin: salaryMin || null,
      salaryMax: salaryMax || null,
      salaryNegotiable: salaryNegotiable || false,
      joiningDate: joiningDate || null,
      jobDescription: jobDescription || null,
      responsibilities: responsibilities || null,
      additionalRequirements: additionalRequirements || null,
      benefits: benefits || null,
      priority: priority || "normal",
      termsAndConditions: termsAndConditions || null,
      proposedCharges: proposedCharges || null,
      chargesType: chargesType || "per_hire",
      chargesNotes: chargesNotes || null,
      paymentStatus: paymentStatus || "unpaid",
      payments: payments || [],
      adminNotes: adminNotes || null,
      submittedBy: submittedBy || null
    });
    logActivity("requirement", created.id, "created", `Job requirement "${jobTitle}" created for ${companyName}`, void 0, submittedBy);
    res.json(created);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.put("/requirements/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const updates = { updatedAt: /* @__PURE__ */ new Date() };
    const fields = [
      "employerId",
      "companyName",
      "contactPerson",
      "contactEmail",
      "contactPhone",
      "jobTitle",
      "department",
      "jobCategory",
      "jobSubcategory",
      "numberOfPositions",
      "jobType",
      "workMode",
      "location",
      "experienceMin",
      "experienceMax",
      "requiredEducation",
      "requiredDegree",
      "requiredSkills",
      "skillIds",
      "preferredCertifications",
      "salaryMin",
      "salaryMax",
      "salaryNegotiable",
      "joiningDate",
      "jobDescription",
      "responsibilities",
      "additionalRequirements",
      "benefits",
      "status",
      "priority",
      "termsAndConditions",
      "proposedCharges",
      "chargesType",
      "chargesNotes",
      "paymentStatus",
      "payments",
      "selectedPackage",
      "jobStage",
      "adminNotes",
      "submittedBy"
    ];
    fields.forEach((f) => {
      if (req.body[f] !== void 0) updates[f] = req.body[f];
    });
    const updated = await updateAndReturn(employerRequirementsTable, updates, eq3(employerRequirementsTable.id, id));
    if (!updated) return res.status(404).json({ error: "Requirement not found" });
    res.json(updated);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.delete("/requirements/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(employerRequirementsTable).where(eq3(employerRequirementsTable.id, id));
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.post("/requirements/:id/convert", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [requirement] = await db.select().from(employerRequirementsTable).where(eq3(employerRequirementsTable.id, id));
    if (!requirement) return res.status(404).json({ error: "Requirement not found" });
    const adminUser = req.adminUser;
    const job = await insertAndReturn(publishedJobsTable, {
      title: requirement.jobTitle,
      company: requirement.companyName,
      employerId: requirement.employerId,
      department: requirement.department,
      location: requirement.location || "",
      jobType: requirement.jobType,
      workMode: requirement.workMode,
      jobCategory: requirement.jobCategory,
      jobSubcategory: requirement.jobSubcategory,
      numberOfPositions: requirement.numberOfPositions,
      experienceMin: requirement.experienceMin,
      experienceMax: requirement.experienceMax,
      requiredEducation: requirement.requiredEducation,
      requiredDegree: requirement.requiredDegree,
      requiredSkills: requirement.requiredSkills,
      salaryMin: requirement.salaryMin,
      salaryMax: requirement.salaryMax,
      salaryNegotiable: requirement.salaryNegotiable,
      joiningDate: requirement.joiningDate ? new Date(requirement.joiningDate) : null,
      description: requirement.jobDescription || "",
      responsibilities: requirement.responsibilities,
      requirements: requirement.additionalRequirements,
      benefits: requirement.benefits,
      status: "draft",
      createdById: adminUser?.id
    });
    if (requirement.skillIds && Array.isArray(requirement.skillIds) && requirement.skillIds.length > 0) {
      const skillIdsArr = requirement.skillIds;
      const skills = await db.select().from(masterSkillsTable).where(inArray(masterSkillsTable.id, skillIdsArr));
      if (skills.length > 0) {
        const skillCategories = await db.select().from(masterSkillCategoriesTable);
        const skillSubcats = await db.select().from(masterSkillSubcategoriesTable);
        const catMap = {};
        skillCategories.forEach((c) => {
          catMap[c.id] = c.name;
        });
        const subMap = {};
        skillSubcats.forEach((s) => {
          subMap[s.id] = s.name;
        });
        await db.insert(jobSkillsTable).values(
          skills.map((sk) => ({
            jobId: job.id,
            skillId: sk.id,
            skillName: sk.name,
            categoryName: catMap[sk.categoryId] || "",
            subcategoryName: subMap[sk.subcategoryId] || ""
          }))
        );
      }
    }
    await db.update(employerRequirementsTable).set({
      status: "converted",
      convertedJobId: job.id,
      updatedAt: /* @__PURE__ */ new Date()
    }).where(eq3(employerRequirementsTable.id, id));
    logActivity("requirement", id, "converted", `Requirement "${requirement.jobTitle}" converted to Job #${job.id}`, adminUser?.id, adminUser?.fullName);
    res.json({ requirement: { ...requirement, status: "converted", convertedJobId: job.id }, job });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.get("/email/config", async (_req, res) => {
  try {
    const { getEmailConfigForAdmin: getEmailConfigForAdmin2 } = await Promise.resolve().then(() => (init_email(), email_exports));
    const config = await getEmailConfigForAdmin2();
    res.json(config);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.put("/email/config", async (req, res) => {
  try {
    const { saveEmailSettings: saveEmailSettings2, clearEmailCache: clearEmailCache2 } = await Promise.resolve().then(() => (init_email(), email_exports));
    const { smtp_host, smtp_port, smtp_user, smtp_pass, smtp_secure, smtp_from_name, smtp_from_email, admin_notification_email } = req.body;
    const settings = {};
    if (smtp_host !== void 0) settings.smtp_host = smtp_host;
    if (smtp_port !== void 0) settings.smtp_port = smtp_port;
    if (smtp_user !== void 0) settings.smtp_user = smtp_user;
    if (smtp_pass !== void 0) settings.smtp_pass = smtp_pass;
    if (smtp_secure !== void 0) settings.smtp_secure = smtp_secure;
    if (smtp_from_name !== void 0) settings.smtp_from_name = smtp_from_name;
    if (smtp_from_email !== void 0) settings.smtp_from_email = smtp_from_email;
    if (admin_notification_email !== void 0) settings.admin_notification_email = admin_notification_email;
    await saveEmailSettings2(settings);
    clearEmailCache2();
    res.json({ success: true, message: "SMTP configuration saved successfully" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to save configuration" });
  }
});
router.get("/email/templates", async (_req, res) => {
  try {
    const templates = [
      {
        id: "registration_candidate",
        name: "Candidate Registration",
        trigger: "When a new candidate registers",
        variables: ["first_name", "login_link"],
        category: "Registration"
      },
      {
        id: "registration_employer",
        name: "Employer Registration",
        trigger: "When a new employer registers",
        variables: ["first_name", "company_name", "login_link"],
        category: "Registration"
      },
      {
        id: "forgot_password",
        name: "Forgot Password",
        trigger: "When a user requests a password reset",
        variables: ["first_name", "reset_link"],
        category: "Authentication"
      },
      {
        id: "application_submitted",
        name: "Application Submitted",
        trigger: "When a candidate applies for a job",
        variables: ["first_name", "job_title", "company_name", "login_link"],
        category: "Applications"
      },
      {
        id: "shortlisted",
        name: "Candidate Shortlisted",
        trigger: "When application status changes to shortlisted",
        variables: ["first_name", "job_title", "company_name", "login_link"],
        category: "Pipeline"
      },
      {
        id: "interviewed",
        name: "Interview Completed",
        trigger: "When application status changes to interview",
        variables: ["first_name", "job_title", "company_name", "login_link"],
        category: "Pipeline"
      },
      {
        id: "offered",
        name: "Job Offer",
        trigger: "When application status changes to offered or evaluation decision is 'Recommended'",
        variables: ["first_name", "job_title", "company_name", "login_link"],
        category: "Pipeline"
      },
      {
        id: "rejected",
        name: "Application Rejected",
        trigger: "When application status changes to rejected or evaluation decision is 'Reject'",
        variables: ["first_name", "job_title", "company_name", "login_link"],
        category: "Pipeline"
      },
      {
        id: "hired",
        name: "Candidate Hired",
        trigger: "When application status changes to hired or evaluation decision is 'Hire'",
        variables: ["first_name", "job_title", "company_name", "login_link"],
        category: "Pipeline"
      },
      {
        id: "requirementSubmitted",
        name: "Requirement Received",
        trigger: "When an employer submits a hiring requirement",
        variables: ["first_name", "job_title", "company_name"],
        category: "Requirements"
      },
      {
        id: "adminNotification",
        name: "Admin Notification",
        trigger: "System notifications sent to admin email",
        variables: ["subject", "message"],
        category: "System"
      }
    ];
    res.json({ templates });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.get("/email/triggers", async (_req, res) => {
  try {
    const { getDisabledTriggers: getDisabledTriggers2 } = await Promise.resolve().then(() => (init_email(), email_exports));
    const disabled = await getDisabledTriggers2();
    const allTriggers = [
      { key: "registration_candidate", event: "Candidate Registration", template: "registration_candidate", endpoint: "POST /api/candidates" },
      { key: "registration_employer", event: "Employer Registration", template: "registration_employer", endpoint: "POST /api/employers/register" },
      { key: "application_submitted", event: "Job Application", template: "application_submitted", endpoint: "POST /api/jobs/:id/apply" },
      { key: "shortlisted", event: "Stage: Shortlisted", template: "shortlisted", endpoint: "PUT /api/admin/applications/:id/status" },
      { key: "interviewed", event: "Stage: Interview", template: "interviewed", endpoint: "PUT /api/admin/applications/:id/status" },
      { key: "offered", event: "Stage: Offered", template: "offered", endpoint: "PUT /api/admin/applications/:id/status" },
      { key: "rejected", event: "Stage: Rejected", template: "rejected", endpoint: "PUT /api/admin/applications/:id/status" },
      { key: "hired", event: "Stage: Hired", template: "hired", endpoint: "PUT /api/admin/applications/:id/status" },
      { key: "eval_reject", event: "Evaluation \u2192 Reject", template: "rejected", endpoint: "POST/PUT /api/admin/evaluations" },
      { key: "eval_hire", event: "Evaluation \u2192 Hire", template: "hired", endpoint: "POST/PUT /api/admin/evaluations" },
      { key: "eval_recommended", event: "Evaluation \u2192 Recommended", template: "offered", endpoint: "POST/PUT /api/admin/evaluations" },
      { key: "requirementSubmitted", event: "Requirement Submitted", template: "requirementSubmitted", endpoint: "POST /api/employers/requirements" },
      { key: "adminNotification", event: "Admin Alert (New Requirement)", template: "adminNotification", endpoint: "POST /api/employers/requirements" },
      { key: "forgot_password", event: "Forgot Password", template: "forgot_password", endpoint: "Not yet implemented" }
    ];
    const triggers = allTriggers.map((t) => ({
      ...t,
      status: t.key === "forgot_password" ? "pending" : disabled.includes(t.key) ? "disabled" : "active"
    }));
    res.json({ triggers });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.put("/email/triggers/:key", async (req, res) => {
  try {
    const { getDisabledTriggers: getDisabledTriggers2, setDisabledTriggers: setDisabledTriggers2 } = await Promise.resolve().then(() => (init_email(), email_exports));
    const { key } = req.params;
    const { enabled } = req.body;
    const disabled = await getDisabledTriggers2();
    if (enabled) {
      await setDisabledTriggers2(disabled.filter((k) => k !== key));
    } else {
      if (!disabled.includes(key)) {
        await setDisabledTriggers2([...disabled, key]);
      }
    }
    res.json({ success: true, message: `Trigger ${enabled ? "enabled" : "disabled"}` });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to update trigger" });
  }
});
router.post("/email/test", async (req, res) => {
  try {
    const { to, templateId } = req.body;
    if (!to) return res.status(400).json({ error: "Recipient email required" });
    const { sendEmail: sendEmail3, emailTemplates: templates, isEmailConfigured: isEmailConfigured2 } = await Promise.resolve().then(() => (init_email(), email_exports));
    if (!await isEmailConfigured2()) {
      return res.status(400).json({ error: "SMTP is not configured. Please configure your SMTP settings first." });
    }
    const sampleVars = {
      first_name: "Test User",
      job_title: "Software Engineer",
      company_name: "Acme Corp",
      login_link: process.env.APP_URL || "https://gethired360.com",
      reset_link: (process.env.APP_URL || "https://gethired360.com") + "/reset-password?token=sample"
    };
    let email;
    const tmplKey = templateId;
    if (tmplKey && typeof templates[tmplKey] === "function") {
      if (tmplKey === "adminNotification") {
        email = templates[tmplKey]("Test Admin Notification", "This is a test notification from GetHired360 email system.");
      } else {
        email = templates[tmplKey](sampleVars);
      }
    } else {
      email = templates.registration_candidate(sampleVars);
    }
    const ok = await sendEmail3({ to, ...email });
    if (ok) {
      res.json({ success: true, message: `Test email sent to ${to}` });
    } else {
      res.status(500).json({ error: "Failed to send test email. Check SMTP configuration." });
    }
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message || "Failed to send test email" });
  }
});
router.get("/email/preview/:templateId", async (req, res) => {
  try {
    const { emailTemplates: templates } = await Promise.resolve().then(() => (init_email(), email_exports));
    const templateId = req.params.templateId;
    const sampleVars = {
      first_name: "Ahmed Hassan",
      job_title: "Senior Software Engineer",
      company_name: "TechVentures Pakistan",
      login_link: process.env.APP_URL || "https://gethired360.com",
      reset_link: (process.env.APP_URL || "https://gethired360.com") + "/reset-password?token=sample123"
    };
    const tmplKey = templateId;
    if (!tmplKey || typeof templates[tmplKey] !== "function") {
      return res.status(404).json({ error: "Template not found" });
    }
    let email;
    if (tmplKey === "adminNotification") {
      email = templates[tmplKey]("New Hiring Requirement Received", "A new requirement for Senior Software Engineer has been submitted by TechVentures Pakistan.");
    } else {
      email = templates[tmplKey](sampleVars);
    }
    res.json({ subject: email.subject, html: email.html });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.get("/requirements/:id/comments", async (req, res) => {
  try {
    const requirementId = parseInt(req.params.id);
    const comments = await db.select().from(proposalCommentsTable).where(eq3(proposalCommentsTable.requirementId, requirementId)).orderBy(desc(proposalCommentsTable.createdAt));
    res.json(comments);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.put("/comments/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { status } = req.body;
    if (!["approved", "rejected", "spam"].includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }
    const updated = await updateAndReturn(proposalCommentsTable, { status }, eq3(proposalCommentsTable.id, id));
    if (!updated) return res.status(404).json({ error: "Comment not found" });
    res.json(updated);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.delete("/comments/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(proposalCommentsTable).where(eq3(proposalCommentsTable.id, id));
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
var admin_default = router;

// api-server/src/routes/candidates.ts
init_db();
init_db();
init_email();
import { Router as Router2 } from "express";
import { eq as eq4, like as like2, or as or2, sql as sql2 } from "drizzle-orm";
import bcrypt2 from "bcryptjs";
var router2 = Router2();
function calcInsights(profile, education, experience, skills, certifications, projects, preferences) {
  const basicInfoComplete = !!(profile.fullName && profile.email && profile.phone);
  const educationComplete = education.length > 0;
  const experienceComplete = experience.length > 0;
  const skillsComplete = skills.length >= 3;
  const certificationsComplete = certifications.length > 0;
  const projectsComplete = projects.length > 0;
  const preferencesComplete = !!preferences;
  const sections = [
    { name: "Basic Info", complete: basicInfoComplete },
    { name: "Education", complete: educationComplete },
    { name: "Experience", complete: experienceComplete },
    { name: "Skills", complete: skillsComplete },
    { name: "Certifications", complete: certificationsComplete },
    { name: "Projects", complete: projectsComplete },
    { name: "Job Preferences", complete: preferencesComplete }
  ];
  const completedCount = sections.filter((s) => s.complete).length;
  const completionPercentage = Math.round(completedCount / sections.length * 100);
  const missingSections = sections.filter((s) => !s.complete).map((s) => s.name);
  const aiSuggestions = [];
  if (!profile.professionalOverview) aiSuggestions.push("Add a professional overview to increase visibility");
  if (skills.length < 5) aiSuggestions.push("Add more skills to improve job matching accuracy");
  if (!profile.profilePhotoUrl) aiSuggestions.push("Add a professional profile photo to stand out");
  if (certifications.length === 0) aiSuggestions.push("Include certifications to validate your expertise");
  if (projects.length === 0) aiSuggestions.push("Showcase portfolio projects to demonstrate practical skills");
  const skillGapAnalysis = [];
  const skillNames = skills.map((s) => s.skillName.toLowerCase());
  if (!skillNames.some((s) => s.includes("communication"))) skillGapAnalysis.push("Communication skills are highly valued by recruiters");
  if (!skillNames.some((s) => s.includes("leadership"))) skillGapAnalysis.push("Leadership experience differentiates senior candidates");
  if (!skillNames.some((s) => s.includes("project management"))) skillGapAnalysis.push("Project management skills improve career growth opportunities");
  const resumeScore = Math.min(100, completionPercentage + (aiSuggestions.length === 0 ? 5 : 0));
  const aiJobMatchScore = Math.round(completionPercentage * 0.85);
  return {
    completionPercentage,
    basicInfoComplete,
    educationComplete,
    experienceComplete,
    skillsComplete,
    certificationsComplete,
    projectsComplete,
    preferencesComplete,
    resumeScore,
    aiSuggestions,
    skillGapAnalysis,
    aiJobMatchScore,
    missingSections
  };
}
router2.get("/", async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;
    const offset = parseInt(req.query.offset) || 0;
    const search = req.query.search;
    const city = req.query.city;
    const industry = req.query.industry;
    let query = db.select().from(candidateProfilesTable);
    const conditions = [];
    if (search) {
      conditions.push(or2(
        like2(candidateProfilesTable.fullName, `%${search}%`),
        like2(candidateProfilesTable.email, `%${search}%`)
      ));
    }
    if (city) conditions.push(like2(candidateProfilesTable.city, `%${city}%`));
    const candidates = await db.select().from(candidateProfilesTable).limit(limit).offset(offset);
    const total = await db.select({ count: sql2`count(*)` }).from(candidateProfilesTable);
    res.json({
      candidates: candidates.map(formatCandidate),
      total: Number(total[0].count),
      limit,
      offset
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error", message: String(e) });
  }
});
router2.post("/login", async (req, res) => {
  try {
    const { email, phone, password } = req.body;
    const identifier = (email || phone || "").trim();
    if (!identifier) return res.status(400).json({ error: "Email or phone is required" });
    if (!password) return res.status(400).json({ error: "Password is required" });
    const [candidate] = await db.select().from(candidateProfilesTable).where(
      email ? like2(candidateProfilesTable.email, identifier) : eq4(candidateProfilesTable.phone, identifier)
    ).limit(1);
    if (!candidate) return res.status(401).json({ error: "Invalid credentials" });
    if (!candidate.passwordHash) return res.status(401).json({ error: "Invalid credentials. Please register again with a password." });
    const valid = await bcrypt2.compare(password, candidate.passwordHash);
    if (!valid) return res.status(401).json({ error: "Invalid credentials" });
    res.json({ id: candidate.id, fullName: candidate.fullName, email: candidate.email });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router2.post("/", async (req, res) => {
  try {
    const data = req.body;
    const fieldErrors = {};
    if (!data.fullName?.trim()) fieldErrors.fullName = "Full name is required";
    if (!data.email?.trim()) {
      fieldErrors.email = "Email address is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      fieldErrors.email = "Please enter a valid email address";
    }
    if (!data.phone?.trim()) fieldErrors.phone = "Phone number is required";
    if (!data.password) {
      fieldErrors.password = "Password is required";
    } else if (data.password.length < 6) {
      fieldErrors.password = "Password must be at least 6 characters";
    }
    if (Object.keys(fieldErrors).length > 0) {
      return res.status(400).json({ error: "Please fix the errors below", code: "VALIDATION_ERROR", fieldErrors });
    }
    if (data.email) {
      const [existing] = await db.select({ id: candidateProfilesTable.id }).from(candidateProfilesTable).where(eq4(candidateProfilesTable.email, data.email.trim().toLowerCase()));
      if (existing) {
        return res.status(409).json({ error: "This email is already registered", code: "EMAIL_EXISTS", fieldErrors: { email: "This email is already registered. Try signing in instead." } });
      }
    }
    if (data.phone) {
      const normalizedPhone = data.phone.replace(/\s/g, "");
      const phoneResults = await db.select({ id: candidateProfilesTable.id, phone: candidateProfilesTable.phone }).from(candidateProfilesTable);
      const phoneExists = phoneResults.some((r) => r.phone?.replace(/\s/g, "") === normalizedPhone);
      if (phoneExists) {
        return res.status(409).json({ error: "This phone number is already registered", code: "PHONE_EXISTS", fieldErrors: { phone: "This phone number is already registered" } });
      }
    }
    const passwordHash = await bcrypt2.hash(data.password, 10);
    const candidate = await insertAndReturn(candidateProfilesTable, {
      fullName: data.fullName.trim(),
      email: data.email.trim().toLowerCase(),
      phone: data.phone,
      cnic: data.cnic ?? null,
      passwordHash,
      dateOfBirth: data.dateOfBirth ?? null,
      gender: data.gender ?? null,
      country: data.country ?? null,
      state: data.state ?? null,
      city: data.city ?? null,
      area: data.area ?? null,
      currentAddress: data.currentAddress ?? null,
      socialProfile: data.socialProfile ?? null,
      portfolioWebsite: data.portfolioWebsite ?? null,
      professionalSummary: data.professionalSummary ?? null,
      professionalOverview: data.professionalOverview ?? null,
      profilePhotoUrl: data.profilePhotoUrl ?? null,
      emailVerified: data.emailVerified ?? false,
      phoneVerified: data.phoneVerified ?? false,
      profileStatus: data.profileStatus ?? "draft"
    });
    const welcomeEmail = emailTemplates.registration_candidate({ first_name: candidate.fullName });
    sendTriggeredEmail("registration_candidate", { to: candidate.email, ...welcomeEmail }).catch(() => {
    });
    res.status(201).json(formatCandidate(candidate));
  } catch (e) {
    console.error(e);
    if (e?.code === "ER_DUP_ENTRY" || e?.code === "23505") {
      const detail = String(e?.detail || e?.constraint || "");
      if (detail.includes("email")) {
        return res.status(409).json({ error: "This email is already registered", code: "EMAIL_EXISTS", fieldErrors: { email: "This email is already registered. Try signing in instead." } });
      }
      if (detail.includes("phone")) {
        return res.status(409).json({ error: "This phone number is already registered", code: "PHONE_EXISTS", fieldErrors: { phone: "This phone number is already registered" } });
      }
      return res.status(409).json({ error: "An account with these details already exists", code: "DUPLICATE", fieldErrors: {} });
    }
    res.status(500).json({ error: "Something went wrong. Please try again.", code: "SERVER_ERROR" });
  }
});
router2.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [profile] = await db.select().from(candidateProfilesTable).where(eq4(candidateProfilesTable.id, id));
    if (!profile) return res.status(404).json({ error: "Not found", message: "Candidate not found" });
    const [education, experience, skills, certifications, projects, strengths, documents] = await Promise.all([
      db.select().from(candidateEducationTable).where(eq4(candidateEducationTable.candidateId, id)),
      db.select().from(candidateExperienceTable).where(eq4(candidateExperienceTable.candidateId, id)),
      db.select().from(candidateSkillsTable).where(eq4(candidateSkillsTable.candidateId, id)),
      db.select().from(candidateCertificationsTable).where(eq4(candidateCertificationsTable.candidateId, id)),
      db.select().from(candidateProjectsTable).where(eq4(candidateProjectsTable.candidateId, id)),
      db.select().from(candidateStrengthsTable).where(eq4(candidateStrengthsTable.candidateId, id)),
      db.select().from(candidateDocumentsTable).where(eq4(candidateDocumentsTable.candidateId, id))
    ]);
    const [preferences] = await db.select().from(candidateJobPreferencesTable).where(eq4(candidateJobPreferencesTable.candidateId, id));
    const [privacy] = await db.select().from(candidatePrivacySettingsTable).where(eq4(candidatePrivacySettingsTable.candidateId, id));
    const [security] = await db.select().from(candidateSecuritySettingsTable).where(eq4(candidateSecuritySettingsTable.candidateId, id));
    const insightData = calcInsights(profile, education, experience, skills, certifications, projects, preferences);
    let [insights] = await db.select().from(candidateProfileInsightsTable).where(eq4(candidateProfileInsightsTable.candidateId, id));
    if (!insights) {
      const created = await insertAndReturn(candidateProfileInsightsTable, {
        candidateId: id,
        ...insightData
      });
      insights = created;
    } else {
      const updated = await updateAndReturn(candidateProfileInsightsTable, { ...insightData, updatedAt: /* @__PURE__ */ new Date() }, eq4(candidateProfileInsightsTable.candidateId, id));
      insights = updated;
    }
    res.json({
      profile: formatCandidate(profile),
      education: education.map(formatEducation),
      experience: experience.map(formatExperience),
      skills: skills.map(formatSkill),
      certifications: certifications.map(formatCertification),
      projects: projects.map(formatProject),
      strengths: strengths.map(formatStrength),
      preferences: preferences ? formatPreferences(preferences) : null,
      privacy: privacy ? formatPrivacy(privacy) : null,
      security: security ? formatSecurity(security) : null,
      insights: formatInsights(insights),
      documents: documents.map(formatDocument)
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error", message: String(e) });
  }
});
router2.put("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const data = req.body;
    const candidate = await updateAndReturn(candidateProfilesTable, {
      fullName: data.fullName,
      email: data.email,
      phone: data.phone,
      cnic: data.cnic,
      dateOfBirth: data.dateOfBirth ?? null,
      gender: data.gender ?? null,
      country: data.country ?? null,
      state: data.state ?? null,
      city: data.city ?? null,
      area: data.area ?? null,
      currentAddress: data.currentAddress ?? null,
      socialProfile: data.socialProfile ?? null,
      portfolioWebsite: data.portfolioWebsite ?? null,
      professionalSummary: data.professionalSummary ?? null,
      professionalOverview: data.professionalOverview ?? null,
      profilePhotoUrl: data.profilePhotoUrl ?? null,
      emailVerified: data.emailVerified ?? false,
      phoneVerified: data.phoneVerified ?? false,
      profileStatus: data.profileStatus ?? "active",
      updatedAt: /* @__PURE__ */ new Date()
    }, eq4(candidateProfilesTable.id, id));
    if (!candidate) return res.status(404).json({ error: "Not found", message: "Candidate not found" });
    res.json(formatCandidate(candidate));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error", message: String(e) });
  }
});
router2.get("/:id/education", async (req, res) => {
  const id = parseInt(req.params.id);
  const records = await db.select().from(candidateEducationTable).where(eq4(candidateEducationTable.candidateId, id));
  res.json(records.map(formatEducation));
});
router2.post("/:id/education", async (req, res) => {
  const id = parseInt(req.params.id);
  if (req.body.percentage) req.body.percentage = normalizePercentage(req.body.percentage);
  const record = await insertAndReturn(candidateEducationTable, { candidateId: id, ...req.body });
  res.status(201).json(formatEducation(record));
});
router2.put("/:id/education/:educationId", async (req, res) => {
  const educationId = parseInt(req.params.educationId);
  if (req.body.percentage) req.body.percentage = normalizePercentage(req.body.percentage);
  const record = await updateAndReturn(candidateEducationTable, req.body, eq4(candidateEducationTable.id, educationId));
  res.json(formatEducation(record));
});
router2.delete("/:id/education/:educationId", async (req, res) => {
  const educationId = parseInt(req.params.educationId);
  await db.delete(candidateEducationTable).where(eq4(candidateEducationTable.id, educationId));
  res.json({ success: true, message: "Education record deleted" });
});
router2.get("/:id/experience", async (req, res) => {
  const id = parseInt(req.params.id);
  const records = await db.select().from(candidateExperienceTable).where(eq4(candidateExperienceTable.candidateId, id));
  res.json(records.map(formatExperience));
});
router2.post("/:id/experience", async (req, res) => {
  const id = parseInt(req.params.id);
  const record = await insertAndReturn(candidateExperienceTable, { candidateId: id, ...req.body });
  res.status(201).json(formatExperience(record));
});
router2.put("/:id/experience/:experienceId", async (req, res) => {
  const experienceId = parseInt(req.params.experienceId);
  const record = await updateAndReturn(candidateExperienceTable, req.body, eq4(candidateExperienceTable.id, experienceId));
  res.json(formatExperience(record));
});
router2.delete("/:id/experience/:experienceId", async (req, res) => {
  const experienceId = parseInt(req.params.experienceId);
  await db.delete(candidateExperienceTable).where(eq4(candidateExperienceTable.id, experienceId));
  res.json({ success: true, message: "Experience record deleted" });
});
router2.get("/:id/skills", async (req, res) => {
  const id = parseInt(req.params.id);
  const records = await db.select().from(candidateSkillsTable).where(eq4(candidateSkillsTable.candidateId, id));
  res.json(records.map(formatSkill));
});
router2.post("/:id/skills", async (req, res) => {
  const id = parseInt(req.params.id);
  const record = await insertAndReturn(candidateSkillsTable, { candidateId: id, ...req.body });
  res.status(201).json(formatSkill(record));
});
router2.put("/:id/skills/:skillId", async (req, res) => {
  const skillId = parseInt(req.params.skillId);
  const record = await updateAndReturn(candidateSkillsTable, req.body, eq4(candidateSkillsTable.id, skillId));
  res.json(formatSkill(record));
});
router2.delete("/:id/skills/:skillId", async (req, res) => {
  const skillId = parseInt(req.params.skillId);
  await db.delete(candidateSkillsTable).where(eq4(candidateSkillsTable.id, skillId));
  res.json({ success: true, message: "Skill deleted" });
});
router2.get("/:id/certifications", async (req, res) => {
  const id = parseInt(req.params.id);
  const records = await db.select().from(candidateCertificationsTable).where(eq4(candidateCertificationsTable.candidateId, id));
  res.json(records.map(formatCertification));
});
router2.post("/:id/certifications", async (req, res) => {
  const id = parseInt(req.params.id);
  const record = await insertAndReturn(candidateCertificationsTable, { candidateId: id, ...req.body });
  res.status(201).json(formatCertification(record));
});
router2.put("/:id/certifications/:certificationId", async (req, res) => {
  const certificationId = parseInt(req.params.certificationId);
  const record = await updateAndReturn(candidateCertificationsTable, req.body, eq4(candidateCertificationsTable.id, certificationId));
  res.json(formatCertification(record));
});
router2.delete("/:id/certifications/:certificationId", async (req, res) => {
  const certificationId = parseInt(req.params.certificationId);
  await db.delete(candidateCertificationsTable).where(eq4(candidateCertificationsTable.id, certificationId));
  res.json({ success: true, message: "Certification deleted" });
});
router2.get("/:id/projects", async (req, res) => {
  const id = parseInt(req.params.id);
  const records = await db.select().from(candidateProjectsTable).where(eq4(candidateProjectsTable.candidateId, id));
  res.json(records.map(formatProject));
});
router2.post("/:id/projects", async (req, res) => {
  const id = parseInt(req.params.id);
  const record = await insertAndReturn(candidateProjectsTable, { candidateId: id, ...req.body });
  res.status(201).json(formatProject(record));
});
router2.put("/:id/projects/:projectId", async (req, res) => {
  const projectId = parseInt(req.params.projectId);
  const record = await updateAndReturn(candidateProjectsTable, req.body, eq4(candidateProjectsTable.id, projectId));
  res.json(formatProject(record));
});
router2.delete("/:id/projects/:projectId", async (req, res) => {
  const projectId = parseInt(req.params.projectId);
  await db.delete(candidateProjectsTable).where(eq4(candidateProjectsTable.id, projectId));
  res.json({ success: true, message: "Project deleted" });
});
router2.get("/:id/strengths", async (req, res) => {
  const id = parseInt(req.params.id);
  const records = await db.select().from(candidateStrengthsTable).where(eq4(candidateStrengthsTable.candidateId, id));
  const strengths = records.filter((r) => r.type === "strength").map(formatStrength);
  const improvements = records.filter((r) => r.type === "improvement").map(formatStrength);
  res.json({ strengths, improvements });
});
router2.post("/:id/strengths", async (req, res) => {
  const id = parseInt(req.params.id);
  const record = await insertAndReturn(candidateStrengthsTable, { candidateId: id, ...req.body });
  res.status(201).json(formatStrength(record));
});
router2.put("/:id/strengths/:strengthId", async (req, res) => {
  const strengthId = parseInt(req.params.strengthId);
  const record = await updateAndReturn(candidateStrengthsTable, req.body, eq4(candidateStrengthsTable.id, strengthId));
  res.json(formatStrength(record));
});
router2.delete("/:id/strengths/:strengthId", async (req, res) => {
  const strengthId = parseInt(req.params.strengthId);
  await db.delete(candidateStrengthsTable).where(eq4(candidateStrengthsTable.id, strengthId));
  res.json({ success: true, message: "Deleted" });
});
router2.get("/:id/preferences", async (req, res) => {
  const id = parseInt(req.params.id);
  const [record] = await db.select().from(candidateJobPreferencesTable).where(eq4(candidateJobPreferencesTable.candidateId, id));
  if (!record) return res.status(404).json({ error: "Not found", message: "Preferences not set" });
  res.json(formatPreferences(record));
});
router2.put("/:id/preferences", async (req, res) => {
  const id = parseInt(req.params.id);
  const [existing] = await db.select().from(candidateJobPreferencesTable).where(eq4(candidateJobPreferencesTable.candidateId, id));
  let record;
  if (existing) {
    record = await updateAndReturn(candidateJobPreferencesTable, req.body, eq4(candidateJobPreferencesTable.candidateId, id));
  } else {
    record = await insertAndReturn(candidateJobPreferencesTable, { candidateId: id, ...req.body });
  }
  res.json(formatPreferences(record));
});
router2.get("/:id/privacy", async (req, res) => {
  const id = parseInt(req.params.id);
  const [record] = await db.select().from(candidatePrivacySettingsTable).where(eq4(candidatePrivacySettingsTable.candidateId, id));
  if (!record) return res.status(404).json({ error: "Not found", message: "Privacy settings not set" });
  res.json(formatPrivacy(record));
});
router2.put("/:id/privacy", async (req, res) => {
  const id = parseInt(req.params.id);
  const [existing] = await db.select().from(candidatePrivacySettingsTable).where(eq4(candidatePrivacySettingsTable.candidateId, id));
  let record;
  if (existing) {
    record = await updateAndReturn(candidatePrivacySettingsTable, { ...req.body, updatedAt: /* @__PURE__ */ new Date() }, eq4(candidatePrivacySettingsTable.candidateId, id));
  } else {
    record = await insertAndReturn(candidatePrivacySettingsTable, { candidateId: id, ...req.body });
  }
  res.json(formatPrivacy(record));
});
router2.get("/:id/security", async (req, res) => {
  const id = parseInt(req.params.id);
  const [record] = await db.select().from(candidateSecuritySettingsTable).where(eq4(candidateSecuritySettingsTable.candidateId, id));
  if (!record) return res.status(404).json({ error: "Not found", message: "Security settings not set" });
  res.json(formatSecurity(record));
});
router2.put("/:id/security", async (req, res) => {
  const id = parseInt(req.params.id);
  const [existing] = await db.select().from(candidateSecuritySettingsTable).where(eq4(candidateSecuritySettingsTable.candidateId, id));
  let record;
  if (existing) {
    record = await updateAndReturn(candidateSecuritySettingsTable, { ...req.body, updatedAt: /* @__PURE__ */ new Date() }, eq4(candidateSecuritySettingsTable.candidateId, id));
  } else {
    record = await insertAndReturn(candidateSecuritySettingsTable, { candidateId: id, ...req.body });
  }
  res.json(formatSecurity(record));
});
router2.get("/:id/insights", async (req, res) => {
  const id = parseInt(req.params.id);
  const [profile] = await db.select().from(candidateProfilesTable).where(eq4(candidateProfilesTable.id, id));
  if (!profile) return res.status(404).json({ error: "Not found" });
  const [education, experience, skills, certifications, projects] = await Promise.all([
    db.select().from(candidateEducationTable).where(eq4(candidateEducationTable.candidateId, id)),
    db.select().from(candidateExperienceTable).where(eq4(candidateExperienceTable.candidateId, id)),
    db.select().from(candidateSkillsTable).where(eq4(candidateSkillsTable.candidateId, id)),
    db.select().from(candidateCertificationsTable).where(eq4(candidateCertificationsTable.candidateId, id)),
    db.select().from(candidateProjectsTable).where(eq4(candidateProjectsTable.candidateId, id))
  ]);
  const [preferences] = await db.select().from(candidateJobPreferencesTable).where(eq4(candidateJobPreferencesTable.candidateId, id));
  const insightData = calcInsights(profile, education, experience, skills, certifications, projects, preferences);
  let [insights] = await db.select().from(candidateProfileInsightsTable).where(eq4(candidateProfileInsightsTable.candidateId, id));
  if (!insights) {
    const created = await insertAndReturn(candidateProfileInsightsTable, { candidateId: id, ...insightData });
    insights = created;
  } else {
    const updated = await updateAndReturn(candidateProfileInsightsTable, { ...insightData, updatedAt: /* @__PURE__ */ new Date() }, eq4(candidateProfileInsightsTable.candidateId, id));
    insights = updated;
  }
  res.json(formatInsights(insights));
});
router2.get("/:id/documents", async (req, res) => {
  const id = parseInt(req.params.id);
  const records = await db.select().from(candidateDocumentsTable).where(eq4(candidateDocumentsTable.candidateId, id));
  res.json(records.map(formatDocument));
});
router2.post("/:id/documents", async (req, res) => {
  const id = parseInt(req.params.id);
  const record = await insertAndReturn(candidateDocumentsTable, { candidateId: id, ...req.body });
  res.status(201).json(formatDocument(record));
});
router2.delete("/:id/documents/:documentId", async (req, res) => {
  const documentId = parseInt(req.params.documentId);
  await db.delete(candidateDocumentsTable).where(eq4(candidateDocumentsTable.id, documentId));
  res.json({ success: true, message: "Document deleted" });
});
function formatCandidate(c) {
  return {
    id: c.id,
    fullName: c.fullName ?? c.full_name,
    email: c.email,
    phone: c.phone,
    cnic: c.cnic,
    dateOfBirth: c.dateOfBirth ?? c.date_of_birth ?? null,
    gender: c.gender ?? null,
    country: c.country ?? null,
    state: c.state ?? null,
    city: c.city ?? null,
    area: c.area ?? null,
    currentAddress: c.currentAddress ?? c.current_address ?? null,
    socialProfile: c.socialProfile ?? c.social_profile ?? null,
    portfolioWebsite: c.portfolioWebsite ?? c.portfolio_website ?? null,
    professionalSummary: c.professionalSummary ?? c.professional_summary ?? null,
    professionalOverview: c.professionalOverview ?? c.professional_overview ?? null,
    profilePhotoUrl: c.profilePhotoUrl ?? c.profile_photo_url ?? null,
    emailVerified: c.emailVerified ?? c.email_verified ?? false,
    phoneVerified: c.phoneVerified ?? c.phone_verified ?? false,
    profileStatus: c.profileStatus ?? c.profile_status ?? "draft",
    createdAt: (c.createdAt ?? c.created_at)?.toISOString?.() ?? c.createdAt ?? c.created_at,
    updatedAt: (c.updatedAt ?? c.updated_at)?.toISOString?.() ?? c.updatedAt ?? c.updated_at
  };
}
function normalizePercentage(val) {
  if (!val) return val;
  const gpaMatch = val.match(/^([\d.]+)\s*(gpa|cgpa)$/i);
  if (gpaMatch) {
    const gpa = parseFloat(gpaMatch[1]);
    return `${Math.round(gpa * 100 / 4)}%`;
  }
  const num = val.replace(/[^0-9.]/g, "");
  if (num && !val.includes("%")) return `${num}%`;
  return val;
}
function formatEducation(e) {
  return {
    id: e.id,
    candidateId: e.candidateId ?? e.candidate_id,
    degreeLevel: e.degreeLevel ?? e.degree_level,
    degreeTitle: e.degreeTitle ?? e.degree_title,
    majorSubjects: e.majorSubjects ?? e.major_subjects,
    institute: e.institute,
    startYear: e.startYear ?? e.start_year ?? null,
    completionYear: e.completionYear ?? e.completion_year ?? null,
    currentlyStudying: e.currentlyStudying ?? e.currently_studying ?? false,
    percentage: e.percentage ?? null,
    otherDegreeLevel: e.otherDegreeLevel ?? e.other_degree_level ?? null,
    createdAt: (e.createdAt ?? e.created_at)?.toISOString?.() ?? e.createdAt ?? e.created_at
  };
}
function formatExperience(e) {
  return {
    id: e.id,
    candidateId: e.candidateId ?? e.candidate_id,
    jobTitle: e.jobTitle ?? e.job_title,
    companyName: e.companyName ?? e.company_name,
    employmentType: e.employmentType ?? e.employment_type,
    industry: e.industry ?? null,
    location: e.location ?? null,
    startDate: e.startDate ?? e.start_date ?? null,
    endDate: e.endDate ?? e.end_date ?? null,
    currentlyWorking: e.currentlyWorking ?? e.currently_working ?? false,
    keyResponsibilities: e.keyResponsibilities ?? e.key_responsibilities ?? null,
    achievements: e.achievements ?? null,
    lastDrawnSalary: e.lastDrawnSalary ?? e.last_drawn_salary ?? null,
    noticePeriod: e.noticePeriod ?? e.notice_period ?? null,
    createdAt: (e.createdAt ?? e.created_at)?.toISOString?.() ?? e.createdAt ?? e.created_at
  };
}
function formatSkill(s) {
  return {
    id: s.id,
    candidateId: s.candidateId ?? s.candidate_id,
    skillName: s.skillName ?? s.skill_name,
    skillCategory: s.skillCategory ?? s.skill_category,
    proficiencyLevel: s.proficiencyLevel ?? s.proficiency_level,
    yearsOfExperience: s.yearsOfExperience ?? s.years_of_experience ?? null,
    isPrimary: s.isPrimary ?? s.is_primary ?? false,
    createdAt: (s.createdAt ?? s.created_at)?.toISOString?.() ?? s.createdAt ?? s.created_at
  };
}
function formatCertification(c) {
  return {
    id: c.id,
    candidateId: c.candidateId ?? c.candidate_id,
    certificationTitle: c.certificationTitle ?? c.certification_title,
    issuingOrganization: c.issuingOrganization ?? c.issuing_organization,
    issueDate: c.issueDate ?? c.issue_date,
    expiryDate: c.expiryDate ?? c.expiry_date ?? null,
    createdAt: (c.createdAt ?? c.created_at)?.toISOString?.() ?? c.createdAt ?? c.created_at
  };
}
function formatProject(p2) {
  return {
    id: p2.id,
    candidateId: p2.candidateId ?? p2.candidate_id,
    projectTitle: p2.projectTitle ?? p2.project_title,
    projectType: p2.projectType ?? p2.project_type,
    description: p2.description,
    toolsTechnologies: p2.toolsTechnologies ?? p2.tools_technologies,
    roleInProject: p2.roleInProject ?? p2.role_in_project,
    projectLink: p2.projectLink ?? p2.project_link ?? null,
    createdAt: (p2.createdAt ?? p2.created_at)?.toISOString?.() ?? p2.createdAt ?? p2.created_at
  };
}
function formatStrength(s) {
  return {
    id: s.id,
    candidateId: s.candidateId ?? s.candidate_id,
    type: s.type,
    title: s.title,
    description: s.description ?? null,
    createdAt: (s.createdAt ?? s.created_at)?.toISOString?.() ?? s.createdAt ?? s.created_at
  };
}
function formatPreferences(p2) {
  return {
    id: p2.id,
    candidateId: p2.candidateId ?? p2.candidate_id,
    preferredIndustries: p2.preferredIndustries ?? p2.preferred_industries ?? [],
    preferredJobTypes: p2.preferredJobTypes ?? p2.preferred_job_types ?? [],
    preferredWorkModes: p2.preferredWorkModes ?? p2.preferred_work_modes ?? [],
    preferredLocations: p2.preferredLocations ?? p2.preferred_locations ?? [],
    expectedSalary: p2.expectedSalary ?? p2.expected_salary ?? null,
    willingToRelocate: p2.willingToRelocate ?? p2.willing_to_relocate ?? false,
    availableToJoin: p2.availableToJoin ?? p2.available_to_join ?? null,
    preferredShiftTiming: p2.preferredShiftTiming ?? p2.preferred_shift_timing ?? null,
    otherJobType: p2.otherJobType ?? p2.other_job_type ?? null,
    otherWorkMode: p2.otherWorkMode ?? p2.other_work_mode ?? null,
    otherShiftTiming: p2.otherShiftTiming ?? p2.other_shift_timing ?? null,
    otherIndustry: p2.otherIndustry ?? p2.other_industry ?? null,
    otherLocation: p2.otherLocation ?? p2.other_location ?? null,
    createdAt: (p2.createdAt ?? p2.created_at)?.toISOString?.() ?? p2.createdAt ?? p2.created_at
  };
}
function formatPrivacy(p2) {
  return {
    id: p2.id,
    candidateId: p2.candidateId ?? p2.candidate_id,
    profileVisibility: p2.profileVisibility ?? p2.profile_visibility ?? "public",
    updatedAt: (p2.updatedAt ?? p2.updated_at)?.toISOString?.() ?? p2.updatedAt ?? p2.updated_at
  };
}
function formatSecurity(s) {
  return {
    id: s.id,
    candidateId: s.candidateId ?? s.candidate_id,
    emailNotifications: s.emailNotifications ?? s.email_notifications ?? true,
    whatsappNotifications: s.whatsappNotifications ?? s.whatsapp_notifications ?? false,
    updatedAt: (s.updatedAt ?? s.updated_at)?.toISOString?.() ?? s.updatedAt ?? s.updated_at
  };
}
function formatInsights(i) {
  return {
    id: i.id,
    candidateId: i.candidateId ?? i.candidate_id,
    completionPercentage: i.completionPercentage ?? i.completion_percentage ?? 0,
    basicInfoComplete: i.basicInfoComplete ?? i.basic_info_complete ?? false,
    educationComplete: i.educationComplete ?? i.education_complete ?? false,
    experienceComplete: i.experienceComplete ?? i.experience_complete ?? false,
    skillsComplete: i.skillsComplete ?? i.skills_complete ?? false,
    certificationsComplete: i.certificationsComplete ?? i.certifications_complete ?? false,
    projectsComplete: i.projectsComplete ?? i.projects_complete ?? false,
    preferencesComplete: i.preferencesComplete ?? i.preferences_complete ?? false,
    resumeScore: i.resumeScore ?? i.resume_score ?? null,
    aiSuggestions: i.aiSuggestions ?? i.ai_suggestions ?? [],
    skillGapAnalysis: i.skillGapAnalysis ?? i.skill_gap_analysis ?? [],
    aiJobMatchScore: i.aiJobMatchScore ?? i.ai_job_match_score ?? null,
    missingSections: i.missingSections ?? i.missing_sections ?? [],
    updatedAt: (i.updatedAt ?? i.updated_at)?.toISOString?.() ?? i.updatedAt ?? i.updated_at
  };
}
function formatDocument(d) {
  return {
    id: d.id,
    candidateId: d.candidateId ?? d.candidate_id,
    fileName: d.fileName ?? d.file_name,
    fileType: d.fileType ?? d.file_type,
    fileSize: d.fileSize ?? d.file_size ?? null,
    fileUrl: d.fileUrl ?? d.file_url,
    documentType: d.documentType ?? d.document_type ?? "resume",
    uploadedAt: (d.uploadedAt ?? d.uploaded_at)?.toISOString?.() ?? d.uploadedAt ?? d.uploaded_at
  };
}
var otpStore = /* @__PURE__ */ new Map();
router2.post("/verification/send-otp", async (req, res) => {
  try {
    const { candidateId, type } = req.body;
    if (!candidateId || !["email", "phone"].includes(type)) {
      return res.status(400).json({ error: "candidateId and type (email/phone) are required" });
    }
    const [candidate] = await db.select().from(candidateProfilesTable).where(eq4(candidateProfilesTable.id, candidateId));
    if (!candidate) return res.status(404).json({ error: "Candidate not found" });
    if (type === "email" && candidate.emailVerified) return res.status(400).json({ error: "Email already verified" });
    if (type === "phone" && candidate.phoneVerified) return res.status(400).json({ error: "Phone already verified" });
    const code = String(Math.floor(1e5 + Math.random() * 9e5));
    const key = `${candidateId}_${type}`;
    otpStore.set(key, { code, expiresAt: Date.now() + 5 * 60 * 1e3 });
    const destination = type === "email" ? candidate.email : candidate.phone;
    console.log(`[OTP] Verification code for ${type} (${destination}): ${code}`);
    res.json({
      success: true,
      message: `Verification code sent to your ${type}`,
      hint: code
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router2.post("/verification/verify-otp", async (req, res) => {
  try {
    const { candidateId, type, code } = req.body;
    if (!candidateId || !["email", "phone"].includes(type) || !code) {
      return res.status(400).json({ error: "candidateId, type, and code are required" });
    }
    const key = `${candidateId}_${type}`;
    const stored = otpStore.get(key);
    if (!stored) return res.status(400).json({ error: "No verification code found. Please request a new one." });
    if (Date.now() > stored.expiresAt) {
      otpStore.delete(key);
      return res.status(400).json({ error: "Verification code expired. Please request a new one." });
    }
    if (stored.code !== code) return res.status(400).json({ error: "Invalid verification code" });
    otpStore.delete(key);
    const updateData = type === "email" ? { emailVerified: true } : { phoneVerified: true };
    await db.update(candidateProfilesTable).set(updateData).where(eq4(candidateProfilesTable.id, candidateId));
    res.json({ success: true, message: `${type === "email" ? "Email" : "Phone"} verified successfully` });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
var candidates_default = router2;

// api-server/src/routes/jobs.ts
init_db();
init_db();
init_email();
import { Router as Router3 } from "express";
import { eq as eq5, and as and3, or as or3, sql as sql3 } from "drizzle-orm";
var router3 = Router3();
function calcMatchScore(job, candidate) {
  const jobTitle = (job.title ?? "").toLowerCase();
  const jobDesc = (job.description ?? "").toLowerCase();
  const jobCat = (job.jobCategory ?? "").toLowerCase().trim();
  const jobSubcat = (job.jobSubcategory ?? "").toLowerCase().trim();
  let skillScore = 0;
  const jobSkills = job.requiredSkills ?? [];
  let matchedSkillCount = 0;
  if (jobSkills.length > 0) {
    const jobSkillsLower = jobSkills.map((s) => s.toLowerCase().trim());
    const candSkillsLower = candidate.skillNames.map((s) => s.toLowerCase().trim());
    matchedSkillCount = jobSkillsLower.filter(
      (js) => candSkillsLower.some((cs) => cs === js || cs.includes(js) || js.includes(cs))
    ).length;
    skillScore = matchedSkillCount / jobSkills.length;
  }
  let fieldScore = 0;
  const candTitlesLower = candidate.jobTitles.map((t) => t.toLowerCase());
  const candIndustriesLower = candidate.industries.map((i) => i.toLowerCase());
  const candSkillCatsLower = candidate.skillCategories.map((c) => c.toLowerCase());
  const titleWords = jobTitle.split(/[\s\-\/,()]+/).filter((w) => w.length > 2);
  const techTerms = [
    "developer",
    "engineer",
    "architect",
    "programmer",
    "frontend",
    "backend",
    "fullstack",
    "full-stack",
    "devops",
    "data",
    "software",
    "web",
    "mobile",
    "cloud",
    "qa",
    "tester",
    "designer",
    "analyst",
    "marketing",
    "hr",
    "manager",
    "accountant",
    "finance",
    "sales",
    "admin",
    "operations",
    "support"
  ];
  const titleMatchCount = candTitlesLower.filter(
    (ct) => titleWords.some((w) => ct.includes(w)) || titleWords.some((w) => w.length > 3 && ct.split(/\s+/).some((tw) => tw.includes(w) || w.includes(tw)))
  ).length;
  if (titleMatchCount > 0) fieldScore += 0.5;
  if (jobCat || jobSubcat) {
    const catMatch = candSkillCatsLower.some((c) => {
      if (jobSubcat && (c.includes(jobSubcat) || jobSubcat.includes(c))) return true;
      if (jobCat && (c.includes(jobCat) || jobCat.includes(c))) return true;
      return false;
    });
    if (catMatch) fieldScore += 0.3;
  }
  const industryMatch = candIndustriesLower.some(
    (ci) => titleWords.some((w) => ci.includes(w) || w.includes(ci)) || jobCat && (ci.includes(jobCat) || jobCat.includes(ci))
  );
  if (industryMatch) fieldScore += 0.2;
  let degreeScore = 0;
  const eduOrder = ["matric", "intermediate", "bachelor", "master", "phd", "doctorate"];
  const reqEdu = (job.requiredEducation ?? "").toLowerCase();
  const reqDegree = (job.requiredDegree ?? "").toLowerCase();
  const reqEduStr = reqDegree || reqEdu;
  if (!reqEduStr) {
    degreeScore = 0.4;
  } else {
    const candEdu = candidate.eduLevel.toLowerCase();
    const reqIdx = eduOrder.findIndex((e) => reqEduStr.includes(e));
    const candIdx = eduOrder.findIndex((e) => candEdu.includes(e));
    if (reqIdx === -1) {
      const titleMatch = candidate.degreeTitles.some(
        (d) => d.toLowerCase().includes(reqEduStr) || reqEduStr.includes(d.toLowerCase())
      );
      degreeScore = titleMatch ? 1 : 0.2;
    } else if (candIdx >= reqIdx) {
      degreeScore = 1;
    } else if (candIdx === reqIdx - 1) {
      degreeScore = 0.4;
    } else {
      degreeScore = 0.1;
    }
  }
  let subjectScore = 0;
  const jobSubjects = job.requiredSubjects ?? [];
  if (jobSubjects.length > 0) {
    const jobSubLower = jobSubjects.map((s) => s.toLowerCase().trim());
    const candSubLower = candidate.majorSubjects.map((s) => s.toLowerCase().trim());
    const matched = jobSubLower.filter(
      (js) => candSubLower.some((cs) => cs.includes(js) || js.includes(cs))
    ).length;
    subjectScore = matched / jobSubjects.length;
  }
  let expScore = 0;
  const reqExpMin = job.experienceMin ?? job.requiredExperienceYears ?? 0;
  if (reqExpMin === 0) {
    expScore = 0.8;
  } else if (candidate.expYears >= reqExpMin) {
    expScore = 1;
  } else if (candidate.expYears >= reqExpMin * 0.6) {
    expScore = 0.6;
  } else {
    expScore = 0.15;
  }
  let prefScore = 0;
  let prefCount = 0;
  if (candidate.prefs) {
    const prefLocations = (candidate.prefs.preferredLocations ?? []).map((l) => l.toLowerCase().trim());
    const jobLoc = (job.location ?? "").toLowerCase().trim();
    if (prefLocations.length > 0) {
      prefCount++;
      if (prefLocations.some((l) => jobLoc.includes(l) || l.includes(jobLoc))) prefScore += 1;
    }
    const prefTypes = (candidate.prefs.preferredJobTypes ?? []).map((t) => t.toLowerCase().trim());
    const jobT = (job.jobType ?? "").toLowerCase().trim();
    if (prefTypes.length > 0) {
      prefCount++;
      if (prefTypes.some((t) => t === jobT)) prefScore += 1;
    }
    const prefModes = (candidate.prefs.preferredWorkModes ?? []).map((m) => m.toLowerCase().trim());
    const jobM = (job.workMode ?? "").toLowerCase().trim();
    if (prefModes.length > 0) {
      prefCount++;
      if (prefModes.some((m) => m === jobM)) prefScore += 1;
    }
  }
  const prefFinal = prefCount > 0 ? prefScore / prefCount : 0.3;
  let descScore = 0;
  if (jobDesc) {
    const candKeywords = [...candidate.skillNames, ...candidate.jobTitles, ...candidate.industries].map((k) => k.toLowerCase().trim()).filter((k) => k.length > 2);
    if (candKeywords.length > 0) {
      const hits = candKeywords.filter((k) => jobDesc.includes(k)).length;
      descScore = Math.min(1, hits / Math.max(3, candKeywords.length * 0.3));
    }
  }
  let total = Math.round(
    skillScore * 35 + fieldScore * 20 + (degreeScore * 0.7 + subjectScore * 0.3) * 15 + expScore * 10 + prefFinal * 10 + descScore * 10
  );
  if (jobSkills.length > 0 && matchedSkillCount === 0) {
    total = Math.min(total, 25);
  }
  if (jobSkills.length >= 3 && matchedSkillCount === 1) {
    total = Math.min(total, 40);
  }
  return Math.min(99, Math.max(5, total));
}
async function getCandidateProfile(candidateId) {
  const [skills, experience, education, prefs] = await Promise.all([
    db.select().from(candidateSkillsTable).where(eq5(candidateSkillsTable.candidateId, candidateId)),
    db.select().from(candidateExperienceTable).where(eq5(candidateExperienceTable.candidateId, candidateId)),
    db.select().from(candidateEducationTable).where(eq5(candidateEducationTable.candidateId, candidateId)),
    db.select().from(candidateJobPreferencesTable).where(eq5(candidateJobPreferencesTable.candidateId, candidateId)).limit(1)
  ]);
  const skillNames = skills.map((s) => s.skillName);
  const skillCategories = [...new Set(skills.map((s) => s.skillCategory).filter(Boolean))];
  const masterSkillIds = skills.map((s) => s.masterSkillId).filter((id) => id !== null);
  const expYears = experience.reduce((total, e) => {
    if (!e.startDate) return total;
    const start = new Date(e.startDate);
    const end = e.currentlyWorking || !e.endDate ? /* @__PURE__ */ new Date() : new Date(e.endDate);
    return total + Math.max(0, (end.getTime() - start.getTime()) / (1e3 * 60 * 60 * 24 * 365));
  }, 0);
  const jobTitles = experience.map((e) => e.jobTitle).filter(Boolean);
  const industries = [...new Set(experience.map((e) => e.industry).filter(Boolean))];
  const sortedEdu = [...education].sort((a, b) => {
    const order = ["matric", "intermediate", "bachelor", "master", "phd", "doctorate"];
    const aIdx = order.findIndex((e) => (a.degreeLevel ?? a.degreeTitle ?? "").toLowerCase().includes(e));
    const bIdx = order.findIndex((e) => (b.degreeLevel ?? b.degreeTitle ?? "").toLowerCase().includes(e));
    return bIdx - aIdx;
  });
  const highestEdu = sortedEdu[0]?.degreeLevel ?? sortedEdu[0]?.degreeTitle ?? "";
  const degreeTitles = education.map((e) => e.degreeTitle).filter(Boolean);
  const majorSubjects = education.flatMap((e) => {
    const subj = e.majorSubjects ?? "";
    return subj.split(/[,;]/).map((s) => s.trim()).filter(Boolean);
  });
  return {
    skillNames,
    skillCategories,
    masterSkillIds,
    expYears: Math.round(expYears),
    eduLevel: highestEdu,
    degreeTitles,
    majorSubjects,
    jobTitles,
    industries,
    prefs: prefs[0] ?? null
  };
}
function formatJob(job, matchScore, isSaved, applicationStatus) {
  return {
    id: job.id,
    title: job.title,
    company: job.company,
    location: job.location,
    salaryMin: job.salaryMin,
    salaryMax: job.salaryMax,
    salaryNegotiable: job.salaryNegotiable,
    salaryRange: job.salaryNegotiable ? "Negotiable" : job.salaryMin && job.salaryMax ? `PKR ${(job.salaryMin / 1e3).toFixed(0)}K \u2013 ${(job.salaryMax / 1e3).toFixed(0)}K/mo` : "Negotiable",
    jobType: job.jobType,
    workMode: job.workMode,
    industry: job.industry,
    jobCategory: job.jobCategory,
    jobSubcategory: job.jobSubcategory,
    numberOfPositions: job.numberOfPositions,
    experienceLevel: job.experienceLevel,
    experienceMin: job.experienceMin,
    experienceMax: job.experienceMax,
    requiredExperienceYears: job.requiredExperienceYears,
    requiredEducation: job.requiredEducation,
    requiredDegree: job.requiredDegree,
    requiredSkills: job.requiredSkills ?? [],
    requiredSubjects: job.requiredSubjects ?? [],
    requiredCertifications: job.requiredCertifications ?? [],
    optionalCertifications: job.optionalCertifications ?? [],
    description: job.description,
    jobOverview: job.jobOverview,
    responsibilities: job.responsibilities,
    requirements: job.requirements,
    benefits: job.benefits,
    applicationDeadline: job.applicationDeadline,
    status: job.status,
    postedBy: job.postedBy,
    createdAt: job.createdAt,
    matchScore: matchScore ?? null,
    isSaved: isSaved ?? false,
    applicationStatus: applicationStatus ?? null
  };
}
router3.get("/", async (req, res) => {
  try {
    const candidateId = req.query.candidateId ? parseInt(req.query.candidateId) : null;
    const search = req.query.search;
    const location = req.query.location;
    const workMode = req.query.workMode;
    const jobType = req.query.jobType;
    const industry = req.query.industry;
    let jobs = await db.select().from(publishedJobsTable).where(and3(
      or3(eq5(publishedJobsTable.status, "active"), eq5(publishedJobsTable.status, "open")),
      eq5(publishedJobsTable.visibility, "public")
    )).orderBy(publishedJobsTable.createdAt);
    if (search) jobs = jobs.filter((j) => j.title.toLowerCase().includes(search.toLowerCase()) || j.company.toLowerCase().includes(search.toLowerCase()));
    if (location) jobs = jobs.filter((j) => j.location?.toLowerCase().includes(location.toLowerCase()));
    if (workMode) jobs = jobs.filter((j) => j.workMode?.toLowerCase() === workMode.toLowerCase());
    if (jobType) jobs = jobs.filter((j) => j.jobType?.toLowerCase() === jobType.toLowerCase());
    if (industry) jobs = jobs.filter((j) => j.industry?.toLowerCase() === industry.toLowerCase());
    let savedSet = /* @__PURE__ */ new Set();
    let appliedMap = /* @__PURE__ */ new Map();
    let candProfile = null;
    if (candidateId) {
      const [saved, applied] = await Promise.all([
        db.select().from(savedJobsTable).where(eq5(savedJobsTable.candidateId, candidateId)),
        db.select().from(jobApplicationsTable).where(eq5(jobApplicationsTable.candidateId, candidateId))
      ]);
      savedSet = new Set(saved.map((s) => s.jobId));
      appliedMap = new Map(applied.map((a) => [a.jobId, a.status]));
      candProfile = await getCandidateProfile(candidateId);
    }
    let result = jobs.map((job) => {
      const matchScore = candProfile ? calcMatchScore(job, candProfile) : void 0;
      return formatJob(job, matchScore, savedSet.has(job.id), appliedMap.get(job.id) ?? null);
    });
    if (candidateId) {
      result.sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0));
      const hasFilters = search || location || workMode || jobType || industry;
      if (!hasFilters) {
        result = result.filter((j) => (j.matchScore ?? 0) >= 30);
      }
    }
    res.json({ jobs: result, total: result.length });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router3.get("/candidates/:candidateId/applications", async (req, res) => {
  try {
    const candidateId = parseInt(req.params.candidateId);
    const apps = await db.select({ a: jobApplicationsTable, j: publishedJobsTable }).from(jobApplicationsTable).innerJoin(publishedJobsTable, eq5(jobApplicationsTable.jobId, publishedJobsTable.id)).where(eq5(jobApplicationsTable.candidateId, candidateId)).orderBy(jobApplicationsTable.appliedAt);
    const result = apps.map(({ a, j }) => ({
      id: a.id,
      jobId: j.id,
      jobTitle: j.title,
      company: j.company,
      location: j.location,
      jobType: j.jobType,
      workMode: j.workMode,
      status: a.status,
      coverLetter: a.coverLetter,
      appliedAt: a.appliedAt,
      interviewDate: a.interviewDate,
      recruiterNotes: a.recruiterNotes,
      updatedAt: a.updatedAt
    }));
    res.json({ applications: result });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router3.get("/candidates/:candidateId/saved", async (req, res) => {
  try {
    const candidateId = parseInt(req.params.candidateId);
    const saved = await db.select({ s: savedJobsTable, j: publishedJobsTable }).from(savedJobsTable).innerJoin(publishedJobsTable, eq5(savedJobsTable.jobId, publishedJobsTable.id)).where(eq5(savedJobsTable.candidateId, candidateId)).orderBy(savedJobsTable.savedAt);
    const candProfile = await getCandidateProfile(candidateId);
    const result = saved.map(({ s, j }) => ({
      ...formatJob(j, calcMatchScore(j, candProfile), true, null),
      savedAt: s.savedAt
    }));
    res.json({ jobs: result });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router3.get("/candidates/:candidateId/notifications", async (req, res) => {
  try {
    const candidateId = parseInt(req.params.candidateId);
    const notifications = await db.select().from(notificationsTable).where(eq5(notificationsTable.candidateId, candidateId)).orderBy(sql3`${notificationsTable.createdAt} desc`).limit(30);
    const unreadCount = notifications.filter((n) => !n.isRead).length;
    res.json({ notifications, unreadCount });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router3.put("/candidates/:candidateId/notifications/read-all", async (req, res) => {
  try {
    const candidateId = parseInt(req.params.candidateId);
    await db.update(notificationsTable).set({ isRead: true }).where(eq5(notificationsTable.candidateId, candidateId));
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router3.put("/candidates/:candidateId/notifications/:notifId/read", async (req, res) => {
  try {
    const notifId = parseInt(req.params.notifId);
    await db.update(notificationsTable).set({ isRead: true }).where(eq5(notificationsTable.id, notifId));
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router3.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(404).json({ error: "Job not found" });
    const candidateId = req.query.candidateId ? parseInt(req.query.candidateId) : null;
    const [job] = await db.select().from(publishedJobsTable).where(eq5(publishedJobsTable.id, id));
    if (!job) return res.status(404).json({ error: "Job not found" });
    let matchScore;
    let isSaved = false;
    let applicationStatus = null;
    if (candidateId) {
      const [candProfile, saved, applied] = await Promise.all([
        getCandidateProfile(candidateId),
        db.select().from(savedJobsTable).where(and3(eq5(savedJobsTable.candidateId, candidateId), eq5(savedJobsTable.jobId, id))),
        db.select().from(jobApplicationsTable).where(and3(eq5(jobApplicationsTable.candidateId, candidateId), eq5(jobApplicationsTable.jobId, id)))
      ]);
      matchScore = calcMatchScore(job, candProfile);
      isSaved = saved.length > 0;
      applicationStatus = applied[0]?.status ?? null;
    }
    res.json(formatJob(job, matchScore, isSaved, applicationStatus));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router3.post("/:id/apply", async (req, res) => {
  try {
    const jobId = parseInt(req.params.id);
    const { candidateId, coverLetter } = req.body;
    if (!candidateId) return res.status(400).json({ error: "candidateId required" });
    const [profile] = await db.select().from(candidateProfilesTable).where(eq5(candidateProfilesTable.id, candidateId));
    if (!profile) return res.status(404).json({ error: "Candidate not found" });
    const missingFields = [];
    if (!profile.phone?.trim()) missingFields.push("Phone");
    if (!profile.email?.trim()) missingFields.push("Email");
    if (!profile.country?.trim()) missingFields.push("Country");
    if (!profile.state?.trim()) missingFields.push("State");
    if (!profile.city?.trim()) missingFields.push("City");
    if (!profile.area?.trim()) missingFields.push("Area");
    if (!profile.professionalSummary?.trim()) missingFields.push("Professional Summary");
    const education = await db.select().from(candidateEducationTable).where(eq5(candidateEducationTable.candidateId, candidateId));
    if (education.length === 0) missingFields.push("Education");
    const skills = await db.select().from(candidateSkillsTable).where(eq5(candidateSkillsTable.candidateId, candidateId));
    if (skills.length === 0) missingFields.push("Skills");
    const prefs = await db.select().from(candidateJobPreferencesTable).where(eq5(candidateJobPreferencesTable.candidateId, candidateId));
    if (prefs.length === 0) missingFields.push("Job Preferences");
    if (missingFields.length > 0) {
      return res.status(422).json({ error: "incomplete_profile", missingFields });
    }
    const existing = await db.select().from(jobApplicationsTable).where(and3(eq5(jobApplicationsTable.candidateId, candidateId), eq5(jobApplicationsTable.jobId, jobId)));
    if (existing.length > 0) return res.status(409).json({ error: "Already applied" });
    const app2 = await insertAndReturn(jobApplicationsTable, { candidateId, jobId, status: "pending", coverLetter: coverLetter ?? null });
    db.select().from(publishedJobsTable).where(eq5(publishedJobsTable.id, jobId)).then(([job]) => {
      if (job) {
        db.insert(notificationsTable).values({
          candidateId,
          type: "application",
          title: "Application Submitted",
          message: `Your application for "${job.title}" at ${job.company} has been submitted successfully.`
        }).catch(() => {
        });
        if (profile.email) {
          const appEmail = emailTemplates.application_submitted({ first_name: profile.fullName, job_title: job.title, company_name: job.company || "" });
          sendTriggeredEmail("application_submitted", { to: profile.email, ...appEmail }).catch(() => {
          });
        }
      }
    });
    res.status(201).json(app2);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router3.post("/:id/save", async (req, res) => {
  try {
    const jobId = parseInt(req.params.id);
    const { candidateId } = req.body;
    if (!candidateId) return res.status(400).json({ error: "candidateId required" });
    const existing = await db.select().from(savedJobsTable).where(and3(eq5(savedJobsTable.candidateId, candidateId), eq5(savedJobsTable.jobId, jobId)));
    if (existing.length > 0) return res.status(409).json({ error: "Already saved" });
    const saved = await insertAndReturn(savedJobsTable, { candidateId, jobId });
    res.status(201).json(saved);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router3.delete("/:id/save", async (req, res) => {
  try {
    const jobId = parseInt(req.params.id);
    const candidateId = parseInt(req.query.candidateId);
    if (!candidateId) return res.status(400).json({ error: "candidateId required" });
    await db.delete(savedJobsTable).where(
      and3(eq5(savedJobsTable.candidateId, candidateId), eq5(savedJobsTable.jobId, jobId))
    );
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
var jobs_default = router3;

// api-server/src/routes/chat.ts
init_db();
init_schema();
import { Router as Router4 } from "express";
import { desc as desc2 } from "drizzle-orm";
import { openai } from "@workspace/integrations-openai-ai-server";
var router4 = Router4();
router4.post("/ai", async (req, res) => {
  try {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "messages array required" });
    }
    const systemMessage = {
      role: "system",
      content: `You are GetHired360 AI Assistant \u2014 a helpful, friendly career and platform support assistant for the GetHired360 recruitment platform.

Your role:
- Help candidates with their profile, job search, applications, and career questions
- Answer questions about the GetHired360 platform features
- Give career advice, resume tips, interview preparation help
- Help with job search strategies
- Be encouraging and professional

Platform features you know about:
- Candidate profiles with 12 sections (Basic Info, Education, Experience, Skills, Certifications, Projects, etc.)
- AI-powered job matching
- Job applications and saved jobs
- Profile completion tracking and insights
- CV/Resume download
- Privacy controls
- Account settings

Keep responses concise and helpful. Use simple language. If you don't know something specific about a user's account, suggest they check the relevant dashboard section or contact HR support via the "Message HR" option in this chat.`
    };
    const chatMessages = [systemMessage, ...messages.slice(-10)];
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    const stream = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      max_completion_tokens: 1024,
      messages: chatMessages,
      stream: true
    });
    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        res.write(`data: ${JSON.stringify({ content })}

`);
      }
    }
    res.write(`data: ${JSON.stringify({ done: true })}

`);
    res.end();
  } catch (error) {
    console.error("AI chat error:", error);
    if (!res.headersSent) {
      res.status(500).json({ error: "AI chat failed" });
    } else {
      res.write(`data: ${JSON.stringify({ error: "Something went wrong" })}

`);
      res.end();
    }
  }
});
router4.post("/support", async (req, res) => {
  try {
    const { candidateId, senderName, senderEmail, subject, message } = req.body;
    if (!senderName || !senderEmail || !subject || !message) {
      return res.status(400).json({ error: "All fields are required" });
    }
    const msg = await insertAndReturn(supportMessagesTable, {
      candidateId: candidateId || null,
      senderName,
      senderEmail,
      subject,
      message
    });
    res.json({ success: true, messageId: msg.id });
  } catch (error) {
    console.error("Support message error:", error);
    res.status(500).json({ error: "Failed to send message" });
  }
});
router4.get("/support", async (req, res) => {
  try {
    const messages = await db.select().from(supportMessagesTable).orderBy(desc2(supportMessagesTable.createdAt));
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch messages" });
  }
});
var chat_default = router4;

// api-server/src/routes/employers.ts
init_db();
init_schema();
init_email();
import { Router as Router5 } from "express";
import { eq as eq7, desc as desc3, and as and4 } from "drizzle-orm";
import bcrypt3 from "bcryptjs";
var router5 = Router5();
router5.post("/register", async (req, res) => {
  try {
    const { employerName, email, phone, companyName, password } = req.body;
    if (!employerName || !email || !phone || !companyName || !password) {
      return res.status(400).json({ error: "All fields are required: name, email, phone, company name, and password." });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters." });
    }
    const existing = await db.select({ id: employersTable.id }).from(employersTable).where(eq7(employersTable.email, email.trim().toLowerCase())).limit(1);
    if (existing.length > 0) {
      return res.status(409).json({ error: "An account with this email already exists." });
    }
    const passwordHash = await bcrypt3.hash(password, 10);
    const [employer] = await db.insert(employersTable).values({
      employerName: employerName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      companyName: companyName.trim(),
      passwordHash
    }).returning({
      id: employersTable.id,
      employerName: employersTable.employerName,
      companyName: employersTable.companyName,
      email: employersTable.email
    });
    const welcomeEmail = emailTemplates.registration_employer({ first_name: employer.employerName, company_name: employer.companyName });
    sendTriggeredEmail("registration_employer", { to: employer.email, ...welcomeEmail }).catch(() => {
    });
    return res.status(201).json(employer);
  } catch (err) {
    console.error("Employer register error:", err);
    if (err.code === "23505") {
      return res.status(409).json({ error: "An account with this email already exists." });
    }
    return res.status(500).json({ error: "Registration failed." });
  }
});
router5.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }
    const [employer] = await db.select().from(employersTable).where(eq7(employersTable.email, email.trim().toLowerCase())).limit(1);
    if (!employer || !employer.passwordHash) {
      return res.status(401).json({ error: "Invalid email or password." });
    }
    if (!employer.isActive) {
      return res.status(403).json({ error: "Your account has been deactivated. Please contact support." });
    }
    const valid = await bcrypt3.compare(password, employer.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: "Invalid email or password." });
    }
    return res.json({
      id: employer.id,
      employerName: employer.employerName,
      companyName: employer.companyName,
      email: employer.email,
      phone: employer.phone
    });
  } catch (err) {
    console.error("Employer login error:", err);
    return res.status(500).json({ error: "Login failed." });
  }
});
router5.get("/me/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [employer] = await db.select({
      id: employersTable.id,
      employerName: employersTable.employerName,
      email: employersTable.email,
      phone: employersTable.phone,
      companyName: employersTable.companyName,
      designation: employersTable.designation,
      industry: employersTable.industry,
      companySize: employersTable.companySize,
      website: employersTable.website,
      location: employersTable.location,
      aboutCompany: employersTable.aboutCompany,
      createdAt: employersTable.createdAt
    }).from(employersTable).where(eq7(employersTable.id, id)).limit(1);
    if (!employer) {
      return res.status(404).json({ error: "Employer not found." });
    }
    return res.json(employer);
  } catch (err) {
    console.error("Employer me error:", err);
    return res.status(500).json({ error: "Failed to fetch employer profile." });
  }
});
router5.post("/requirements", async (req, res) => {
  try {
    const {
      employerId,
      companyName,
      contactPerson,
      contactEmail,
      contactPhone,
      jobTitle,
      department,
      jobCategory,
      jobSubcategory,
      numberOfPositions,
      jobType,
      workMode,
      location,
      experienceMin,
      experienceMax,
      requiredEducation,
      requiredDegree,
      requiredSkills,
      preferredCertifications,
      salaryMin,
      salaryMax,
      salaryNegotiable,
      joiningDate,
      jobDescription,
      responsibilities,
      additionalRequirements,
      benefits
    } = req.body;
    if (!companyName || !jobTitle) {
      return res.status(400).json({ error: "Company name and job title are required." });
    }
    const requirement = await insertAndReturn(employerRequirementsTable, {
      employerId: employerId ? parseInt(employerId) : null,
      companyName,
      contactPerson: contactPerson || null,
      contactEmail: contactEmail || null,
      contactPhone: contactPhone || null,
      jobTitle,
      department: department || null,
      jobCategory: jobCategory || null,
      jobSubcategory: jobSubcategory || null,
      numberOfPositions: numberOfPositions ? parseInt(numberOfPositions) : 1,
      jobType: jobType || "Full-time",
      workMode: workMode || "On-site",
      location: location || null,
      experienceMin: experienceMin ? parseInt(experienceMin) : null,
      experienceMax: experienceMax ? parseInt(experienceMax) : null,
      requiredEducation: requiredEducation || null,
      requiredDegree: requiredDegree || null,
      requiredSkills: requiredSkills || [],
      preferredCertifications: preferredCertifications || [],
      salaryMin: salaryMin ? parseInt(salaryMin) : null,
      salaryMax: salaryMax ? parseInt(salaryMax) : null,
      salaryNegotiable: salaryNegotiable || false,
      joiningDate: joiningDate || null,
      jobDescription: jobDescription || null,
      responsibilities: responsibilities || null,
      additionalRequirements: additionalRequirements || null,
      benefits: benefits || null,
      submittedBy: contactPerson || companyName,
      status: "submitted"
    });
    if (contactEmail) {
      const reqEmail = emailTemplates.requirementSubmitted({ first_name: contactPerson || companyName, job_title: jobTitle, company_name: companyName });
      sendTriggeredEmail("requirementSubmitted", { to: contactEmail, ...reqEmail }).catch(() => {
      });
    }
    getAdminNotificationEmail().then((adminEmail) => {
      if (adminEmail) {
        const adminNotif = emailTemplates.adminNotification(
          `New Requirement: ${jobTitle}`,
          `A new hiring requirement has been submitted by <strong>${companyName}</strong> for the position of <strong>${jobTitle}</strong> (${numberOfPositions || 1} position${(numberOfPositions || 1) > 1 ? "s" : ""}). Please review it in the admin dashboard.`
        );
        sendTriggeredEmail("adminNotification", { to: adminEmail, ...adminNotif }).catch(() => {
        });
      }
    }).catch(() => {
    });
    return res.status(201).json(requirement);
  } catch (err) {
    console.error("Employer requirements submit error:", err);
    return res.status(500).json({ error: "Failed to submit requirements." });
  }
});
router5.get("/requirements/:employerId", async (req, res) => {
  try {
    const employerId = parseInt(req.params.employerId);
    const requirements = await db.select().from(employerRequirementsTable).where(eq7(employerRequirementsTable.employerId, employerId)).orderBy(desc3(employerRequirementsTable.createdAt));
    return res.json(requirements);
  } catch (err) {
    console.error("Employer requirements list error:", err);
    return res.status(500).json({ error: "Failed to fetch requirements." });
  }
});
router5.get("/proposal/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [requirement] = await db.select().from(employerRequirementsTable).where(eq7(employerRequirementsTable.id, id));
    if (!requirement) return res.status(404).json({ error: "Proposal not found" });
    let employer = null;
    if (requirement.employerId) {
      const [emp] = await db.select({
        companyName: employersTable.companyName,
        location: employersTable.location,
        website: employersTable.website,
        industry: employersTable.industry
      }).from(employersTable).where(eq7(employersTable.id, requirement.employerId));
      employer = emp || null;
    }
    const { adminNotes, ...publicData } = requirement;
    res.json({ ...publicData, employer });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router5.put("/proposal/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [existing] = await db.select().from(employerRequirementsTable).where(eq7(employerRequirementsTable.id, id));
    if (!existing) return res.status(404).json({ error: "Proposal not found" });
    const VALID_JOB_TYPES = ["Full-time", "Part-time", "Contract", "Freelance", "Internship"];
    const VALID_WORK_MODES = ["On-site", "Remote", "Hybrid"];
    const VALID_PACKAGES = ["starter", "professional", "premium"];
    const VALID_STAGES = ["requirement", "sourcing", "screening", "shortlisted", "interview_scheduled", "interview_completed", "evaluation", "offered", "hired", "closed"];
    const allowedFields = [
      "companyName",
      "companyAddress",
      "contactPerson",
      "contactEmail",
      "contactPhone",
      "jobTitle",
      "department",
      "jobCategory",
      "jobSubcategory",
      "numberOfPositions",
      "jobType",
      "workMode",
      "location",
      "experienceMin",
      "experienceMax",
      "requiredEducation",
      "requiredDegree",
      "requiredSkills",
      "skillIds",
      "preferredCertifications",
      "salaryMin",
      "salaryMax",
      "salaryNegotiable",
      "joiningDate",
      "jobDescription",
      "responsibilities",
      "additionalRequirements",
      "benefits",
      "selectedPackage"
    ];
    const updates = {};
    for (const f of allowedFields) {
      if (req.body[f] !== void 0) updates[f] = req.body[f];
    }
    if (Object.keys(updates).length === 0) return res.status(400).json({ error: "No valid fields to update" });
    if (updates.jobType && !VALID_JOB_TYPES.includes(updates.jobType)) return res.status(400).json({ error: "Invalid job type" });
    if (updates.workMode && !VALID_WORK_MODES.includes(updates.workMode)) return res.status(400).json({ error: "Invalid work mode" });
    if (updates.selectedPackage && !VALID_PACKAGES.includes(updates.selectedPackage)) return res.status(400).json({ error: "Invalid package" });
    if (updates.numberOfPositions !== void 0) updates.numberOfPositions = Math.max(1, parseInt(updates.numberOfPositions) || 1);
    if (updates.experienceMin !== void 0) updates.experienceMin = Math.max(0, parseInt(updates.experienceMin) || 0);
    if (updates.experienceMax !== void 0) updates.experienceMax = updates.experienceMax === null ? null : Math.max(0, parseInt(updates.experienceMax) || 0);
    if (updates.salaryMin !== void 0) updates.salaryMin = Math.max(0, parseInt(updates.salaryMin) || 0);
    if (updates.salaryMax !== void 0) updates.salaryMax = Math.max(0, parseInt(updates.salaryMax) || 0);
    updates.updatedAt = /* @__PURE__ */ new Date();
    const updated = await updateAndReturn(employerRequirementsTable, updates, eq7(employerRequirementsTable.id, id));
    const { adminNotes, ...publicData } = updated;
    res.json(publicData);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router5.get("/proposal/skills/all", async (_req, res) => {
  try {
    const categories = await db.select().from(masterSkillCategoriesTable).orderBy(masterSkillCategoriesTable.name);
    const subcategories = await db.select().from(masterSkillSubcategoriesTable).orderBy(masterSkillSubcategoriesTable.name);
    const skills = await db.select().from(masterSkillsTable).orderBy(masterSkillsTable.name);
    const tree = categories.map((cat) => ({
      id: cat.id,
      name: cat.name,
      subcategories: subcategories.filter((sub) => sub.categoryId === cat.id).map((sub) => ({
        id: sub.id,
        name: sub.name,
        skills: skills.filter((s) => s.subcategoryId === sub.id).map((s) => ({ id: s.id, name: s.name }))
      }))
    }));
    res.json(tree);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router5.get("/proposal/:id/comments", async (req, res) => {
  try {
    const requirementId = parseInt(req.params.id);
    const comments = await db.select().from(proposalCommentsTable).where(and4(
      eq7(proposalCommentsTable.requirementId, requirementId),
      eq7(proposalCommentsTable.status, "approved")
    )).orderBy(desc3(proposalCommentsTable.createdAt));
    res.json(comments);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
router5.post("/proposal/:id/comments", async (req, res) => {
  try {
    const requirementId = parseInt(req.params.id);
    const { name, comment } = req.body;
    if (!name?.trim() || !comment?.trim()) {
      return res.status(400).json({ error: "Name and comment are required" });
    }
    const created = await insertAndReturn(proposalCommentsTable, {
      requirementId,
      name: name.trim(),
      comment: comment.trim(),
      status: "approved"
    });
    res.json(created);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Internal server error" });
  }
});
var employers_default = router5;

// server.ts
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var app = express();
var PORT = process.env.PORT || 3e3;
var API_BASE = process.env.API_BASE || "/api";
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(`${API_BASE}/admin`, admin_default);
app.use(`${API_BASE}/candidates`, candidates_default);
app.use(`${API_BASE}/jobs`, jobs_default);
app.use(`${API_BASE}/chat`, chat_default);
app.use(`${API_BASE}/employers`, employers_default);
app.use("/admin", express.static(path.join(__dirname, "admin-dashboard")));
app.get("/admin/*", (_req, res) => {
  res.sendFile(path.join(__dirname, "admin-dashboard", "index.html"));
});
app.use("/", express.static(path.join(__dirname, "candidate-portal")));
app.get("/*", (_req, res) => {
  res.sendFile(path.join(__dirname, "candidate-portal", "index.html"));
});
app.listen(PORT, () => {
  console.log(`GetHired360 server running on port ${PORT}`);
  console.log(`  Candidate Portal: http://localhost:${PORT}/`);
  console.log(`  Admin Dashboard:  http://localhost:${PORT}/admin/`);
  console.log(`  API:              http://localhost:${PORT}${API_BASE}/`);
});
