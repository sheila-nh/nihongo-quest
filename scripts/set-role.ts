/**
 * Promote or demote an account from the command line (the first admin can't be made in the app).
 * Usage: npm run user:role -- <email> ADMIN|LEARNER
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const [email, role] = process.argv.slice(2);

async function main() {
  if (!email || (role !== "ADMIN" && role !== "LEARNER")) {
    console.error("Usage: npm run user:role -- <email> ADMIN|LEARNER");
    process.exit(1);
  }
  const user = await prisma.user.update({ where: { email: email.trim().toLowerCase() }, data: { role, disabled: false } }).catch(() => null);
  if (!user) {
    console.error(`No account with email ${email}`);
    process.exit(1);
  }
  console.log(`${user.email} is now ${role}.`);
}

main().finally(() => prisma.$disconnect());
