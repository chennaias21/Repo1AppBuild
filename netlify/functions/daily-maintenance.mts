
/**
 * Runs once a day. It calls the site's own reconcile route, which retries any failed Google Sheet
 * rows and also touches the database, so a free Supabase project never pauses for inactivity.
 */
async function run() {
  const base = process.env.URL ?? "https://skillsopan.org";
  const res = await fetch(`${base}/api/cron/reconcile-sheets`, {
    headers: { authorization: `Bearer ${process.env.CRON_SECRET}` },
  });
  console.log("daily maintenance:", res.status);
}

export default run;

export const config = { schedule: "@daily" };
