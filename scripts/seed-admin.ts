/**
 * Test admin account for trying the admin pages. Re-running resets its password.
 * Usage: npm run seed:admin   →   admin@nihongo.quest / sakura-admin
 * For real use, promote your own account instead (npm run user:role -- <email> ADMIN) and don't seed this one.
 */
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const EMAIL = "admin@nihongo.quest";
const PASSWORD = process.env.ADMIN_PASSWORD || "sakura-admin"; // set ADMIN_PASSWORD for a deployed database

async function main() {
  const password = await bcrypt.hash(PASSWORD, 10);
  await prisma.user.upsert({
    where: { email: EMAIL },
    update: { password, role: "ADMIN", disabled: false },
    create: { name: "Admin", email: EMAIL, password, role: "ADMIN", gender: "other" },
  });
  console.log(`Admin account ready: ${EMAIL} / ${PASSWORD}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
