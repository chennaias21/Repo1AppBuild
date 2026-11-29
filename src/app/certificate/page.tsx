import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { getEntitlement } from "@/lib/access";
import { getRequirements } from "@/lib/certificate";
import { createClient } from "@/lib/supabase/server";
import CertificateClaim from "@/components/CertificateClaim";
import PrintButton from "@/components/PrintButton";
import CertificateView from "@/components/CertificateView";

export const metadata: Metadata = { title: "Your certificate" };

export default async function CertificatePage() {
  const e = await getEntitlement();
  if (!e.signedIn || !e.userId) redirect("/login?next=/certificate");

  if (!e.hasAccess || !e.certificate) {
    return (
      <div className="container-page max-w-2xl py-14">
        <h1 className="text-3xl font-bold text-heading">Certificate</h1>
        <p className="mt-4">The certificate comes with the full course. Complete the course to earn it.</p>
        <Link href="/pricing" className="mt-6 inline-flex rounded-xl bg-cta px-6 py-3 font-semibold text-cta-ink hover:brightness-110">Get the full course</Link>
      </div>
    );
  }

  const supabase = await createClient();
  const { data: cert } = await supabase.from("certificates").select("id, holder_name, issued_at").eq("user_id", e.userId).maybeSingle();

  if (cert) {
    const h = await headers();
    const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
    const proto = h.get("x-forwarded-proto") ?? "https";
    const verifyUrl = `${proto}://${host}/verify/${cert.id}`;
    const date = new Date(cert.issued_at).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
    return (
      <div className="container-page max-w-4xl py-10">
        <div className="print:hidden">
          <h1 className="text-3xl font-bold text-heading">Your certificate</h1>
          <p className="mt-2 text-muted">Congratulations. Anyone can confirm it is genuine at the link printed on it.</p>
          <div className="mt-4"><PrintButton /></div>
        </div>
        <div className="mt-8"><CertificateView name={cert.holder_name} id={cert.id} date={date} verifyUrl={verifyUrl} /></div>
      </div>
    );
  }

  const { eligible, items } = await getRequirements(e.userId);
  return (
    <div className="container-page max-w-2xl py-14">
      <h1 className="text-3xl font-bold text-heading">Your certificate</h1>
      <p className="mt-3 text-muted">Finish these three things and your certificate unlocks.</p>
      <ul className="mt-6 space-y-3">
        {items.map((i) => (
          <li key={i.label} className="flex items-start gap-3 rounded-xl border border-line bg-surface p-4">
            <span className={`mt-0.5 ${i.done ? "text-success" : "text-muted"}`} aria-hidden="true">{i.done ? "✓" : "○"}</span>
            <span>
              <span className="font-semibold">{i.label}</span>
              <span className="sr-only">{i.done ? " (done)" : " (not done yet)"}</span>
              <span className="block text-sm text-muted">{i.detail}</span>
            </span>
          </li>
        ))}
      </ul>
      {eligible ? (
        <CertificateClaim defaultName={e.name ?? ""} />
      ) : (
        <p className="mt-6">
          <Link href="/dashboard" className="font-semibold text-link underline">Back to your dashboard</Link>
        </p>
      )}
    </div>
  );
}
