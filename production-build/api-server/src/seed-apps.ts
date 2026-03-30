import { db } from "../../../db/index";
import { jobApplicationsTable, publishedJobsTable, candidateProfilesTable } from "../../../db/index";

async function seed() {
  const jobs = await db.select().from(publishedJobsTable);
  const candidates = await db.select().from(candidateProfilesTable);
  const existingApps = await db.select().from(jobApplicationsTable);
  console.log("Jobs:", jobs.length, "Candidates:", candidates.length, "Apps:", existingApps.length);

  if (existingApps.length === 0 && jobs.length > 0 && candidates.length > 0) {
    const statuses = ["applied", "screening", "shortlisted", "interview", "offered", "hired", "rejected"];
    const vals: any[] = [];
    for (const job of jobs.slice(0, 5)) {
      for (const c of candidates.slice(0, Math.min(candidates.length, 4))) {
        vals.push({ jobId: job.id, candidateId: c.id, status: statuses[Math.floor(Math.random() * statuses.length)] });
      }
    }
    await db.insert(jobApplicationsTable).values(vals);
    console.log("Seeded", vals.length, "applications");
  } else {
    console.log("Applications already exist or no jobs/candidates, skipping");
  }

  process.exit(0);
}

seed().catch(e => { console.error(e); process.exit(1); });
