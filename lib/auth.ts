import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";

export const { handlers, signIn, signOut, auth } = NextAuth({
  session: { strategy: "jwt" },
  providers: [
    Credentials({
      credentials: { email: { label: "Email" }, password: { label: "Password", type: "password" } },
      async authorize(credentials) {
        const email = String(credentials?.email ?? "").trim().toLowerCase();
        const password = String(credentials?.password ?? "");
        if (!email || !password) return null;
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user || user.disabled || !(await bcrypt.compare(password, user.password))) return null;
        return { id: user.id, name: user.name, email: user.email, role: user.role };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: string }).role;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        Object.assign(session.user, { id: token.id as string, role: token.role as string });
      }
      return session;
    },
  },
  pages: { signIn: "/login" },
});

/** The session's user id (no database check) */
async function sessionUserId(): Promise<string | null> {
  const session = await auth();
  return (session?.user as { id?: string } | undefined)?.id ?? null;
}

/**
 * For API routes: the signed-in user's id, or null. Checked against the database on every request, so an account
 * an admin deactivates or deletes loses access straight away (the JWT alone would stay valid until it expires).
 */
export async function currentUserId(): Promise<string | null> {
  const id = await sessionUserId();
  if (!id) return null;
  const user = await prisma.user.findUnique({ where: { id }, select: { disabled: true } });
  return user && !user.disabled ? id : null;
}

/**
 * For admin API routes: the signed-in admin's id, or null. The role is read from the database (not the JWT), so
 * promoting or demoting someone takes effect immediately.
 */
export async function currentAdminId(): Promise<string | null> {
  const id = await sessionUserId();
  if (!id) return null;
  const user = await prisma.user.findUnique({ where: { id }, select: { role: true, disabled: true } });
  return user && !user.disabled && user.role === "ADMIN" ? id : null;
}

export const unauthorized = () => Response.json({ error: "Please sign in." }, { status: 401 });
export const forbidden = () => Response.json({ error: "Admins only." }, { status: 403 });
