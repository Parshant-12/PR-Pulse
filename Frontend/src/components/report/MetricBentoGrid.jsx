import { useMemo } from "react";
import { Activity, ArrowDownRight, ArrowUpRight, Clock3, FileCode2, ShieldAlert, Zap } from "lucide-react";
import { SEVERITIES, SEVERITY_COLORS } from "../../constants/appConfig";

function HealthGauge({ score }) {
  const safeScore = Math.max(0, Math.min(100, Number(score) || 0));
  const circumference = 2 * Math.PI * 28;
  const grade = safeScore >= 90 ? "A" : safeScore >= 80 ? "B" : safeScore >= 70 ? "C" : "F";
  const color = safeScore >= 80 ? "#10b981" : safeScore >= 60 ? "#eab308" : "#f43f5e";
  return <div className="relative grid h-20 w-20 shrink-0 place-items-center"><svg className="absolute inset-0 -rotate-90" viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" fill="none" stroke="currentColor" strokeWidth="5" className="text-slate-100 dark:text-slate-800" /><circle cx="32" cy="32" r="28" fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={circumference * (1 - safeScore / 100)} /></svg><div className="text-center"><div className="text-xl font-bold text-slate-900 dark:text-white">{safeScore}</div><div className="text-[9px] font-bold" style={{ color }}>GRADE {grade}</div></div></div>;
}

export default function MetricBentoGrid({ report }) {
  const counts = useMemo(() => Object.fromEntries(SEVERITIES.map((severity) => [severity, report.issues.filter((issue) => issue.severity === severity).length])), [report.issues]);
  const deltaTotal = report.additions + report.deletions;
  const additionsWidth = deltaTotal ? (report.additions / deltaTotal) * 100 : 50;
  return (
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <article className="surface flex items-center justify-between rounded-2xl p-4">
        <div><p className="eyebrow">PR health score</p><p className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">Review health</p><p className="mt-1 text-[10px] text-slate-400">Out of 100 points</p></div><HealthGauge score={report.health_score} />
      </article>
      <article className="surface rounded-2xl p-4">
        <div className="flex items-center justify-between"><p className="eyebrow">Findings by severity</p><ShieldAlert size={16} className="text-amber-500" /></div>
        <div className="mt-4 flex items-end gap-3"><strong className="text-3xl font-semibold text-slate-900 dark:text-white">{report.issues.length}</strong><span className="pb-1 text-[10px] text-slate-400">across {report.files_analyzed} files</span></div>
        <div className="mt-3 flex gap-2">{SEVERITIES.map((severity) => <span key={severity} title={severity} className="flex items-center gap-1 text-[10px] font-semibold" style={{ color: SEVERITY_COLORS[severity] }}>{severity[0]} <span className="text-slate-500 dark:text-slate-400">{counts[severity]}</span></span>)}</div>
      </article>
      <article className="surface rounded-2xl p-4">
        <div className="flex items-center justify-between"><p className="eyebrow">Diff delta</p><FileCode2 size={16} className="text-indigo-500" /></div>
        <div className="mt-4 flex items-center gap-4"><div><strong className="text-2xl font-semibold text-emerald-600 dark:text-emerald-400">+{report.additions}</strong><p className="mt-1 flex items-center gap-1 text-[10px] text-slate-400"><ArrowUpRight size={12} /> additions</p></div><div><strong className="text-2xl font-semibold text-rose-500">−{report.deletions}</strong><p className="mt-1 flex items-center gap-1 text-[10px] text-slate-400"><ArrowDownRight size={12} /> deletions</p></div></div>
        <div className="mt-3 flex h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800" aria-label={`${report.additions} additions and ${report.deletions} deletions`}>
          <span className="bg-emerald-500" style={{ width: `${additionsWidth}%` }} />
          <span className="bg-rose-500" style={{ width: `${100 - additionsWidth}%` }} />
        </div>
      </article>
      <article className="surface rounded-2xl p-4">
        <div className="flex items-center justify-between"><p className="eyebrow">Scan latency</p><Clock3 size={16} className="text-violet-500" /></div>
        <div className="mt-4 flex items-baseline gap-1"><strong className="text-2xl font-semibold text-slate-900 dark:text-white">{report.execution_time_ms}</strong><span className="text-xs text-slate-500">ms</span></div>
        <div className="mt-2 flex items-center gap-1.5 text-[10px] font-medium">{report.cached ? <><Zap size={12} className="text-emerald-500" /><span className="text-emerald-600 dark:text-emerald-400">SHA cache hit</span></> : <><Activity size={12} className="text-indigo-500" /><span className="text-indigo-600 dark:text-indigo-300">Live hybrid scan</span></>}</div>
      </article>
    </section>
  );
}
