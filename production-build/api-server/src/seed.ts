import { db } from "../../../db/index";
import {
  candidateProfilesTable,
  candidateEducationTable,
  candidateExperienceTable,
  candidateSkillsTable,
  candidateCertificationsTable,
  candidateProjectsTable,
  candidateJobPreferencesTable,
  candidateStrengthsTable,
  candidatePrivacySettingsTable,
  candidateSecuritySettingsTable,
  candidateProfileInsightsTable,
  publishedJobsTable,
  jobApplicationsTable,
  masterSkillCategoriesTable,
  masterSkillSubcategoriesTable,
  masterSkillsTable,
  notificationsTable,
  employersTable,
  employerRequirementsTable,
  activityLogsTable,
} from "../../../db/index";
import { eq, sql } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { insertAndReturn, updateAndReturn } from "../../db/db-helpers";

const hash = (pw: string) => bcrypt.hashSync(pw, 10);
const DEFAULT_PW = hash("password123");

const PAKISTAN_CITIES = [
  { city: "Islamabad", state: "Islamabad Capital Territory", area: "F-8" },
  { city: "Lahore", state: "Punjab", area: "Gulberg" },
  { city: "Karachi", state: "Sindh", area: "Clifton" },
  { city: "Rawalpindi", state: "Punjab", area: "Satellite Town" },
  { city: "Faisalabad", state: "Punjab", area: "Madina Town" },
  { city: "Peshawar", state: "Khyber Pakhtunkhwa", area: "Hayatabad" },
  { city: "Multan", state: "Punjab", area: "Bosan Road" },
  { city: "Sialkot", state: "Punjab", area: "Cantt" },
  { city: "Quetta", state: "Balochistan", area: "Jinnah Town" },
  { city: "Hyderabad", state: "Sindh", area: "Latifabad" },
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
        { name: "Cybersecurity", skills: ["Penetration Testing", "Network Security", "SIEM", "Ethical Hacking", "Compliance (ISO 27001)", "Firewalls", "Vulnerability Assessment"] },
      ],
    },
    {
      name: "Design & Creative",
      subcategories: [
        { name: "UI/UX Design", skills: ["Figma", "Adobe XD", "Sketch", "Wireframing", "Prototyping", "User Research", "Design Systems", "Responsive Design"] },
        { name: "Graphic Design", skills: ["Adobe Photoshop", "Adobe Illustrator", "Canva", "InDesign", "CorelDRAW", "Brand Identity", "Typography"] },
        { name: "Video & Animation", skills: ["After Effects", "Premiere Pro", "DaVinci Resolve", "Motion Graphics", "3D Animation", "Blender"] },
      ],
    },
    {
      name: "Digital Marketing",
      subcategories: [
        { name: "SEO & Content", skills: ["SEO Strategy", "Content Writing", "Copywriting", "Blog Management", "Keyword Research", "Google Analytics", "Technical SEO"] },
        { name: "Social Media", skills: ["Facebook Ads", "Instagram Marketing", "LinkedIn Marketing", "TikTok Marketing", "Social Media Strategy", "Community Management"] },
        { name: "Paid Advertising", skills: ["Google Ads", "PPC Management", "Display Advertising", "Programmatic Ads", "Retargeting", "Campaign Optimization"] },
        { name: "Email Marketing", skills: ["Mailchimp", "HubSpot", "Email Automation", "Newsletter Design", "A/B Testing", "Drip Campaigns"] },
      ],
    },
    {
      name: "Business & Management",
      subcategories: [
        { name: "Project Management", skills: ["Agile/Scrum", "JIRA", "Trello", "Risk Management", "Stakeholder Management", "PMP", "Kanban", "Resource Planning"] },
        { name: "Business Analysis", skills: ["Requirements Gathering", "Process Mapping", "Data Modeling", "SWOT Analysis", "Gap Analysis", "Business Process Improvement"] },
        { name: "Sales & BD", skills: ["B2B Sales", "Lead Generation", "CRM (Salesforce)", "Negotiation", "Client Relationship Management", "Proposal Writing"] },
        { name: "Human Resources", skills: ["Talent Acquisition", "Employee Engagement", "Performance Management", "HR Analytics", "Payroll Management", "Labor Law Compliance"] },
      ],
    },
    {
      name: "Finance & Accounting",
      subcategories: [
        { name: "Accounting", skills: ["Financial Reporting", "Bookkeeping", "Tax Filing", "Auditing", "QuickBooks", "SAP", "Tally", "IFRS"] },
        { name: "Financial Analysis", skills: ["Financial Modeling", "Budgeting", "Forecasting", "Investment Analysis", "Risk Assessment", "Valuation"] },
      ],
    },
    {
      name: "Engineering",
      subcategories: [
        { name: "Electrical Engineering", skills: ["Circuit Design", "PLC Programming", "AutoCAD Electrical", "Power Systems", "Embedded Systems", "IoT"] },
        { name: "Mechanical Engineering", skills: ["SolidWorks", "AutoCAD", "HVAC", "Manufacturing Processes", "Quality Control", "Six Sigma"] },
        { name: "Civil Engineering", skills: ["Structural Analysis", "AutoCAD Civil", "Project Estimation", "Surveying", "Construction Management"] },
      ],
    },
  ];

  for (const cat of categories) {
    let catRow;
    try {
      catRow = await insertAndReturn(masterSkillCategoriesTable, { name: cat.name });
    } catch (e: any) {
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
  console.log(`  ✓ ${categories.length} categories, ${categories.reduce((a, c) => a + c.subcategories.length, 0)} subcategories, ${categories.reduce((a, c) => a + c.subcategories.reduce((b, s) => b + s.skills.length, 0), 0)} skills`);
}

async function seedCandidates() {
  console.log("Seeding candidates...");
  const candidates = [
    {
      fullName: "Fatima Zahra Khan", email: "fatima.khan@example.com", phone: "0301-2345678",
      gender: "Female", dateOfBirth: "1996-03-15", cnic: "61101-1234567-8",
      ...PAKISTAN_CITIES[0], country: "Pakistan",
      professionalSummary: "Full-stack developer with 5+ years of experience building scalable web applications using React, Node.js, and PostgreSQL. Passionate about clean architecture and user-centric design.",
      profileStatus: "verified", currentStage: "applied", skillBased: "White Collar",
      education: [
        { degreeLevel: "Master's", degreeTitle: "MS Computer Science", majorSubjects: "Software Engineering, AI", institute: "COMSATS University Islamabad", startYear: "2018", completionYear: "2020", percentage: "88%" },
        { degreeLevel: "Bachelor's", degreeTitle: "BS Computer Science", majorSubjects: "Programming, Data Structures, Databases", institute: "FAST-NUCES Islamabad", startYear: "2014", completionYear: "2018", percentage: "82%" },
      ],
      experience: [
        { jobTitle: "Senior Full-Stack Developer", companyName: "Systems Limited", employmentType: "Full-time", industry: "Information Technology", location: "Lahore", startDate: "2021-01", currentlyWorking: true, keyResponsibilities: "Lead frontend architecture using React/Next.js, mentor junior developers, implement CI/CD pipelines", lastDrawnSalary: "280,000 PKR" },
        { jobTitle: "Software Engineer", companyName: "Netsol Technologies", employmentType: "Full-time", industry: "Information Technology", location: "Lahore", startDate: "2018-07", endDate: "2020-12", keyResponsibilities: "Developed RESTful APIs, database optimization, unit testing" },
      ],
      skills: [
        { skillName: "React", skillCategory: "Information Technology", proficiencyLevel: "Expert", yearsOfExperience: 5 },
        { skillName: "Node.js", skillCategory: "Information Technology", proficiencyLevel: "Expert", yearsOfExperience: 5 },
        { skillName: "TypeScript", skillCategory: "Information Technology", proficiencyLevel: "Advanced", yearsOfExperience: 4 },
        { skillName: "PostgreSQL", skillCategory: "Information Technology", proficiencyLevel: "Advanced", yearsOfExperience: 4 },
        { skillName: "AWS", skillCategory: "Information Technology", proficiencyLevel: "Intermediate", yearsOfExperience: 2 },
      ],
      certifications: [
        { certificationTitle: "AWS Certified Solutions Architect", issuingOrganization: "Amazon Web Services", issueDate: "2023-06" },
      ],
      preferences: { preferredIndustries: ["Information Technology", "FinTech"], preferredJobTypes: ["Full-time"], preferredWorkModes: ["Remote", "Hybrid"], preferredLocations: ["Islamabad", "Lahore", "Remote"], expectedSalary: "350,000 PKR", currentSalary: "280,000 PKR", availability: "Immediately", willingToRelocate: true },
    },
    {
      fullName: "Muhammad Usman Ali", email: "usman.ali@example.com", phone: "0333-9876543",
      gender: "Male", dateOfBirth: "1993-08-22", cnic: "35202-9876543-1",
      ...PAKISTAN_CITIES[1], country: "Pakistan",
      professionalSummary: "DevOps engineer with expertise in AWS, Docker, Kubernetes, and CI/CD pipelines. 7 years of experience managing cloud infrastructure for high-traffic applications.",
      profileStatus: "verified", currentStage: "applied", skillBased: "White Collar",
      education: [
        { degreeLevel: "Bachelor's", degreeTitle: "BS Information Technology", majorSubjects: "Networking, Cloud Computing", institute: "University of Engineering & Technology Lahore", startYear: "2011", completionYear: "2015", percentage: "78%" },
      ],
      experience: [
        { jobTitle: "Lead DevOps Engineer", companyName: "Arbisoft", employmentType: "Full-time", industry: "Information Technology", location: "Lahore", startDate: "2020-03", currentlyWorking: true, keyResponsibilities: "Managing AWS infrastructure, implementing Kubernetes clusters, setting up monitoring with Prometheus/Grafana", lastDrawnSalary: "350,000 PKR" },
        { jobTitle: "DevOps Engineer", companyName: "10Pearls", employmentType: "Full-time", industry: "Information Technology", location: "Islamabad", startDate: "2017-01", endDate: "2020-02", keyResponsibilities: "CI/CD pipeline setup, Docker containerization, server management" },
        { jobTitle: "System Administrator", companyName: "PTCL", employmentType: "Full-time", industry: "Telecommunications", location: "Islamabad", startDate: "2015-06", endDate: "2016-12", keyResponsibilities: "Linux server administration, network monitoring" },
      ],
      skills: [
        { skillName: "AWS", skillCategory: "Information Technology", proficiencyLevel: "Expert", yearsOfExperience: 6 },
        { skillName: "Docker", skillCategory: "Information Technology", proficiencyLevel: "Expert", yearsOfExperience: 5 },
        { skillName: "Kubernetes", skillCategory: "Information Technology", proficiencyLevel: "Advanced", yearsOfExperience: 4 },
        { skillName: "Terraform", skillCategory: "Information Technology", proficiencyLevel: "Advanced", yearsOfExperience: 3 },
        { skillName: "Jenkins", skillCategory: "Information Technology", proficiencyLevel: "Advanced", yearsOfExperience: 5 },
        { skillName: "Linux Administration", skillCategory: "Information Technology", proficiencyLevel: "Expert", yearsOfExperience: 7 },
      ],
      certifications: [
        { certificationTitle: "AWS Certified DevOps Engineer - Professional", issuingOrganization: "Amazon Web Services", issueDate: "2022-01" },
        { certificationTitle: "Certified Kubernetes Administrator (CKA)", issuingOrganization: "CNCF", issueDate: "2021-09" },
      ],
      preferences: { preferredIndustries: ["Information Technology", "Cloud Computing"], preferredJobTypes: ["Full-time", "Contract"], preferredWorkModes: ["Remote"], preferredLocations: ["Lahore", "Remote"], expectedSalary: "450,000 PKR", currentSalary: "350,000 PKR", availability: "1 month notice", willingToRelocate: false },
    },
    {
      fullName: "Ayesha Siddiqui", email: "ayesha.siddiqui@example.com", phone: "0321-5551234",
      gender: "Female", dateOfBirth: "1998-11-05", cnic: "42101-5551234-6",
      ...PAKISTAN_CITIES[2], country: "Pakistan",
      professionalSummary: "UI/UX Designer with a keen eye for aesthetics and deep understanding of user behavior. Experienced in designing mobile apps, web platforms, and design systems for startups and enterprises.",
      profileStatus: "verified", currentStage: "shortlisted", skillBased: "White Collar",
      education: [
        { degreeLevel: "Bachelor's", degreeTitle: "BFA Visual Communication", majorSubjects: "Graphic Design, Typography, Digital Media", institute: "Indus Valley School of Art & Architecture", startYear: "2016", completionYear: "2020", percentage: "85%" },
      ],
      experience: [
        { jobTitle: "Senior UI/UX Designer", companyName: "Airlift (ex)", employmentType: "Full-time", industry: "Technology/Startup", location: "Lahore", startDate: "2021-06", endDate: "2023-08", keyResponsibilities: "Led design system creation, conducted user research, designed consumer app experiences for 2M+ users", lastDrawnSalary: "200,000 PKR" },
        { jobTitle: "UI Designer", companyName: "VentureDive", employmentType: "Full-time", industry: "Information Technology", location: "Karachi", startDate: "2020-02", endDate: "2021-05", keyResponsibilities: "Mobile app UI design, wireframing, prototyping" },
      ],
      skills: [
        { skillName: "Figma", skillCategory: "Design & Creative", proficiencyLevel: "Expert", yearsOfExperience: 4 },
        { skillName: "Adobe XD", skillCategory: "Design & Creative", proficiencyLevel: "Advanced", yearsOfExperience: 3 },
        { skillName: "User Research", skillCategory: "Design & Creative", proficiencyLevel: "Advanced", yearsOfExperience: 3 },
        { skillName: "Prototyping", skillCategory: "Design & Creative", proficiencyLevel: "Expert", yearsOfExperience: 4 },
        { skillName: "Design Systems", skillCategory: "Design & Creative", proficiencyLevel: "Advanced", yearsOfExperience: 2 },
        { skillName: "HTML/CSS", skillCategory: "Information Technology", proficiencyLevel: "Intermediate", yearsOfExperience: 2 },
      ],
      preferences: { preferredIndustries: ["Information Technology", "E-commerce", "FinTech"], preferredJobTypes: ["Full-time", "Freelance"], preferredWorkModes: ["Hybrid", "Remote"], preferredLocations: ["Karachi", "Remote"], expectedSalary: "250,000 PKR", currentSalary: "200,000 PKR", availability: "Immediately", willingToRelocate: false },
    },
    {
      fullName: "Bilal Ahmed Qureshi", email: "bilal.qureshi@example.com", phone: "0345-7778899",
      gender: "Male", dateOfBirth: "1991-05-12", cnic: "37405-7778899-3",
      ...PAKISTAN_CITIES[3], country: "Pakistan",
      professionalSummary: "Seasoned project manager with PMP certification and 10+ years of experience delivering complex IT projects. Expert in Agile/Scrum methodologies and cross-functional team leadership.",
      profileStatus: "verified", currentStage: "interview", skillBased: "White Collar",
      education: [
        { degreeLevel: "Master's", degreeTitle: "MBA Project Management", majorSubjects: "Project Management, Operations", institute: "IBA Karachi", startYear: "2016", completionYear: "2018", percentage: "84%" },
        { degreeLevel: "Bachelor's", degreeTitle: "BS Software Engineering", majorSubjects: "Software Engineering, Databases", institute: "NUST Islamabad", startYear: "2009", completionYear: "2013", percentage: "79%" },
      ],
      experience: [
        { jobTitle: "Senior Project Manager", companyName: "i2c Inc.", employmentType: "Full-time", industry: "FinTech", location: "Lahore", startDate: "2019-04", currentlyWorking: true, keyResponsibilities: "Managing portfolio of 5+ projects, stakeholder communication, resource allocation, budget tracking", lastDrawnSalary: "450,000 PKR" },
        { jobTitle: "Project Manager", companyName: "TPS Pakistan", employmentType: "Full-time", industry: "FinTech", location: "Karachi", startDate: "2015-06", endDate: "2019-03", keyResponsibilities: "Led payment gateway integration projects, Agile ceremonies, sprint planning" },
      ],
      skills: [
        { skillName: "Agile/Scrum", skillCategory: "Business & Management", proficiencyLevel: "Expert", yearsOfExperience: 8 },
        { skillName: "JIRA", skillCategory: "Business & Management", proficiencyLevel: "Expert", yearsOfExperience: 7 },
        { skillName: "Stakeholder Management", skillCategory: "Business & Management", proficiencyLevel: "Expert", yearsOfExperience: 8 },
        { skillName: "Risk Management", skillCategory: "Business & Management", proficiencyLevel: "Advanced", yearsOfExperience: 6 },
        { skillName: "PMP", skillCategory: "Business & Management", proficiencyLevel: "Expert", yearsOfExperience: 5 },
      ],
      certifications: [
        { certificationTitle: "Project Management Professional (PMP)", issuingOrganization: "PMI", issueDate: "2019-02" },
        { certificationTitle: "Certified Scrum Master (CSM)", issuingOrganization: "Scrum Alliance", issueDate: "2017-10" },
      ],
      preferences: { preferredIndustries: ["FinTech", "Information Technology", "Banking"], preferredJobTypes: ["Full-time"], preferredWorkModes: ["On-site", "Hybrid"], preferredLocations: ["Islamabad", "Lahore", "Rawalpindi"], expectedSalary: "550,000 PKR", currentSalary: "450,000 PKR", availability: "1 month notice", willingToRelocate: true },
    },
    {
      fullName: "Zara Noor Malik", email: "zara.malik@example.com", phone: "0312-1112233",
      gender: "Female", dateOfBirth: "1999-07-20", cnic: "61101-1112233-4",
      ...PAKISTAN_CITIES[0], country: "Pakistan",
      professionalSummary: "Digital marketing specialist with expertise in SEO, social media, and performance marketing. Have grown organic traffic by 400%+ for multiple Pakistani startups.",
      profileStatus: "reviewed", currentStage: "applied", skillBased: "White Collar",
      education: [
        { degreeLevel: "Bachelor's", degreeTitle: "BBA Marketing", majorSubjects: "Digital Marketing, Consumer Behavior, Branding", institute: "Bahria University Islamabad", startYear: "2017", completionYear: "2021", percentage: "80%" },
      ],
      experience: [
        { jobTitle: "Digital Marketing Manager", companyName: "Zameen.com", employmentType: "Full-time", industry: "Real Estate/Tech", location: "Lahore", startDate: "2022-03", currentlyWorking: true, keyResponsibilities: "Managing SEO strategy, Google Ads campaigns (PKR 5M+/month budget), social media team of 4", lastDrawnSalary: "180,000 PKR" },
        { jobTitle: "Marketing Executive", companyName: "Daraz Pakistan", employmentType: "Full-time", industry: "E-commerce", location: "Karachi", startDate: "2021-01", endDate: "2022-02", keyResponsibilities: "Social media management, campaign analytics, influencer partnerships" },
      ],
      skills: [
        { skillName: "SEO Strategy", skillCategory: "Digital Marketing", proficiencyLevel: "Expert", yearsOfExperience: 4 },
        { skillName: "Google Ads", skillCategory: "Digital Marketing", proficiencyLevel: "Advanced", yearsOfExperience: 3 },
        { skillName: "Google Analytics", skillCategory: "Digital Marketing", proficiencyLevel: "Advanced", yearsOfExperience: 4 },
        { skillName: "Facebook Ads", skillCategory: "Digital Marketing", proficiencyLevel: "Advanced", yearsOfExperience: 3 },
        { skillName: "Content Writing", skillCategory: "Digital Marketing", proficiencyLevel: "Advanced", yearsOfExperience: 4 },
      ],
      preferences: { preferredIndustries: ["Technology", "E-commerce", "Digital Marketing"], preferredJobTypes: ["Full-time", "Freelance"], preferredWorkModes: ["Remote", "Hybrid"], preferredLocations: ["Islamabad", "Lahore", "Remote"], expectedSalary: "220,000 PKR", currentSalary: "180,000 PKR", availability: "2 weeks", willingToRelocate: false },
    },
    {
      fullName: "Hassan Raza Sheikh", email: "hassan.sheikh@example.com", phone: "0300-4445566",
      gender: "Male", dateOfBirth: "1994-02-10", cnic: "35201-4445566-7",
      ...PAKISTAN_CITIES[1], country: "Pakistan",
      professionalSummary: "Data scientist and machine learning engineer with strong foundation in Python, deep learning, and NLP. Published researcher with experience building production ML models at scale.",
      profileStatus: "verified", currentStage: "offered", skillBased: "White Collar",
      education: [
        { degreeLevel: "Master's", degreeTitle: "MS Data Science", majorSubjects: "Machine Learning, Statistics, Big Data", institute: "LUMS Lahore", startYear: "2017", completionYear: "2019", percentage: "90%" },
        { degreeLevel: "Bachelor's", degreeTitle: "BS Computer Science", majorSubjects: "Algorithms, AI, Mathematics", institute: "Punjab University Lahore", startYear: "2012", completionYear: "2016", percentage: "83%" },
      ],
      experience: [
        { jobTitle: "Senior Data Scientist", companyName: "Afiniti", employmentType: "Full-time", industry: "AI/Technology", location: "Islamabad", startDate: "2020-06", currentlyWorking: true, keyResponsibilities: "Building NLP models for customer interactions, A/B testing frameworks, mentoring data science team", lastDrawnSalary: "400,000 PKR" },
        { jobTitle: "Data Scientist", companyName: "Careem", employmentType: "Full-time", industry: "Ride-hailing/Technology", location: "Lahore", startDate: "2019-02", endDate: "2020-05", keyResponsibilities: "Demand prediction models, driver-rider matching algorithms, pricing optimization" },
      ],
      skills: [
        { skillName: "Python", skillCategory: "Information Technology", proficiencyLevel: "Expert", yearsOfExperience: 7 },
        { skillName: "TensorFlow", skillCategory: "Information Technology", proficiencyLevel: "Expert", yearsOfExperience: 5 },
        { skillName: "NLP", skillCategory: "Information Technology", proficiencyLevel: "Expert", yearsOfExperience: 4 },
        { skillName: "Deep Learning", skillCategory: "Information Technology", proficiencyLevel: "Advanced", yearsOfExperience: 4 },
        { skillName: "Data Analysis", skillCategory: "Information Technology", proficiencyLevel: "Expert", yearsOfExperience: 6 },
        { skillName: "Scikit-learn", skillCategory: "Information Technology", proficiencyLevel: "Expert", yearsOfExperience: 6 },
      ],
      certifications: [
        { certificationTitle: "Google Professional Machine Learning Engineer", issuingOrganization: "Google Cloud", issueDate: "2022-04" },
        { certificationTitle: "Deep Learning Specialization", issuingOrganization: "Coursera (Andrew Ng)", issueDate: "2020-01" },
      ],
      preferences: { preferredIndustries: ["Artificial Intelligence", "FinTech", "Healthcare Tech"], preferredJobTypes: ["Full-time"], preferredWorkModes: ["Hybrid", "Remote"], preferredLocations: ["Islamabad", "Lahore"], expectedSalary: "500,000 PKR", currentSalary: "400,000 PKR", availability: "1 month notice", willingToRelocate: true },
    },
    {
      fullName: "Sana Tariq", email: "sana.tariq@example.com", phone: "0334-6667788",
      gender: "Female", dateOfBirth: "1997-09-30", cnic: "42201-6667788-2",
      ...PAKISTAN_CITIES[2], country: "Pakistan",
      professionalSummary: "Flutter developer with 3 years of experience building cross-platform mobile apps. Passionate about creating smooth, responsive UIs with clean code architecture.",
      profileStatus: "reviewed", currentStage: "applied", skillBased: "White Collar",
      education: [
        { degreeLevel: "Bachelor's", degreeTitle: "BS Computer Science", majorSubjects: "Mobile Computing, Software Design", institute: "NED University Karachi", startYear: "2015", completionYear: "2019", percentage: "76%" },
      ],
      experience: [
        { jobTitle: "Flutter Developer", companyName: "Folio3", employmentType: "Full-time", industry: "Information Technology", location: "Karachi", startDate: "2021-09", currentlyWorking: true, keyResponsibilities: "Building cross-platform mobile apps, integrating REST APIs, state management with Riverpod", lastDrawnSalary: "150,000 PKR" },
        { jobTitle: "Junior Mobile Developer", companyName: "Tekrevol", employmentType: "Full-time", industry: "Information Technology", location: "Lahore", startDate: "2019-11", endDate: "2021-08", keyResponsibilities: "Android development with Java/Kotlin, bug fixes, testing" },
      ],
      skills: [
        { skillName: "Flutter", skillCategory: "Information Technology", proficiencyLevel: "Advanced", yearsOfExperience: 3 },
        { skillName: "Dart", skillCategory: "Information Technology", proficiencyLevel: "Advanced", yearsOfExperience: 3 },
        { skillName: "Kotlin", skillCategory: "Information Technology", proficiencyLevel: "Intermediate", yearsOfExperience: 2 },
        { skillName: "Firebase", skillCategory: "Information Technology", proficiencyLevel: "Advanced", yearsOfExperience: 3 },
        { skillName: "REST APIs", skillCategory: "Information Technology", proficiencyLevel: "Advanced", yearsOfExperience: 3 },
      ],
      preferences: { preferredIndustries: ["Information Technology", "Mobile Apps"], preferredJobTypes: ["Full-time"], preferredWorkModes: ["Hybrid"], preferredLocations: ["Karachi", "Lahore"], expectedSalary: "200,000 PKR", currentSalary: "150,000 PKR", availability: "Immediately", willingToRelocate: true },
    },
    {
      fullName: "Imran Khalid", email: "imran.khalid@example.com", phone: "0315-8889900",
      gender: "Male", dateOfBirth: "1990-12-01", cnic: "35101-8889900-5",
      ...PAKISTAN_CITIES[4], country: "Pakistan",
      professionalSummary: "Chartered accountant and financial analyst with 12 years of corporate finance experience. Expert in financial modeling, budgeting, and ERP systems.",
      profileStatus: "verified", currentStage: "hired", skillBased: "White Collar",
      education: [
        { degreeLevel: "Master's", degreeTitle: "ACCA", majorSubjects: "Financial Accounting, Audit, Taxation", institute: "ACCA Global", startYear: "2012", completionYear: "2015", percentage: "82%" },
        { degreeLevel: "Bachelor's", degreeTitle: "B.Com Accounting", majorSubjects: "Accounting, Business Law, Economics", institute: "University of Punjab", startYear: "2008", completionYear: "2012", percentage: "75%" },
      ],
      experience: [
        { jobTitle: "Finance Manager", companyName: "Engro Corporation", employmentType: "Full-time", industry: "Manufacturing/Energy", location: "Karachi", startDate: "2019-01", currentlyWorking: true, keyResponsibilities: "Financial planning, annual budgets of PKR 500M+, internal audits, ERP implementation", lastDrawnSalary: "500,000 PKR" },
        { jobTitle: "Senior Financial Analyst", companyName: "Packages Limited", employmentType: "Full-time", industry: "Manufacturing", location: "Lahore", startDate: "2015-06", endDate: "2018-12", keyResponsibilities: "Financial modeling, quarterly reporting, variance analysis" },
      ],
      skills: [
        { skillName: "Financial Modeling", skillCategory: "Finance & Accounting", proficiencyLevel: "Expert", yearsOfExperience: 10 },
        { skillName: "SAP", skillCategory: "Finance & Accounting", proficiencyLevel: "Expert", yearsOfExperience: 8 },
        { skillName: "Budgeting", skillCategory: "Finance & Accounting", proficiencyLevel: "Expert", yearsOfExperience: 10 },
        { skillName: "Financial Reporting", skillCategory: "Finance & Accounting", proficiencyLevel: "Expert", yearsOfExperience: 12 },
        { skillName: "Auditing", skillCategory: "Finance & Accounting", proficiencyLevel: "Advanced", yearsOfExperience: 8 },
      ],
      certifications: [
        { certificationTitle: "ACCA (Fellow Member)", issuingOrganization: "ACCA Global", issueDate: "2015-12" },
        { certificationTitle: "SAP FICO Consultant Certification", issuingOrganization: "SAP", issueDate: "2018-06" },
      ],
      preferences: { preferredIndustries: ["Manufacturing", "Banking", "Corporate"], preferredJobTypes: ["Full-time"], preferredWorkModes: ["On-site"], preferredLocations: ["Lahore", "Karachi", "Islamabad"], expectedSalary: "600,000 PKR", currentSalary: "500,000 PKR", availability: "2 months notice", willingToRelocate: true },
    },
    {
      fullName: "Nadia Pervez", email: "nadia.pervez@example.com", phone: "0322-2223344",
      gender: "Female", dateOfBirth: "1995-04-18", cnic: "61101-2223344-9",
      ...PAKISTAN_CITIES[5], country: "Pakistan",
      professionalSummary: "QA engineer specializing in test automation with Selenium, Cypress, and Playwright. Experienced in building test frameworks from scratch and implementing QA processes.",
      profileStatus: "new", currentStage: "applied", skillBased: "White Collar",
      education: [
        { degreeLevel: "Bachelor's", degreeTitle: "BS Software Engineering", majorSubjects: "Software Testing, Quality Assurance", institute: "University of Peshawar", startYear: "2013", completionYear: "2017", percentage: "77%" },
      ],
      experience: [
        { jobTitle: "QA Lead", companyName: "NetSol Technologies", employmentType: "Full-time", industry: "Information Technology", location: "Lahore", startDate: "2021-01", currentlyWorking: true, keyResponsibilities: "Leading QA team of 6, building automation frameworks, CI/CD integration for tests", lastDrawnSalary: "220,000 PKR" },
        { jobTitle: "QA Engineer", companyName: "Bentley Systems", employmentType: "Full-time", industry: "Information Technology", location: "Islamabad", startDate: "2017-08", endDate: "2020-12", keyResponsibilities: "Manual and automated testing, regression testing, defect tracking" },
      ],
      skills: [
        { skillName: "Selenium", skillCategory: "Information Technology", proficiencyLevel: "Expert", yearsOfExperience: 6 },
        { skillName: "Cypress", skillCategory: "Information Technology", proficiencyLevel: "Advanced", yearsOfExperience: 3 },
        { skillName: "Playwright", skillCategory: "Information Technology", proficiencyLevel: "Advanced", yearsOfExperience: 2 },
        { skillName: "Jest", skillCategory: "Information Technology", proficiencyLevel: "Advanced", yearsOfExperience: 3 },
        { skillName: "API Testing", skillCategory: "Information Technology", proficiencyLevel: "Expert", yearsOfExperience: 5 },
        { skillName: "Manual Testing", skillCategory: "Information Technology", proficiencyLevel: "Expert", yearsOfExperience: 7 },
      ],
      certifications: [
        { certificationTitle: "ISTQB Certified Tester - Foundation Level", issuingOrganization: "ISTQB", issueDate: "2018-03" },
      ],
      preferences: { preferredIndustries: ["Information Technology", "FinTech"], preferredJobTypes: ["Full-time"], preferredWorkModes: ["Remote", "Hybrid"], preferredLocations: ["Islamabad", "Lahore", "Remote"], expectedSalary: "280,000 PKR", currentSalary: "220,000 PKR", availability: "Immediately", willingToRelocate: true },
    },
    {
      fullName: "Tariq Mehmood", email: "tariq.mehmood@example.com", phone: "0346-5556677",
      gender: "Male", dateOfBirth: "1988-01-25", cnic: "35202-5556677-0",
      ...PAKISTAN_CITIES[6], country: "Pakistan",
      professionalSummary: "Electrical engineer with 14 years of experience in power systems, PLC programming, and industrial automation. Experienced in managing large-scale infrastructure projects.",
      profileStatus: "verified", currentStage: "applied", skillBased: "Grey Collar",
      education: [
        { degreeLevel: "Bachelor's", degreeTitle: "BSc Electrical Engineering", majorSubjects: "Power Systems, Control Systems, Electronics", institute: "UET Lahore", startYear: "2006", completionYear: "2010", percentage: "72%" },
      ],
      experience: [
        { jobTitle: "Senior Electrical Engineer", companyName: "Siemens Pakistan", employmentType: "Full-time", industry: "Engineering", location: "Lahore", startDate: "2016-03", currentlyWorking: true, keyResponsibilities: "PLC programming, power distribution design, project supervision for industrial clients", lastDrawnSalary: "300,000 PKR" },
        { jobTitle: "Electrical Engineer", companyName: "WAPDA", employmentType: "Full-time", industry: "Energy", location: "Multan", startDate: "2010-09", endDate: "2016-02", keyResponsibilities: "Power grid maintenance, transformer installation, site inspections" },
      ],
      skills: [
        { skillName: "PLC Programming", skillCategory: "Engineering", proficiencyLevel: "Expert", yearsOfExperience: 10 },
        { skillName: "AutoCAD Electrical", skillCategory: "Engineering", proficiencyLevel: "Expert", yearsOfExperience: 12 },
        { skillName: "Power Systems", skillCategory: "Engineering", proficiencyLevel: "Expert", yearsOfExperience: 14 },
        { skillName: "Circuit Design", skillCategory: "Engineering", proficiencyLevel: "Advanced", yearsOfExperience: 10 },
        { skillName: "IoT", skillCategory: "Engineering", proficiencyLevel: "Intermediate", yearsOfExperience: 2 },
      ],
      preferences: { preferredIndustries: ["Energy", "Engineering", "Manufacturing"], preferredJobTypes: ["Full-time"], preferredWorkModes: ["On-site"], preferredLocations: ["Lahore", "Multan", "Islamabad"], expectedSalary: "380,000 PKR", currentSalary: "300,000 PKR", availability: "1 month notice", willingToRelocate: true },
    },
    {
      fullName: "Rabia Anwar", email: "rabia.anwar@example.com", phone: "0311-3334455",
      gender: "Female", dateOfBirth: "2000-06-08", cnic: "61101-3334455-1",
      ...PAKISTAN_CITIES[0], country: "Pakistan",
      professionalSummary: "Fresh graduate with strong academic foundation in computer science. Eager to start a career in software development with skills in Java, Python, and web technologies.",
      profileStatus: "new", currentStage: "applied", skillBased: "New Collar",
      education: [
        { degreeLevel: "Bachelor's", degreeTitle: "BS Computer Science", majorSubjects: "Programming, Databases, Web Development", institute: "Air University Islamabad", startYear: "2019", completionYear: "2023", percentage: "86%" },
      ],
      experience: [
        { jobTitle: "Software Intern", companyName: "Techlogix", employmentType: "Internship", industry: "Information Technology", location: "Islamabad", startDate: "2023-06", endDate: "2023-12", keyResponsibilities: "Developed internal dashboard in React, API integration, code reviews" },
      ],
      skills: [
        { skillName: "Java", skillCategory: "Information Technology", proficiencyLevel: "Intermediate", yearsOfExperience: 1 },
        { skillName: "Python", skillCategory: "Information Technology", proficiencyLevel: "Intermediate", yearsOfExperience: 1 },
        { skillName: "React", skillCategory: "Information Technology", proficiencyLevel: "Beginner", yearsOfExperience: 1 },
        { skillName: "PostgreSQL", skillCategory: "Information Technology", proficiencyLevel: "Beginner", yearsOfExperience: 1 },
        { skillName: "HTML/CSS", skillCategory: "Information Technology", proficiencyLevel: "Intermediate", yearsOfExperience: 2 },
      ],
      preferences: { preferredIndustries: ["Information Technology"], preferredJobTypes: ["Full-time", "Internship"], preferredWorkModes: ["On-site", "Hybrid"], preferredLocations: ["Islamabad", "Rawalpindi"], expectedSalary: "80,000 PKR", availability: "Immediately", willingToRelocate: false },
    },
    {
      fullName: "Kamran Javed", email: "kamran.javed@example.com", phone: "0303-7778800",
      gender: "Male", dateOfBirth: "1992-10-14", cnic: "35202-7778800-4",
      ...PAKISTAN_CITIES[7], country: "Pakistan",
      professionalSummary: "HR professional with expertise in talent acquisition, employee engagement, and HR analytics. Successfully recruited 500+ professionals across tech and manufacturing sectors.",
      profileStatus: "verified", currentStage: "applied", skillBased: "White Collar",
      education: [
        { degreeLevel: "Master's", degreeTitle: "MBA Human Resource Management", majorSubjects: "HR Management, Organizational Behavior", institute: "LUMS Lahore", startYear: "2015", completionYear: "2017", percentage: "86%" },
        { degreeLevel: "Bachelor's", degreeTitle: "BBA", majorSubjects: "Business Administration", institute: "GCU Lahore", startYear: "2010", completionYear: "2014", percentage: "78%" },
      ],
      experience: [
        { jobTitle: "HR Manager", companyName: "Jazz (Mobilink)", employmentType: "Full-time", industry: "Telecommunications", location: "Islamabad", startDate: "2020-03", currentlyWorking: true, keyResponsibilities: "Talent acquisition strategy, performance management, employee engagement programs, HRIS management", lastDrawnSalary: "320,000 PKR" },
        { jobTitle: "Senior HR Executive", companyName: "Nestle Pakistan", employmentType: "Full-time", industry: "FMCG", location: "Lahore", startDate: "2017-06", endDate: "2020-02", keyResponsibilities: "Recruitment, onboarding, payroll coordination, training programs" },
      ],
      skills: [
        { skillName: "Talent Acquisition", skillCategory: "Business & Management", proficiencyLevel: "Expert", yearsOfExperience: 7 },
        { skillName: "Employee Engagement", skillCategory: "Business & Management", proficiencyLevel: "Advanced", yearsOfExperience: 5 },
        { skillName: "HR Analytics", skillCategory: "Business & Management", proficiencyLevel: "Advanced", yearsOfExperience: 4 },
        { skillName: "Performance Management", skillCategory: "Business & Management", proficiencyLevel: "Expert", yearsOfExperience: 6 },
        { skillName: "Payroll Management", skillCategory: "Business & Management", proficiencyLevel: "Advanced", yearsOfExperience: 5 },
      ],
      preferences: { preferredIndustries: ["Telecommunications", "Technology", "Banking"], preferredJobTypes: ["Full-time"], preferredWorkModes: ["On-site", "Hybrid"], preferredLocations: ["Islamabad", "Lahore"], expectedSalary: "400,000 PKR", currentSalary: "320,000 PKR", availability: "1 month notice", willingToRelocate: true },
    },
  ];

  const createdIds: number[] = [];
  for (const c of candidates) {
    const existing = await db.select({ id: candidateProfilesTable.id }).from(candidateProfilesTable).where(eq(candidateProfilesTable.email, c.email));
    if (existing.length > 0) { createdIds.push(existing[0].id); continue; }

    const profile = await insertAndReturn(candidateProfilesTable, {
      fullName: c.fullName, email: c.email, phone: c.phone, passwordHash: DEFAULT_PW,
      cnic: c.cnic, dateOfBirth: c.dateOfBirth, gender: c.gender,
      country: c.country, state: c.state, city: c.city, area: c.area,
      professionalSummary: c.professionalSummary,
      profileStatus: c.profileStatus, currentStage: c.currentStage, skillBased: c.skillBased || null,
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
    try { await db.insert(candidatePrivacySettingsTable).values({ candidateId: profile.id, profileVisibility: "public" }); } catch {}
    try { await db.insert(candidateSecuritySettingsTable).values({ candidateId: profile.id }); } catch {}
    try { await db.insert(candidateProfileInsightsTable).values({
      candidateId: profile.id,
      completionPercentage: Math.min(95, 60 + Math.floor(Math.random() * 35)),
      basicInfoComplete: true, educationComplete: true, experienceComplete: true,
      skillsComplete: true, certificationsComplete: !!c.certifications,
      preferencesComplete: !!c.preferences,
    }); } catch {}
  }
  console.log(`  ✓ ${candidates.length} candidates seeded`);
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
    { employerName: "Amna Shah", email: "amna@eduvault.pk", phone: "0315-7778899", companyName: "EduVault", industry: "EdTech", companySize: "11-50", website: "https://eduvault.pk", location: "Islamabad", designation: "COO", aboutCompany: "EdTech startup providing online learning solutions for K-12 and professional development in Pakistan." },
  ];

  const createdIds: number[] = [];
  for (const emp of employers) {
    const existing = await db.select({ id: employersTable.id }).from(employersTable).where(eq(employersTable.email, emp.email));
    if (existing.length > 0) { createdIds.push(existing[0].id); continue; }
    const row = await insertAndReturn(employersTable, { ...emp, passwordHash: hash("employer123") });
    createdIds.push(row.id);
  }
  console.log(`  ✓ ${employers.length} employers seeded`);
  return createdIds;
}

async function seedJobs(employerIds: number[]) {
  console.log("Seeding additional jobs...");
  const jobs = [
    { title: "React Native Developer", company: "PayFast Technologies", location: "Karachi", salaryMin: 150000, salaryMax: 280000, jobType: "Full-time", workMode: "Hybrid", industry: "FinTech", experienceLevel: "Mid-level", experienceMin: 2, experienceMax: 5, requiredEducation: "Bachelor's", requiredSkills: ["React Native", "TypeScript", "Redux", "Firebase"], description: "<p>Join our mobile team to build the PayFast consumer app serving 1M+ users. You'll work on React Native for both iOS and Android, integrating payment APIs and biometric authentication.</p>", status: "active", employerId: employerIds[2] || null },
    { title: "SEO Specialist", company: "NexGen Digital", location: "Lahore", salaryMin: 80000, salaryMax: 150000, jobType: "Full-time", workMode: "On-site", industry: "Digital Marketing", experienceLevel: "Mid-level", experienceMin: 2, experienceMax: 4, requiredEducation: "Bachelor's", requiredSkills: ["SEO Strategy", "Google Analytics", "Keyword Research", "Content Writing", "Technical SEO"], description: "<p>We're looking for an SEO specialist to manage organic growth strategies for our portfolio of 20+ clients. You'll conduct keyword research, technical audits, and content optimization.</p>", status: "active", employerId: employerIds[1] || null },
    { title: "Machine Learning Engineer", company: "MediLink Health", location: "Islamabad", salaryMin: 300000, salaryMax: 500000, jobType: "Full-time", workMode: "Hybrid", industry: "Healthcare Technology", experienceLevel: "Senior", experienceMin: 4, experienceMax: 8, requiredEducation: "Master's", requiredSkills: ["Python", "TensorFlow", "Deep Learning", "NLP", "Computer Vision"], description: "<p>Build AI models for medical image analysis, drug interaction prediction, and patient outcome forecasting. Join our AI team that's transforming healthcare in Pakistan.</p>", status: "active", employerId: employerIds[4] || null },
    { title: "Senior PHP Laravel Developer", company: "Logix ERP Solutions", location: "Lahore", salaryMin: 200000, salaryMax: 350000, jobType: "Full-time", workMode: "On-site", industry: "Enterprise Software", experienceLevel: "Senior", experienceMin: 5, experienceMax: 8, requiredEducation: "Bachelor's", requiredSkills: ["PHP", "Laravel", "MySQL", "REST APIs", "Redis"], description: "<p>Develop and maintain ERP modules for manufacturing clients. Work with complex business logic, inventory management, and financial reporting systems.</p>", status: "active", employerId: employerIds[6] || null },
    { title: "Electrical Site Engineer", company: "Greenergy Pakistan", location: "Lahore", salaryMin: 120000, salaryMax: 200000, jobType: "Full-time", workMode: "On-site", industry: "Energy", experienceLevel: "Mid-level", experienceMin: 3, experienceMax: 6, requiredEducation: "Bachelor's", requiredSkills: ["Power Systems", "AutoCAD Electrical", "PLC Programming", "Circuit Design"], description: "<p>Manage solar panel installation projects across Punjab. Responsibilities include site surveys, electrical design, team supervision, and quality assurance.</p>", status: "active", employerId: employerIds[3] || null },
    { title: "HR Business Partner", company: "PayFast Technologies", location: "Karachi", salaryMin: 250000, salaryMax: 400000, jobType: "Full-time", workMode: "On-site", industry: "FinTech", experienceLevel: "Senior", experienceMin: 5, experienceMax: 10, requiredEducation: "Master's", requiredSkills: ["Talent Acquisition", "Employee Engagement", "Performance Management", "HR Analytics"], description: "<p>Partner with business leaders to drive HR strategy for our growing 300+ team. Lead talent acquisition, performance reviews, and culture building initiatives.</p>", status: "active", employerId: employerIds[2] || null },
    { title: "Full-Stack Developer (MERN)", company: "TechVista Solutions", location: "Islamabad", salaryMin: 180000, salaryMax: 320000, jobType: "Full-time", workMode: "Hybrid", industry: "Information Technology", experienceLevel: "Mid-level", experienceMin: 3, experienceMax: 5, requiredEducation: "Bachelor's", requiredSkills: ["React", "Node.js", "MongoDB", "Express.js", "TypeScript"], description: "<p>Build web applications for international clients using the MERN stack. We work on e-commerce, SaaS, and enterprise projects with agile methodology.</p>", status: "active", employerId: employerIds[0] || null },
    { title: "QA Automation Engineer", company: "TechVista Solutions", location: "Islamabad", salaryMin: 150000, salaryMax: 250000, jobType: "Full-time", workMode: "Remote", industry: "Information Technology", experienceLevel: "Mid-level", experienceMin: 2, experienceMax: 5, requiredEducation: "Bachelor's", requiredSkills: ["Selenium", "Cypress", "Jest", "API Testing", "CI/CD"], description: "<p>Build and maintain test automation frameworks for our client projects. Write end-to-end, integration, and unit tests. Integrate testing into CI/CD pipelines.</p>", status: "active", employerId: employerIds[0] || null },
    { title: "Civil Project Manager", company: "BuildPro Construction", location: "Rawalpindi", salaryMin: 350000, salaryMax: 600000, jobType: "Full-time", workMode: "On-site", industry: "Construction", experienceLevel: "Senior", experienceMin: 8, experienceMax: 15, requiredEducation: "Bachelor's", requiredSkills: ["Construction Management", "Project Estimation", "AutoCAD Civil", "Structural Analysis"], description: "<p>Lead large-scale construction projects (commercial & residential). Oversee budgets of PKR 500M+, coordinate with architects, and ensure timely project delivery.</p>", status: "active", employerId: employerIds[5] || null },
    { title: "EdTech Product Designer", company: "EduVault", location: "Islamabad", salaryMin: 120000, salaryMax: 220000, jobType: "Full-time", workMode: "Hybrid", industry: "EdTech", experienceLevel: "Mid-level", experienceMin: 2, experienceMax: 5, requiredEducation: "Bachelor's", requiredSkills: ["Figma", "User Research", "Prototyping", "Design Systems", "Responsive Design"], description: "<p>Design intuitive learning experiences for students and teachers. Conduct user research with Pakistani students, create wireframes, and build our design system.</p>", status: "active", employerId: employerIds[7] || null },
    { title: "Financial Controller", company: "Greenergy Pakistan", location: "Lahore", salaryMin: 400000, salaryMax: 700000, jobType: "Full-time", workMode: "On-site", industry: "Energy", experienceLevel: "Senior", experienceMin: 8, experienceMax: 15, requiredEducation: "Master's", requiredSkills: ["Financial Reporting", "Budgeting", "SAP", "Auditing", "IFRS"], description: "<p>Oversee all financial operations for the company. Manage financial reporting, budgeting, internal audits, and compliance. Report directly to the CFO.</p>", status: "active", employerId: employerIds[3] || null },
    { title: "DevOps Engineer", company: "MediLink Health", location: "Islamabad", salaryMin: 200000, salaryMax: 380000, jobType: "Full-time", workMode: "Remote", industry: "Healthcare Technology", experienceLevel: "Mid-level", experienceMin: 3, experienceMax: 6, requiredEducation: "Bachelor's", requiredSkills: ["AWS", "Docker", "Kubernetes", "Terraform", "CI/CD", "Linux Administration"], description: "<p>Manage cloud infrastructure for our HIPAA-compliant health platform. Build scalable, secure infrastructure on AWS with automated deployments.</p>", status: "active", employerId: employerIds[4] || null },
  ];

  let count = 0;
  for (const job of jobs) {
    const existing = await db.select({ id: publishedJobsTable.id }).from(publishedJobsTable).where(eq(publishedJobsTable.title, job.title));
    if (existing.length > 0) continue;
    await db.insert(publishedJobsTable).values({
      ...job,
      numberOfPositions: Math.floor(Math.random() * 3) + 1,
      postedBy: "Admin",
    });
    count++;
  }
  console.log(`  ✓ ${count} new jobs seeded`);
}

async function seedRequirements(employerIds: number[]) {
  console.log("Seeding employer requirements...");
  const requirements = [
    { employerId: employerIds[0], companyName: "TechVista Solutions", contactPerson: "Ali Raza", contactEmail: "ali.raza@techvista.pk", contactPhone: "0321-1111222", jobTitle: "Angular Developer", numberOfPositions: 2, jobType: "Full-time", workMode: "Hybrid", location: "Islamabad", experienceMin: 3, experienceMax: 5, requiredEducation: "Bachelor's", requiredSkills: ["Angular", "TypeScript", "RxJS"], salaryMin: 180000, salaryMax: 300000, jobDescription: "Need Angular developers for a government portal project.", status: "submitted" },
    { employerId: employerIds[2], companyName: "PayFast Technologies", contactPerson: "Omar Farooq", contactEmail: "omar@payfast.pk", contactPhone: "0345-5556666", jobTitle: "Blockchain Developer", numberOfPositions: 1, jobType: "Full-time", workMode: "Remote", location: "Karachi", experienceMin: 4, experienceMax: 7, requiredEducation: "Bachelor's", requiredSkills: ["Solidity", "Web3.js", "Ethereum", "Node.js"], salaryMin: 400000, salaryMax: 600000, jobDescription: "Building crypto payment integration for our platform.", status: "in_review" },
    { employerId: employerIds[4], companyName: "MediLink Health", contactPerson: "Aamir Hussain", contactEmail: "aamir@medilink.pk", contactPhone: "0333-9990000", jobTitle: "Backend Python Developer", numberOfPositions: 3, jobType: "Full-time", workMode: "Hybrid", location: "Islamabad", experienceMin: 2, experienceMax: 5, requiredEducation: "Bachelor's", requiredSkills: ["Python", "Django", "PostgreSQL", "REST APIs"], salaryMin: 150000, salaryMax: 280000, jobDescription: "Developing backend services for our telemedicine platform.", status: "submitted" },
    { employerId: employerIds[5], companyName: "BuildPro Construction", contactPerson: "Maryam Khan", contactEmail: "maryam@buildpro.pk", contactPhone: "0302-1112233", jobTitle: "Safety Engineer", numberOfPositions: 2, jobType: "Full-time", workMode: "On-site", location: "Rawalpindi", experienceMin: 3, experienceMax: 6, requiredEducation: "Bachelor's", requiredSkills: ["Safety Management", "OSHA", "Risk Assessment"], salaryMin: 120000, salaryMax: 200000, jobDescription: "Need safety engineers for our construction sites in Islamabad/Rawalpindi.", status: "approved" },
  ];

  let count = 0;
  for (const req of requirements) {
    const existing = await db.select({ id: employerRequirementsTable.id }).from(employerRequirementsTable).where(eq(employerRequirementsTable.jobTitle, req.jobTitle));
    if (existing.length > 0) continue;
    await db.insert(employerRequirementsTable).values(req);
    count++;
  }
  console.log(`  ✓ ${count} requirements seeded`);
}

async function seedApplications(candidateIds: number[]) {
  console.log("Seeding job applications...");
  const allJobs = await db.select({ id: publishedJobsTable.id, title: publishedJobsTable.title }).from(publishedJobsTable).where(eq(publishedJobsTable.status, "active"));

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
    { candidateIdx: 8, jobIdx: 5, status: "applied" },
  ];

  let count = 0;
  for (const app of applications) {
    const candId = candidateIds[app.candidateIdx];
    const job = allJobs[app.jobIdx % allJobs.length];
    if (!candId || !job) continue;

    const existing = await db.select({ id: jobApplicationsTable.id }).from(jobApplicationsTable)
      .where(sql`${jobApplicationsTable.candidateId} = ${candId} AND ${jobApplicationsTable.jobId} = ${job.id}`);
    if (existing.length > 0) continue;

    await db.insert(jobApplicationsTable).values({
      candidateId: candId,
      jobId: job.id,
      status: app.status,
    });
    count++;
  }
  console.log(`  ✓ ${count} applications seeded`);
}

async function seedNotifications(candidateIds: number[]) {
  console.log("Seeding notifications...");
  const notifs = [
    { candidateId: candidateIds[0], type: "success", title: "Application Shortlisted", message: "Your application for Senior Full-Stack Developer has been shortlisted!" },
    { candidateId: candidateIds[0], type: "info", title: "Profile Viewed", message: "Your profile was viewed by TechVista Solutions recruiter." },
    { candidateId: candidateIds[1], type: "info", title: "Interview Scheduled", message: "Your interview for DevOps Engineer at MediLink Health has been scheduled for next week." },
    { candidateId: candidateIds[2], type: "success", title: "Application Received", message: "Your application for EdTech Product Designer at EduVault has been received." },
    { candidateId: candidateIds[5], type: "success", title: "Job Offer!", message: "Congratulations! You've received an offer for Machine Learning Engineer at MediLink Health." },
  ];

  for (const n of notifs) {
    if (!n.candidateId) continue;
    await db.insert(notificationsTable).values(n);
  }
  console.log(`  ✓ ${notifs.length} notifications seeded`);
}

async function main() {
  console.log("\n🌱 GetHired360 Database Seeder\n" + "═".repeat(40));

  await seedSkillCategories();
  const candidateIds = await seedCandidates();
  const employerIds = await seedEmployers();
  await seedJobs(employerIds);
  await seedRequirements(employerIds);
  await seedApplications(candidateIds);
  await seedNotifications(candidateIds);

  console.log("\n" + "═".repeat(40));
  console.log("✅ Database seeding complete!");
  console.log("\nDemo credentials:");
  console.log("  Admin: admin@gethired360.com / admin123");
  console.log("  Candidate (any): password123");
  console.log("  Employer (any new): employer123");
  process.exit(0);
}

main().catch(e => { console.error("Seed failed:", e); process.exit(1); });
