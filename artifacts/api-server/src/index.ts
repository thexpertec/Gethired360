import app from "./app";
import { db } from "@workspace/db";
import { adminUsersTable } from "@workspace/db";
import bcrypt from "bcryptjs";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

async function seedAdminUsers() {
  try {
    const existing = await db.select().from(adminUsersTable);
    if (existing.length > 0) return;
    const hash = await bcrypt.hash("admin123", 10);
    await db.insert(adminUsersTable).values([
      { fullName: "Admin User", email: "admin@gethired360.com", passwordHash: hash, role: "admin" },
      { fullName: "Zain Ahmed", email: "zain@gethired360.com", passwordHash: hash, role: "recruiter" },
      { fullName: "Hira Khan", email: "hira@gethired360.com", passwordHash: hash, role: "recruiter" },
    ]);
    console.log("Seeded default admin users");
  } catch (e) {
    console.error("Admin seed error:", e);
  }
}

app.listen(port, async () => {
  console.log(`Server listening on port ${port}`);
  await seedAdminUsers();
});
