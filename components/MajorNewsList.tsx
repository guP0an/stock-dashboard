import { MajorNewsItem } from '@/data/majorNews'

export function MajorNewsList({ items }: { items: MajorNewsItem[] }) {
  return (
    <section className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.35em] text-[var(--text-muted)]">
          Major News
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-[var(--text-primary)]">
          最近一个月重大新闻
        </h2>
      </div>

      <div className="rounded-[1.75rem] border border-[var(--surface-border)] bg-white/84 p-4 shadow-[0_20px_54px_rgba(22,33,52,0.07)] sm:p-6">
        <div className="space-y-3">
          {items.map((item) => (
            <a
              key={`${item.date}-${item.title}`}
              href={item.url}
              target="_blank"
              rel="noreferrer"
              className="flex flex-col gap-3 rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-muted)] px-4 py-4 transition-colors hover:bg-white sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1">
                <div className="text-base text-[var(--text-primary)]">
                  {item.title}
                </div>
                <div className="text-sm leading-6 text-[var(--text-secondary)]">
                  {item.titleZh}
                </div>
                <div className="text-xs uppercase tracking-[0.24em] text-[var(--text-muted)]">
                  {item.source}
                </div>
              </div>
              <div className="shrink-0 text-sm text-[var(--text-secondary)]">
                {item.date}
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
