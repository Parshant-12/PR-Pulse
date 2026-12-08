import { Check, Circle, LoaderCircle } from "lucide-react";
import { PIPELINE_STEPS } from "../../constants/appConfig";

export default function SkeletonLoader({ step = 0 }) {
  return (
    <section className="surface space-y-6 rounded-2xl p-5 sm:p-7" aria-live="polite">
      <div>
        <div className="eyebrow mb-4">Live review pipeline</div>
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PIPELINE_STEPS.map((item, index) => {
            const done = index < step;
            const active = index === step;
            const Icon = done ? Check : active ? LoaderCircle : Circle;
            return (
              <li key={item.title} className={`flex gap-3 rounded-xl border p-3 ${active ? "border-indigo-400 bg-indigo-50 dark:border-indigo-500/60 dark:bg-indigo-950/40" : "border-slate-200 dark:border-slate-800"}`}>
                <Icon size={17} className={`${done ? "text-emerald-500" : active ? "animate-spin text-indigo-500" : "text-slate-400"} mt-0.5 shrink-0`} />
                <div><p className="text-xs font-semibold text-slate-800 dark:text-slate-100">{index + 1}. {item.title}</p><p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{item.detail}</p></div>
              </li>
            );
          })}
        </ol>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        {[0, 1, 2].map((item) => <div key={item} className="space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800"><div className="shimmer h-3 w-1/3 rounded" /><div className="shimmer h-6 w-2/3 rounded" /><div className="shimmer h-16 rounded" /></div>)}
      </div>
    </section>
  );
}
