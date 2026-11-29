import Image from "next/image";
import photo from "../../public/brand/sai-photo.jpg";
import signature from "../../public/brand/sai-signature.png";

const LINKEDIN = "https://www.linkedin.com/in/contact-saiguptachenna";

/** A short, personal note from the founder, shown on the home page above the pricing section. */
export default function FounderNote() {
  return (
    <section className="container-page py-16" aria-labelledby="founder-h">
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-8 rounded-3xl border border-line bg-surface p-8 shadow-card sm:p-10 md:flex-row md:items-start">
        <Image
          src={photo}
          alt="Sai Gupta, founder of SkillSopan"
          width={140}
          height={140}
          className="h-32 w-32 shrink-0 rounded-full border-4 border-tint object-cover md:h-36 md:w-36"
        />
        <div className="text-center md:text-left">
          <h2 id="founder-h" className="text-2xl font-bold uppercase tracking-wide text-heading">Sai Gupta</h2>
          <p className="text-sm font-semibold text-accent">Founder, SkillSopan</p>

          <p className="mt-4 leading-relaxed">
            Hello, and welcome to SkillSopan! I&apos;m Sai. I work in HR and Analytics, where I build systems, reports and dashboards, and automate the manual work that eats up people&apos;s days. Excel is where most of it starts.
          </p>
          <p className="mt-3 leading-relaxed">
            I created SkillSopan to teach Excel the way I wish it had been taught to me: one clear step at a time, with real workplace examples and no jargon.{" "}
            <strong>Start with the free lessons, then advance with the full course when you are ready.</strong> <em>Sopan</em> means steps, and every skill is built one step at a time. Take the first step today, and I will be right here for the rest of the climb. If you ever get stuck, write to me at{" "}
            <a href="mailto:sai@skillsopan.org" className="font-semibold text-link underline">sai@skillsopan.org</a>.
          </p>
          <p className="mt-3 leading-relaxed">
            If you are working on a reporting, dashboard or automation challenge in HR or business and would like to exchange ideas, feel free to connect with me on LinkedIn. Please add a short note about what you are working on.
          </p>

          <p className="mt-5">
            <a
              href={LINKEDIN}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center rounded-xl border-2 border-primary px-5 py-2.5 font-semibold text-primary hover:bg-tint"
            >
              Connect with me on LinkedIn<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
          <Image src={signature} alt="Sai Gupta's signature" width={170} className="mx-auto mt-4 h-auto w-40 md:mx-0" />
        </div>
      </div>
    </section>
  );
}
