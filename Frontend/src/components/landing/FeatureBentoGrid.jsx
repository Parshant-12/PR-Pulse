import { ArrowUpRight } from "lucide-react";
import { FEATURES } from "../../constants/appConfig";

export default function FeatureBentoGrid() {
  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between"><div><p className="eyebrow">One review, multiple layers</p><h2 className="mt-1 text-xl font-semibold text-slate-900 dark:text-white">Built for signal, not noise.</h2></div><span className="hidden text-xs text-slate-400 sm:block">THE PR·PULSE ADVANTAGE</span></div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map(({ icon: Icon, title, detail, tone, label }) => <article key={title} className="surface group rounded-2xl p-5 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-900/5">
          <div className="mb-8 flex items-center justify-between"><span className={`grid h-10 w-10 place-items-center rounded-xl bg-slate-100 dark:bg-slate-800 ${tone}`}><Icon size={19} /></span><span className="text-[9px] font-bold tracking-[0.12em] text-slate-400">{label}</span></div>
          <h3 className="flex items-center justify-between text-sm font-semibold text-slate-900 dark:text-white">{title}<ArrowUpRight size={14} className="text-slate-300 transition group-hover:text-indigo-500" /></h3>
          <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">{detail}</p>
        </article>)}
      </div>
    </section>
  );
}
