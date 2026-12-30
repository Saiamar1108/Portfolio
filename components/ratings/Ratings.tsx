import { site } from "@/lib/config";
import { getCodeChef, getCodeforces } from "@/lib/ratings";
import { RatingChart } from "./RatingChart";

export async function Ratings() {
  const [codechef, codeforces] = await Promise.all([getCodeChef(), getCodeforces()]);
  return (
    <section aria-labelledby="ratings-title" id="ratings" className="over dark-room dark-chart">
      <div className="shell py-20 md:py-28">
        <h2 id="ratings-title" className="display text-[2.75rem] md:text-6xl" data-rise>Competitive programming</h2>
        <p className="mt-4 max-w-[40rem] text-lg text-muted">
          Each dot is a rated contest. Hover or tap one to see how it went.
        </p>
        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          <RatingChart site="CodeChef" href={site.links.codechef} data={codechef} />
          <RatingChart site="Codeforces" href={site.links.codeforces} data={codeforces} />
        </div>
      </div>
    </section>
  );
}
