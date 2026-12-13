import { count } from "@/lib/format";

// Wide bands, so a small group still forms a readable shape.
const BIN_SIZE = 20;

/** How many participants scored in each band, with the passing score. */
export function ScoreHistogram({
  percentages,
  passMark,
}: {
  percentages: number[];
  passMark: number;
}) {
  const bins = Array.from({ length: 100 / BIN_SIZE }, (_, index) => {
    const from = index * BIN_SIZE;
    const isLast = from + BIN_SIZE === 100;
    return {
      from,
      label: `${from}–${isLast ? 100 : from + BIN_SIZE - 1}%`,
      students: 0,
    };
  });
  for (const percentage of percentages) {
    // A perfect score belongs to the last band.
    const index = Math.floor(percentage / BIN_SIZE);
    bins[Math.min(index, bins.length - 1)].students += 1;
  }

  const largest = Math.max(...bins.map((bin) => bin.students));
  const step = Math.ceil(largest / 4);
  const top = Math.ceil(largest / step) * step;
  const ticks = Array.from({ length: top / step + 1 }, (_, i) => i * step);

  return (
    <figure>
      <div className="pt-6 pr-4 pl-8">
        <div className="relative h-52">
          {ticks.map((tick) => (
            <div
              key={tick}
              aria-hidden
              className={`absolute inset-x-0 border-t ${tick === 0 ? "border-faint" : "border-line"}`}
              style={{ bottom: `${(tick / top) * 100}%` }}
            >
              <span className="absolute right-full -translate-y-1/2 pr-2 text-xs text-muted tabular-nums">
                {tick}
              </span>
            </div>
          ))}
          <div className="absolute inset-0 flex">
            {bins.map(({ from, label, students }) => (
              <div
                key={from}
                role="img"
                tabIndex={0}
                aria-label={`${label}: ${count(students, "participant")}`}
                className="group relative flex flex-1 items-end justify-center rounded-sm hover:bg-ink/3 focus-visible:outline-2 focus-visible:outline-brand-fill"
              >
                <div
                  className="w-full max-w-6 rounded-t-sm bg-brand-fill group-hover:bg-brand-line"
                  style={{ height: `${(students / top) * 100}%` }}
                />
                <div
                  className="pointer-events-none absolute z-10 mb-2 hidden rounded-lg bg-action px-3 py-2 text-center text-xs whitespace-nowrap text-on-action shadow-lg group-hover:block group-focus-visible:block"
                  style={{ bottom: `${(students / top) * 100}%` }}
                >
                  <span className="block font-semibold">
                    {count(students, "participant")}
                  </span>
                  <span className="opacity-75">{label}</span>
                </div>
              </div>
            ))}
          </div>
          <div
            aria-hidden
            className="pointer-events-none absolute -top-2 bottom-0 border-l-[1.5px] border-dashed border-muted"
            style={{ left: `${passMark}%` }}
          >
            <span
              className={`absolute bottom-full text-xs whitespace-nowrap text-soft ${passMark > 50 ? "right-0" : "left-0"}`}
            >
              Passing score {passMark}%
            </span>
          </div>
        </div>
        <div
          aria-hidden
          className="relative mt-2 h-4 text-xs text-muted tabular-nums"
        >
          {[0, 20, 40, 60, 80, 100].map((value) => (
            <span
              key={value}
              className="absolute -translate-x-1/2"
              style={{ left: `${value}%` }}
            >
              {value}%
            </span>
          ))}
        </div>
      </div>
      <details className="mt-5 text-sm">
        <summary className="cursor-pointer font-medium text-brand">
          View as a table
        </summary>
        <table className="mt-3 w-full max-w-xs text-left">
          <caption className="pb-2 text-left text-muted">
            Passing score: {passMark}%
          </caption>
          <thead className="text-muted">
            <tr>
              <th scope="col" className="py-1 font-medium">
                Score
              </th>
              <th scope="col" className="py-1 text-right font-medium">
                Participants
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line tabular-nums">
            {bins.map(({ from, label, students }) => (
              <tr key={from}>
                <td className="py-1">{label}</td>
                <td className="py-1 text-right">{students}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
