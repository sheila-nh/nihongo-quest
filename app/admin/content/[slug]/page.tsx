import { Suspense } from "react";
import AdminPatternEditor from "@/components/admin/AdminPatternEditor";

// The slug is only known at request time: useParams() suspends during prerendering, so it needs a boundary
export default function AdminPatternPage() {
  return (
    <Suspense fallback={<p className="text-[var(--muted)]">Loading…</p>}>
      <AdminPatternEditor />
    </Suspense>
  );
}
