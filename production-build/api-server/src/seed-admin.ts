import { db } from "../../../db/index";
import { adminUsersTable, publishedJobsTable } from "../../../db/index";
import { eq } from "drizzle-orm";

const ADMIN_HASH = "$2b$10$GQtkJVu7Q.57FYXV2n01z.L/Il2H1zb7TscWTILDpE4jl8p7OCIJm";

async function seed() {
  const existing = await db.select().from(adminUsersTable);
  if (existing.length > 0) {
    console.log("Admin users already exist, skipping seed");
    return;
  }

  await db.insert(adminUsersTable).values([
    { fullName: "Admin User", email: "admin@gethired360.com", passwordHash: ADMIN_HASH, role: "admin" },
    { fullName: "Zain Ahmed", email: "zain@gethired360.com", passwordHash: ADMIN_HASH, role: "recruiter" },
    { fullName: "Hira Khan", email: "hira@gethired360.com", passwordHash: ADMIN_HASH, role: "recruiter" },
  ]);
  console.log("Seeded 3 admin users");

  const existingJobs = await db.select().from(publishedJobsTable);
  const now = new Date();
  const inTwoDays = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);
  const inTwoWeeks = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
  const inOneMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  if (existingJobs.length < 5) {
    const sampleJobs = [
      { title: "Senior React Developer", company: "TechVentures", location: "Islamabad", jobType: "Full-time", workMode: "Hybrid", jobCategory: "IT & Software", numberOfPositions: 2, salaryMin: 200000, salaryMax: 350000, experienceMin: 3, experienceMax: 6, requiredEducation: "Bachelor's Degree", requiredSkills: ["React", "TypeScript", "Node.js", "REST APIs"], description: "We are looking for a Senior React Developer to join our team and build modern web applications.", jobOverview: "Lead frontend development for enterprise SaaS products", responsibilities: "Build React components, code reviews, mentor juniors", requirements: "3+ years React experience, TypeScript proficiency", benefits: "Health insurance, remote work options, annual bonus", status: "open", applicationDeadline: inTwoWeeks, assignedRecruiterId: 2 },
      { title: "UI/UX Designer", company: "DesignHub", location: "Lahore", jobType: "Full-time", workMode: "On-site", jobCategory: "Design & Creative", numberOfPositions: 1, salaryMin: 120000, salaryMax: 200000, experienceMin: 2, experienceMax: 4, requiredEducation: "Bachelor's Degree", requiredSkills: ["Figma", "Adobe XD", "User Research", "Prototyping"], description: "Join our design team to create beautiful user experiences for enterprise clients.", jobOverview: "Design user interfaces for web and mobile products", status: "open", applicationDeadline: inOneMonth, assignedRecruiterId: 3 },
      { title: "Full Stack Engineer", company: "GetHired360", location: "Remote", jobType: "Full-time", workMode: "Remote", jobCategory: "IT & Software", numberOfPositions: 3, salaryMin: 180000, salaryMax: 300000, experienceMin: 2, experienceMax: 5, requiredEducation: "Bachelor's Degree", requiredSkills: ["Node.js", "React", "PostgreSQL", "Docker"], description: "Build and maintain our recruitment platform.", jobOverview: "Full stack development on recruitment SaaS platform", status: "open", applicationDeadline: inTwoWeeks, assignedRecruiterId: 2 },
      { title: "Data Analyst", company: "DataCorp", location: "Karachi", jobType: "Full-time", workMode: "On-site", jobCategory: "Data & Analytics", numberOfPositions: 1, salaryMin: 100000, salaryMax: 180000, experienceMin: 1, experienceMax: 3, requiredEducation: "Bachelor's Degree", requiredSkills: ["Python", "SQL", "Excel", "Power BI"], description: "Analyze business data and generate reports.", jobOverview: "Business intelligence and data reporting", status: "draft", applicationDeadline: inOneMonth },
      { title: "Marketing Manager", company: "BrandFlow", location: "Islamabad", jobType: "Full-time", workMode: "Hybrid", jobCategory: "Marketing", numberOfPositions: 1, salaryMin: 150000, salaryMax: 250000, experienceMin: 4, experienceMax: 8, requiredEducation: "Master's Degree", requiredSkills: ["Digital Marketing", "SEO", "Content Strategy", "Social Media"], description: "Lead our marketing team and drive brand growth.", jobOverview: "Strategic marketing leadership role", status: "open", applicationDeadline: inTwoDays, assignedRecruiterId: 3 },
      { title: "DevOps Engineer", company: "CloudTech", location: "Islamabad", jobType: "Contract", workMode: "Remote", jobCategory: "IT & Software", numberOfPositions: 1, salaryMin: 250000, salaryMax: 400000, experienceMin: 3, experienceMax: 7, requiredEducation: "Bachelor's Degree", requiredSkills: ["AWS", "Docker", "Kubernetes", "CI/CD", "Terraform"], description: "Build and manage cloud infrastructure for our platform.", jobOverview: "Cloud infrastructure and DevOps automation", status: "closed" },
      { title: "HR Coordinator", company: "GetHired360", location: "Islamabad", jobType: "Full-time", workMode: "On-site", jobCategory: "Human Resources", numberOfPositions: 2, salaryMin: 80000, salaryMax: 120000, experienceMin: 1, experienceMax: 3, requiredEducation: "Bachelor's Degree", requiredSkills: ["Recruitment", "HR Operations", "Employee Relations"], description: "Coordinate HR activities and support hiring processes.", jobOverview: "HR operations and recruitment support", status: "open", applicationDeadline: inOneMonth, assignedRecruiterId: 2 },
    ];

    for (const job of sampleJobs) {
      await db.insert(publishedJobsTable).values(job as any);
    }
    console.log(`Seeded ${sampleJobs.length} sample jobs`);
  }

  process.exit(0);
}

seed().catch(e => { console.error(e); process.exit(1); });
