import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { reviewApplication, markApplicationCompleted } from "@/app/actions/admin";
import Link from "next/link";
import { ShieldCheck, Receipt } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  const activeTab = tab === "history" ? "history" : "active";

  const [applications, activeCount, historyCount] = await Promise.all([
    prisma.registration.findMany({
      where: {
        status:
          activeTab === "history"
            ? { in: ["COMPLETED", "REJECTED", "CANCELLED"] }
            : { in: ["PENDING_REVIEW", "CONFIRMED"] },
      },
      include: {
        user: {
          include: { studentProfile: true },
        },
        workshop: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.registration.count({
      where: { status: { in: ["PENDING_REVIEW", "CONFIRMED"] } },
    }),
    prisma.registration.count({
      where: { status: { in: ["COMPLETED", "REJECTED", "CANCELLED"] } },
    }),
  ]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Manage Registrations & Receipts</h1>
          <p className="text-slate-500 mt-2">
            Inspect verified Razorpay receipts, approve pending submissions, and issue completion certificates.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl border border-slate-200">
          <Link
            href="/admin/applications?tab=active"
            className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
              activeTab === "active"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Active ({activeCount})
          </Link>
          <Link
            href="/admin/applications?tab=history"
            className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
              activeTab === "history"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Completed & History ({historyCount})
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 font-medium">Student</th>
              <th className="px-6 py-4 font-medium">Workshop</th>
              <th className="px-6 py-4 font-medium">Status</th>
              <th className="px-6 py-4 font-medium">Verified Payment Receipt</th>
              <th className="px-6 py-4 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {applications.map((app) => {
              const isFree = app.workshop.price === 0 || app.paymentUtr === "FREE";
              return (
                <tr key={app.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4">
                    <div className="font-medium text-slate-900">
                      {app.user.studentProfile?.fullName || app.user.email}
                    </div>
                    <div className="text-slate-500 text-xs">{app.user.email}</div>
                    <div className="text-slate-400 text-xs">
                      Cert Name: {app.certificateName || "Default"}
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <div className="text-slate-800 font-medium">{app.workshop.title}</div>
                    <div className="text-xs text-slate-500">
                      {isFree ? "FREE" : `₹${app.workshop.price.toFixed(2)} INR`}
                    </div>
                  </td>

                  <td className="px-6 py-4 font-mono">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        app.status === "CONFIRMED" || app.status === "COMPLETED"
                          ? "bg-emerald-100 text-emerald-700"
                          : app.status === "REJECTED" || app.status === "CANCELLED"
                          ? "bg-rose-100 text-rose-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {app.status}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    {app.razorpayPaymentId ? (
                      <div className="space-y-1">
                        <div className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Razorpay Verified</span>
                        </div>
                        <div className="text-xs font-mono text-slate-700">
                          Pay ID: <span className="font-semibold">{app.razorpayPaymentId}</span>
                        </div>
                        {app.razorpayOrderId && (
                          <div className="text-[11px] font-mono text-slate-500">
                            Order: {app.razorpayOrderId}
                          </div>
                        )}
                        <Link
                          href={`/student/receipt/${app.id}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline pt-0.5"
                        >
                          <Receipt className="w-3.5 h-3.5" />
                          <span>Open Receipt (REC-{app.id.slice(0, 8).toUpperCase()})</span>
                        </Link>
                      </div>
                    ) : isFree ? (
                      <div className="space-y-1">
                        <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                          Free Enrollment
                        </span>
                        <div>
                          <Link
                            href={`/student/receipt/${app.id}`}
                            target="_blank"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                          >
                            <Receipt className="w-3.5 h-3.5" />
                            <span>Receipt</span>
                          </Link>
                        </div>
                      </div>
                    ) : app.paymentScreenshotUrl ? (
                      <div className="space-y-1">
                        <a
                          href={app.paymentScreenshotUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline font-medium block text-xs"
                        >
                          View Screenshot
                        </a>
                        {app.paymentUtr && (
                          <div className="text-xs font-mono text-slate-500">UTR: {app.paymentUtr}</div>
                        )}
                      </div>
                    ) : (
                      <span className="text-slate-400 text-xs">No Payment Proof</span>
                    )}
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-2">
                      {app.status === "PENDING_REVIEW" && (
                        <>
                          <form action={reviewApplication}>
                            <input type="hidden" name="registrationId" value={app.id} />
                            <input type="hidden" name="action" value="APPROVE" />
                            <Button type="submit" size="sm" className="bg-green-600 hover:bg-green-700">
                              Approve
                            </Button>
                          </form>
                          <form action={reviewApplication}>
                            <input type="hidden" name="registrationId" value={app.id} />
                            <input type="hidden" name="action" value="REJECT" />
                            <Button type="submit" size="sm" variant="destructive">
                              Reject
                            </Button>
                          </form>
                        </>
                      )}
                      {app.status === "CONFIRMED" && (
                        <form action={markApplicationCompleted}>
                          <input type="hidden" name="registrationId" value={app.id} />
                          <Button type="submit" size="sm" className="bg-blue-600 hover:bg-blue-700">
                            Mark Completed (Issue Cert)
                          </Button>
                        </form>
                      )}
                      {app.status === "COMPLETED" && (
                        <Link href={`/verify/SRK-${app.id}`} target="_blank">
                          <Button size="sm" variant="outline">
                            View Certificate
                          </Button>
                        </Link>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            {applications.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                  {activeTab === "active"
                    ? "No active registrations. You are all caught up!"
                    : "No completed or archived registrations yet."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
