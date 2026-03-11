import { SectorWatchData } from '@/lib/sectors'

export function SectorWatch({ data }: { data: SectorWatchData }) {
  return (
    <section className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.35em] text-[var(--text-muted)]">
          Sector Watch
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-[var(--text-primary)]">
          看好板块与次日验收
        </h2>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <div className="rounded-[1.75rem] border border-[var(--surface-border)] bg-white/84 p-6 shadow-[0_20px_54px_rgba(22,33,52,0.07)]">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div className="text-[11px] uppercase tracking-[0.28em] text-[var(--text-muted)]">
              Today&apos;s Favored Sectors
            </div>
            <div className="text-sm text-[var(--text-secondary)]">
              {data.todayLabel}
            </div>
          </div>

          <div className="space-y-4">
            {data.todayIdeas.map((idea, index) => (
              <div
                key={idea.key}
                className="rounded-[1.5rem] border border-[var(--surface-border)] bg-[var(--surface-muted)] p-5"
              >
                <div className="mb-3 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-xs uppercase tracking-[0.24em] text-[var(--text-muted)]">
                      Top {index + 1}
                    </div>
                    <div className="mt-2 text-lg font-medium text-[var(--text-primary)]">
                      {idea.name}
                    </div>
                  </div>
                  <div className="rounded-full border border-[var(--accent)]/20 bg-[var(--accent-soft)] px-3 py-1 text-sm text-[var(--accent)]">
                    看好
                  </div>
                </div>
                <p className="text-sm leading-7 text-[var(--text-secondary)]">
                  {idea.thesis}
                </p>
                <p className="mt-3 text-sm leading-7 text-[var(--text-muted)]">
                  风险提示：{idea.risk}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[1.75rem] border border-[var(--surface-border)] bg-[var(--surface-muted)] p-6 shadow-[0_20px_54px_rgba(22,33,52,0.05)]">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div className="text-[11px] uppercase tracking-[0.28em] text-[var(--text-muted)]">
              Next-Day Review
            </div>
            <div className="text-sm text-[var(--text-secondary)]">
              验收 {data.reviewLabel}
            </div>
          </div>

          <div className="space-y-4">
            {data.reviews.map((review) => (
              <div
                key={`${review.dateLabel}-${review.name}`}
                className="rounded-[1.5rem] border border-[var(--surface-border)] bg-white/70 p-5"
              >
                <div className="mb-3 flex items-center justify-between gap-4">
                  <div className="text-base font-medium text-[var(--text-primary)]">
                    {review.name}
                  </div>
                  <div
                    className={
                      review.verdict === '兑现较好'
                        ? 'text-[var(--positive)]'
                        : review.verdict === '部分兑现'
                          ? 'text-[var(--accent)]'
                          : 'text-[var(--negative)]'
                    }
                  >
                    {review.verdict}
                  </div>
                </div>
                <p className="text-sm leading-7 text-[var(--text-secondary)]">
                  {review.summary}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
