import { db, masterSkillCategoriesTable, masterSkillSubcategoriesTable, masterSkillsTable } from "./src/index";

const SKILL_DATABASE: Record<string, Record<string, string[]>> = {
  "IT & Software": {
    "Frontend Development": ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Angular", "Vue.js", "Next.js", "Svelte", "Tailwind CSS", "Bootstrap", "SASS/SCSS", "jQuery", "Redux", "Webpack", "Vite"],
    "Backend Development": ["Node.js", "Express.js", "Python", "Django", "Flask", "Java", "Spring Boot", "PHP", "Laravel", "Ruby on Rails", "Go", "Rust", "C#", ".NET", "GraphQL", "REST API"],
    "Mobile Development": ["React Native", "Flutter", "Swift", "Kotlin", "Dart", "Ionic", "Xamarin", "Objective-C", "Android SDK", "iOS Development"],
    "Database & Storage": ["PostgreSQL", "MySQL", "MongoDB", "Redis", "Firebase", "SQLite", "Oracle", "SQL Server", "DynamoDB", "Elasticsearch", "Cassandra"],
    "Cloud & DevOps": ["AWS", "Azure", "Google Cloud", "Docker", "Kubernetes", "CI/CD", "Jenkins", "Terraform", "Ansible", "Linux", "Nginx", "Apache", "GitHub Actions", "GitLab CI"],
    "Quality Assurance": ["Selenium", "Cypress", "Jest", "Mocha", "Playwright", "Appium", "JUnit", "TestNG", "Postman", "Load Testing", "Manual Testing"],
    "Cybersecurity": ["Network Security", "Penetration Testing", "SIEM", "Firewall Management", "Ethical Hacking", "SOC", "Vulnerability Assessment", "ISO 27001", "OWASP"],
    "ERP & CRM": ["SAP", "Oracle ERP", "Salesforce", "HubSpot", "Zoho CRM", "Microsoft Dynamics", "Odoo", "NetSuite"],
  },
  "Data & Analytics": {
    "Data Science": ["Machine Learning", "Deep Learning", "TensorFlow", "PyTorch", "Pandas", "NumPy", "Scikit-learn", "NLP", "Computer Vision", "Data Analysis", "R", "Jupyter"],
    "Business Intelligence": ["Power BI", "Tableau", "Looker", "Google Data Studio", "QlikView", "SSRS", "Crystal Reports", "Data Warehousing"],
    "Big Data": ["Hadoop", "Spark", "Kafka", "Hive", "Airflow", "Databricks", "Snowflake", "ETL Pipelines"],
  },
  "Design & Creative": {
    "UI/UX Design": ["Figma", "Adobe XD", "Sketch", "InVision", "Wireframing", "Prototyping", "User Research", "Responsive Design", "Accessibility", "Design Systems"],
    "Graphic Design": ["Photoshop", "Illustrator", "InDesign", "Canva", "CorelDRAW", "Brand Identity", "Typography", "Print Design"],
    "Motion & Video": ["After Effects", "Premiere Pro", "DaVinci Resolve", "Final Cut Pro", "Blender", "Cinema 4D", "Motion Graphics", "Video Editing"],
    "3D & Animation": ["3ds Max", "Maya", "Blender 3D", "ZBrush", "Unity 3D", "Unreal Engine", "AR/VR Design"],
  },
  "Accounting & Audit": {
    "Financial Accounting": ["General Ledger", "Accounts Payable", "Accounts Receivable", "Financial Statements", "GAAP", "IFRS", "QuickBooks", "Xero", "Tally"],
    "Auditing": ["Internal Audit", "External Audit", "Risk Assessment", "Compliance Audit", "SOX Compliance", "Forensic Accounting"],
    "Taxation": ["Income Tax", "Sales Tax", "Corporate Tax", "Tax Planning", "FBR Filing", "GST", "Tax Advisory"],
    "Cost & Management": ["Cost Accounting", "Budgeting", "Variance Analysis", "Management Reporting", "ABC Costing"],
  },
  "Marketing & Sales": {
    "Digital Marketing": ["SEO", "SEM", "Google Ads", "Facebook Ads", "Social Media Marketing", "Email Marketing", "Content Marketing", "Analytics", "Marketing Automation"],
    "Sales": ["B2B Sales", "B2C Sales", "Lead Generation", "CRM Management", "Account Management", "Sales Strategy", "Cold Calling", "Negotiation"],
    "Brand & Content": ["Brand Strategy", "Copywriting", "Content Writing", "Blogging", "PR & Communications", "Influencer Marketing"],
  },
  "Human Resources": {
    "Recruitment & Talent": ["Talent Acquisition", "Headhunting", "Employer Branding", "ATS Management", "Interview Skills", "Campus Recruitment"],
    "HR Operations": ["Payroll Management", "Employee Relations", "HRIS", "Performance Management", "Compensation & Benefits", "HR Policies", "Labor Law"],
    "Training & Development": ["Learning & Development", "Training Facilitation", "Onboarding", "Organizational Development", "Succession Planning"],
  },
  "Finance & Banking": {
    "Corporate Finance": ["Financial Modeling", "Valuation", "M&A", "Investment Banking", "Capital Markets", "Equity Research"],
    "Banking Operations": ["Credit Analysis", "Risk Management", "KYC/AML", "Trade Finance", "Treasury Management", "Loan Processing"],
    "Insurance": ["Underwriting", "Claims Management", "Actuarial Science", "Reinsurance", "Policy Administration"],
  },
  "Engineering": {
    "Civil Engineering": ["AutoCAD", "Revit", "Structural Analysis", "Surveying", "Project Estimation", "Construction Management"],
    "Electrical Engineering": ["PLC Programming", "SCADA", "Circuit Design", "Power Systems", "PCB Design", "Embedded Systems"],
    "Mechanical Engineering": ["SolidWorks", "CATIA", "ANSYS", "HVAC", "Thermodynamics", "CNC Programming"],
    "Chemical Engineering": ["Process Design", "Quality Control", "GMP", "Petrochemicals", "Environmental Engineering"],
  },
  "Healthcare & Medical": {
    "Clinical": ["Patient Care", "Diagnostics", "Surgery", "Emergency Medicine", "Pharmacy", "Lab Testing", "Radiology"],
    "Healthcare IT": ["EMR/EHR Systems", "Medical Coding", "HIPAA Compliance", "Telemedicine", "Health Informatics"],
    "Nursing & Support": ["Nursing Care", "ICU Management", "Geriatric Care", "Physiotherapy", "Nutrition & Dietetics"],
  },
  "Education & Training": {
    "Teaching": ["Curriculum Design", "Lesson Planning", "Classroom Management", "E-Learning", "Assessment Design", "Special Education"],
    "Research": ["Academic Research", "Grant Writing", "Peer Review", "Data Collection", "Scientific Writing"],
  },
  "Legal & Compliance": {
    "Legal Practice": ["Corporate Law", "Contract Drafting", "Litigation", "Intellectual Property", "Labor Law", "Regulatory Compliance"],
    "Compliance & Risk": ["Risk Assessment", "Anti-Money Laundering", "Data Privacy", "GDPR", "Internal Controls"],
  },
  "Supply Chain & Logistics": {
    "Supply Chain": ["Procurement", "Vendor Management", "Inventory Management", "Demand Planning", "SAP MM"],
    "Logistics": ["Warehouse Management", "Fleet Management", "Import/Export", "Last Mile Delivery", "Freight Forwarding"],
  },
  "Management & Leadership": {
    "Project Management": ["Agile", "Scrum", "Kanban", "Jira", "Trello", "Asana", "Confluence", "Risk Management", "Stakeholder Management", "PMP", "PRINCE2"],
    "General Management": ["Strategic Planning", "Operations Management", "Business Development", "P&L Management", "KPI Tracking"],
    "Soft Skills": ["Communication", "Leadership", "Teamwork", "Problem Solving", "Critical Thinking", "Time Management", "Adaptability", "Creativity", "Negotiation", "Presentation Skills", "Conflict Resolution"],
  },
};

async function seed() {
  console.log("Seeding master skills database...");

  const existingCats = await db.select().from(masterSkillCategoriesTable);
  if (existingCats.length > 0) {
    console.log(`Already seeded (${existingCats.length} categories exist). Skipping.`);
    process.exit(0);
  }

  let totalSkills = 0;

  for (const [catName, subcats] of Object.entries(SKILL_DATABASE)) {
    const [cat] = await db.insert(masterSkillCategoriesTable).values({ name: catName }).returning();
    console.log(`  Category: ${catName} (id=${cat.id})`);

    for (const [subName, skills] of Object.entries(subcats)) {
      const [sub] = await db.insert(masterSkillSubcategoriesTable).values({ categoryId: cat.id, name: subName }).returning();

      const skillRows = skills.map(s => ({ categoryId: cat.id, subcategoryId: sub.id, name: s }));
      await db.insert(masterSkillsTable).values(skillRows);
      totalSkills += skills.length;
      console.log(`    Subcategory: ${subName} (${skills.length} skills)`);
    }
  }

  console.log(`\nDone! Seeded ${Object.keys(SKILL_DATABASE).length} categories, ${totalSkills} skills total.`);
  process.exit(0);
}

seed().catch(e => { console.error(e); process.exit(1); });
