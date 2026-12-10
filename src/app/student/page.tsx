import Link from "next/link";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { logout } from "@/app/actions/auth";
import { Receipt, ShieldCheck, CheckCircle2, Clock } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function StudentDashboardPage() {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/login');
  }

  const dbUser = await prisma.user.findUnique({
    where: { supabaseAuthId: user.id },
    include: {
      studentProfile: true,
      registrations: {
        include: {
          workshop: true
        },
        orderBy: { createdAt: 'desc' }
      }
    }
  });

  if (!dbUser || !dbUser.studentProfile) {
    redirect('/student/setup');
  }

  const { studentProfile, registrations } = dbUser;
  const activeRegistrations = registrations.filter(r => r.status !== 'COMPLETED' && r.status !== 'REJECTED');
  const completedRegistrations = registrations.filter(r => r.status === 'COMPLETED');

  return (
    <div className="bg-slate-50 min-h-screen pb-24">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 py-8">
        <div className="container mx-auto px-4 max-w-6xl flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Welcome, {studentProfile.fullName.split(' ')[0]}</h1>
            <p className="text-slate-500">{studentProfile.college} • {studentProfile.department}</p>
          </div>
          <form action={logout}>
            <Button variant="outline" type="submit">Sign Out</Button>
          </form>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 mt-8 max-w-6xl space-y-8">
        
        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-4">Your Registrations & Verified Receipts</h2>
          {activeRegistrations.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeRegistrations.map(reg => {
                const isConfirmed = reg.status === 'CONFIRMED';
                const isFree = reg.workshop.price === 0 || reg.paymentUtr === 'FREE';
                return (
                  <div key={reg.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-4">
                        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                          isConfirmed
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}>
                          {isConfirmed ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                          {reg.status}
                        </span>
                        <span className="text-xs font-mono font-medium text-slate-500">
                          REC-{reg.id.slice(0, 8).toUpperCase()}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-slate-900 mb-2">{reg.workshop.title}</h3>
                      <div className="text-sm text-slate-600 space-y-1 mb-4">
                        <div><strong>Date:</strong> {new Date(reg.workshop.date).toLocaleDateString()}</div>
                        <div><strong>Time:</strong> {reg.workshop.startTime}</div>
                        <div><strong>Mode / Location:</strong> {reg.workshop.mode} • {reg.workshop.location}</div>
                      </div>

                      {/* Verified Payment Summary Box */}
                      <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 mb-4 text-xs space-y-1">
                        <div className="flex items-center justify-between font-semibold text-slate-800">
                          <span>Payment</span>
                          <span>{isFree ? 'FREE' : `₹${reg.workshop.price.toFixed(2)}`}</span>
                        </div>
                        {reg.razorpayPaymentId ? (
                          <div className="flex items-center justify-between text-emerald-700 font-mono text-[11px]">
                            <span className="inline-flex items-center gap-1">
                              <ShieldCheck className="w-3 h-3" /> Razorpay ID
                            </span>
                            <span className="truncate max-w-[140px]">{reg.razorpayPaymentId}</span>
                          </div>
                        ) : reg.paymentUtr ? (
                          <div className="flex items-center justify-between text-slate-600 font-mono text-[11px]">
                            <span>UTR</span>
                            <span>{reg.paymentUtr}</span>
                          </div>
                        ) : null}
                      </div>
                    </div>

                    <div className="space-y-2 pt-2">
                      {isConfirmed && (
                        <Link href={`/student/receipt/${reg.id}`} className="block">
                          <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
                            <Receipt className="w-4 h-4 mr-2" />
                            View Verified Receipt
                          </Button>
                        </Link>
                      )}
                      <Link href={`/workshops/${reg.workshop.slug}`} className="block">
                        <Button variant="outline" className="w-full">View Workshop Details</Button>
                      </Link>
                      <Link href="/student/certificate/demo" target="_blank" className="block">
                        <Button variant="ghost" className="w-full text-blue-600 hover:text-blue-700 hover:bg-blue-50 text-xs">
                          Preview Sample Certificate
                        </Button>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
              <h3 className="text-lg font-medium text-slate-900 mb-2">No upcoming workshops</h3>
              <p className="text-slate-500 mb-4">You haven't registered for any upcoming workshops yet.</p>
              <Link href="/workshops">
                <Button>Browse Workshops</Button>
              </Link>
            </div>
          )}
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-4">Completed Workshops & Certificates</h2>
          {completedRegistrations.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {completedRegistrations.map(reg => (
                <div key={reg.id} className="bg-white rounded-xl shadow-sm border border-green-200 p-6 flex flex-col items-center text-center justify-between">
                  <div className="w-full">
                    <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 mb-1">{reg.workshop.title}</h3>
                    <p className="text-sm text-slate-500 mb-4">Completed on {new Date(reg.workshop.date).toLocaleDateString()}</p>
                    {reg.razorpayPaymentId && (
                      <div className="text-[11px] font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-md px-2.5 py-1 mb-4">
                        Paid ₹{reg.workshop.price.toFixed(2)} • {reg.razorpayPaymentId}
                      </div>
                    )}
                  </div>
                  <div className="w-full space-y-2 mt-2">
                    <Link href={`/verify/SRK-${reg.id}`} target="_blank" className="block">
                      <Button className="w-full bg-slate-900 hover:bg-slate-800">
                        View Official Certificate
                      </Button>
                    </Link>
                    <Link href={`/student/receipt/${reg.id}`} className="block">
                      <Button variant="outline" className="w-full">
                        <Receipt className="w-4 h-4 mr-2" />
                        View Payment Receipt
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-500">
              No certificates available. Complete a workshop to earn your first certificate!
            </div>
          )}
        </section>

      </main>
    </div>
  );
}
