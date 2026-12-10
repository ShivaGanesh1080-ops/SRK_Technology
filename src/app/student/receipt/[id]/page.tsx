import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, CheckCircle2, ArrowLeft, Calendar, MapPin, CreditCard, Clock } from "lucide-react";
import { PrintButton } from "@/components/PrintButton";

export const dynamic = "force-dynamic";

export default async function PaymentReceiptPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?redirectTo=/student/receipt/${id}`);
  }

  const dbUser = await prisma.user.findUnique({ where: { supabaseAuthId: user.id } });
  if (!dbUser) {
    redirect("/login");
  }

  const registration = await prisma.registration.findUnique({
    where: { id },
    include: {
      workshop: true,
      user: {
        include: { studentProfile: true }
      }
    }
  });

  if (!registration) {
    notFound();
  }

  const isAdmin = dbUser.role === "SUPER_ADMIN" || dbUser.role === "MINOR_ADMIN";
  if (registration.userId !== dbUser.id && !isAdmin) {
    notFound();
  }

  const receiptNumber = `REC-${registration.id.slice(0, 8).toUpperCase()}`;
  const isPaidRazorpay = Boolean(registration.razorpayPaymentId);
  const isFree = registration.workshop.price === 0 || registration.paymentUtr === "FREE";
  const isVerified = registration.status === "CONFIRMED" || registration.status === "COMPLETED";

  const studentName =
    registration.certificateName ||
    registration.user.studentProfile?.fullName ||
    registration.user.email;

  const formattedPaidAt = new Date(registration.updatedAt).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "long",
    timeStyle: "short",
  });

  const paymentMethodLabel = isPaidRazorpay
    ? "Razorpay Verified Checkout"
    : isFree
    ? "Free Enrollment"
    : registration.paymentUtr
    ? `Manual UPI (UTR: ${registration.paymentUtr})`
    : "Online Payment";

  return (
    <div className="min-h-screen bg-slate-100 py-10 px-4 print:bg-white print:p-0">
      {/* Top Action Bar */}
      <div className="max-w-3xl mx-auto mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href={isAdmin && registration.userId !== dbUser.id ? "/admin/applications" : "/student"}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900 bg-white px-4 py-2 rounded-lg border border-slate-200 shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{isAdmin && registration.userId !== dbUser.id ? "Back to Applications" : "Back to Dashboard"}</span>
        </Link>
        <PrintButton />
      </div>

      {/* Printable Receipt Document */}
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden print:shadow-none print:border-slate-300 print:rounded-none">
        {/* Top Accent Strip */}
        <div className="h-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500" />

        {/* Receipt Header */}
        <div className="p-8 sm:p-10 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-6 bg-slate-50/70">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <span className="text-2xl font-black tracking-tighter bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                SRK TECHNOLOGY
              </span>
            </div>
            <p className="text-xs text-slate-500 font-mono">srktechnology.in • srktechnology3527@gmail.com</p>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mt-3">
              Official Payment Receipt
            </h1>
          </div>

          <div className="sm:text-right space-y-1.5">
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                isVerified
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-amber-50 text-amber-700 border-amber-200"
              }`}
            >
              {isVerified ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
              <span>{isVerified ? "VERIFIED & CONFIRMED" : registration.status}</span>
            </div>
            <div className="text-xs font-mono text-slate-500">
              Receipt #: <span className="font-bold text-slate-900">{receiptNumber}</span>
            </div>
            <div className="text-xs text-slate-500">Issued: {formattedPaidAt} IST</div>
          </div>
        </div>

        {/* Body */}
        <div className="p-8 sm:p-10 space-y-8">
          {/* Student & Workshop Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
              <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400">
                Billed To / Attendee
              </div>
              <div className="font-bold text-slate-900 text-base">{studentName}</div>
              <div className="text-xs text-slate-600">{registration.user.email}</div>
              {registration.user.studentProfile && (
                <div className="text-xs text-slate-600 pt-1 space-y-0.5">
                  <div>{registration.user.studentProfile.college}</div>
                  <div>
                    {registration.user.studentProfile.department} • {registration.user.studentProfile.year}
                  </div>
                  <div className="font-mono text-slate-500">
                    Roll / ID: {registration.user.studentProfile.studentId}
                  </div>
                </div>
              )}
            </div>

            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
              <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400">
                Program Details
              </div>
              <div className="font-bold text-slate-900 text-base">{registration.workshop.title}</div>
              <div className="text-xs text-slate-600 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span>
                  {new Date(registration.workshop.date).toLocaleDateString("en-IN", {
                    dateStyle: "medium",
                  })}{" "}
                  • {registration.workshop.startTime} - {registration.workshop.endTime}
                </span>
              </div>
              <div className="text-xs text-slate-600 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span>
                  {registration.workshop.mode} • {registration.workshop.location}
                </span>
              </div>
            </div>
          </div>

          {/* Payment Verification Table */}
          <div>
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
              <CreditCard className="w-4 h-4 text-indigo-600" />
              <span>Transaction Verification Details</span>
            </h2>
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="px-5 py-3.5 text-slate-500">Registration ID</td>
                    <td className="px-5 py-3.5 text-right font-mono text-xs text-slate-800">{registration.id}</td>
                  </tr>
                  <tr>
                    <td className="px-5 py-3.5 text-slate-500">Payment Method</td>
                    <td className="px-5 py-3.5 text-right font-medium text-slate-900">{paymentMethodLabel}</td>
                  </tr>
                  {registration.razorpayPaymentId && (
                    <tr>
                      <td className="px-5 py-3.5 text-slate-500">Razorpay Payment ID</td>
                      <td className="px-5 py-3.5 text-right font-mono font-bold text-emerald-700">
                        {registration.razorpayPaymentId}
                      </td>
                    </tr>
                  )}
                  {registration.razorpayOrderId && (
                    <tr>
                      <td className="px-5 py-3.5 text-slate-500">Razorpay Order ID</td>
                      <td className="px-5 py-3.5 text-right font-mono text-slate-800">
                        {registration.razorpayOrderId}
                      </td>
                    </tr>
                  )}
                  <tr className="bg-slate-50/80">
                    <td className="px-5 py-4 font-bold text-slate-900">Total Amount Paid</td>
                    <td className="px-5 py-4 text-right text-xl font-black text-slate-900">
                      {isFree ? "FREE (₹0.00)" : `₹${registration.workshop.price.toFixed(2)} INR`}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Cryptographic Note */}
          <div className="flex items-start gap-3 p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-900">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold mb-0.5">Digitally Verified Transaction Record</div>
              <p className="text-emerald-800/90 leading-relaxed">
                This receipt confirms your verified workshop enrollment with SRK Technology. No physical signature is required. For refund or invoice queries, contact{" "}
                <span className="font-semibold">srktechnology3527@gmail.com</span> with Receipt #{receiptNumber}.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
