import Image from "next/image";
import signature from "../../public/brand/sai-signature.png";
import { LogoMark } from "@/components/Logo";

/** The certificate itself. Fixed colours, so it prints the same in light and dark mode. */
export default function CertificateView({
  name,
  id,
  date,
  verifyUrl,
}: {
  name: string;
  id: string;
  date: string;
  verifyUrl: string;
}) {
  return (
    <div className="rounded-3xl border-[6px] border-double border-navy bg-white p-8 text-center text-[#1b2733] sm:p-14">
      <LogoMark className="mx-auto h-14 w-auto" />
      <p className="mt-6 text-sm font-semibold uppercase tracking-[0.3em] text-[#5b6b7b]">Certificate of completion</p>
      <p className="mt-8 text-[#5b6b7b]">This certifies that</p>
      <p className="mt-3 text-4xl font-bold text-[#004080] sm:text-5xl">{name}</p>
      <div className="mx-auto mt-4 h-1 w-24 rounded bg-[#f06808]" />
      <p className="mx-auto mt-6 max-w-lg text-lg leading-relaxed">
        has successfully completed the SkillSopan Excel course, from data entry to data analysis, including all lessons, the final assessment and the capstone projects.
      </p>

      <div className="mx-auto mt-10 grid max-w-xl grid-cols-2 items-end gap-8 text-sm">
        <div>
          <p className="border-b border-[#c5ceda] pb-2 font-semibold">{date}</p>
          <p className="mt-1 text-xs uppercase tracking-wider text-[#5b6b7b]">Date of issue</p>
        </div>
        <div>
          <Image src={signature} alt="Signature of Sai Gupta" width={150} className="mx-auto h-auto w-32" />
          <p className="border-t border-[#c5ceda] pt-2 font-semibold">Sai Gupta</p>
          <p className="text-xs uppercase tracking-wider text-[#5b6b7b]">Founder, SkillSopan</p>
        </div>
      </div>

      <p className="mt-8 text-sm text-[#5b6b7b]">
        Certificate ID <strong className="font-mono text-[#1b2733]">{id}</strong>
      </p>
      <p className="mt-1 break-all text-sm text-[#5b6b7b]">Verify at {verifyUrl}</p>
      <p className="mx-auto mt-5 max-w-md text-xs text-[#5b6b7b]">
        A certificate of completion issued by SkillSopan. It is not an accredited qualification and is not issued or endorsed by Microsoft.
      </p>
    </div>
  );
}
