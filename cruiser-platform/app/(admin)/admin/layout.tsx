import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { eq, sql } from 'drizzle-orm'
import { auth } from '@/auth'
import { AdminSidebar } from '@/components/admin/AdminSidebar'
import { getDb } from '@/lib/db/index'
import { orders } from '@/lib/db/schema'

export const metadata: Metadata = {
  title: { template: '%s | Admin — CRUISER', default: 'Dashboard | Admin — CRUISER' },
  robots: { index: false, follow: false },
}

async function getPendingCount() {
  try {
    const db = await getDb()
    const [row] = await db.select({ count: sql<number>`count(*)` }).from(orders).where(eq(orders.status, 'pending'))
    return Number(row?.count ?? 0)
  } catch {
    return 0
  }
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()

  if (!session?.user || !['admin', 'superadmin'].includes(session.user.role)) {
    redirect('/login?callbackUrl=/admin')
  }

  const pendingCount = await getPendingCount()

  return (
    <div className="admin-scope min-h-screen bg-obsidian-2">
      <div className="lg:pl-64">
        <AdminSidebar
          pendingCount={pendingCount}
          user={{ name: session.user.name, email: session.user.email }}
        />
        <main className="mx-auto w-full max-w-[1400px] p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  )
}
