import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { adminConfigured, isAdmin } from "@/lib/auth";
import { listProducts } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Hirfa Admin", robots: { index: false, follow: false } };

export default async function AdminPage() {
  if (!adminConfigured()) {
    return (
      <main className="mx-auto grid min-h-screen max-w-xl place-items-center px-4">
        <div className="border border-line bg-panel p-8">
          <h1 className="font-display text-2xl font-bold">Admin is not set up</h1>
          <p className="mt-3 text-[#b6c6e2]">
            Create a file named <code className="font-mono text-neon">.env.local</code> next to package.json with these two lines, then restart the dev server:
          </p>
          <pre className="mt-4 overflow-x-auto border border-line bg-bg p-4 font-mono text-sm text-neon">
{`ADMIN_PASSWORD=choose-a-long-password
SESSION_SECRET=paste-32-random-characters-here`}
          </pre>
          <p className="mt-3 text-sm text-muted">
            Generate the secret with <code className="font-mono">openssl rand -hex 32</code>.
          </p>
        </div>
      </main>
    );
  }

  if (!(await isAdmin())) return <AdminLogin />;

  const products = await listProducts();
  return <AdminDashboard initialProducts={products} />;
}
