import { DailyBrief as DailyBriefData } from '@/lib/insights'

export function DailyBrief({ brief }: { brief: DailyBriefData }) {
  return (
    <section className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.35em] text-[var(--text-muted)]">
          Daily Summary
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-[var(--text-primary)]">
          每日总结与明日预测
        </h2>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-[1.75rem] border border-[var(--surface-border)] bg-white/84 p-6 shadow-[0_20px_54px_rgba(22,33,52,0.07)]">
          <div className="mb-6 text-[11px] uppercase tracking-[0.28em] text-[var(--text-muted)]">
            {brief.title}
          </div>
          <div className="space-y-6">
            <BriefBlock title="今日总结" content={brief.summary} />
            <BriefBlock title="今日反思" content={brief.reflection} />
          </div>
        </div>

        <div className="rounded-[1.75rem] border border-[var(--surface-border)] bg-[var(--surface-muted)] p-6 shadow-[0_20px_54px_rgba(22,33,52,0.05)]">
          <div className="mb-6 text-[11px] uppercase tracking-[0.28em] text-[var(--text-muted)]">
            Tomorrow Outlook
          </div>
          <div className="space-y-5">
            <p className="text-base leading-8 text-[var(--text-secondary)]">
              {brief.outlook}
            </p>
            <div className="rounded-2xl border border-[var(--surface-border)] bg-white/70 px-4 py-4 text-sm leading-7 text-[var(--text-secondary)]">
              提醒：这里的明日预测用于辅助复盘，不构成投资建议，更重要的是用来强化交易纪律与仓位反思。
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function BriefBlock({ title, content }: { title: string; content: string }) {
  return (
    <div>
      <div className="mb-3 text-sm font-medium text-[var(--text-primary)]">
        {title}
      </div>
      <p className="text-base leading-8 text-[var(--text-secondary)]">
        {content}
      </p>
    </div>
  )
}
