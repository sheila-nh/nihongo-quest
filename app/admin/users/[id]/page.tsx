import { Suspense } from "react";
import AdminUserDetail from "@/components/admin/AdminUserDetail";

// The user id is only known at request time: useParams() suspends during prerendering, so it needs a boundary
export default function AdminUserPage() {
  return (
    <Suspense fallback={<p className="text-[var(--muted)]">Loading…</p>}>
      <AdminUserDetail />
    </Suspense>
  );
}
