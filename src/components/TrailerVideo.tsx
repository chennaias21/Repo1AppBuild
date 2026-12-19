/**
 * Homepage trailer, hosted on this site (public/media). Nothing downloads
 * until the visitor presses play (preload="none"), so the page stays fast.
 */
export default function TrailerVideo() {
  return (
    <section aria-label="Course trailer" className="border-b border-line">
      <div className="container-page py-12">
        <h2 className="text-center text-2xl font-bold text-heading">See what you will learn in under two minutes</h2>
        <div className="mx-auto mt-6 aspect-video w-full max-w-3xl overflow-hidden rounded-2xl border border-line bg-ink shadow-card">
          <video
            className="h-full w-full"
            controls
            playsInline
            preload="none"
            poster="/media/skillsopan-trailer-poster.jpg"
            aria-label="SkillSopan course trailer"
          >
            <source src="/media/skillsopan-trailer.mp4" type="video/mp4" />
            Your browser cannot play this video.
          </video>
        </div>
      </div>
    </section>
  );
}
