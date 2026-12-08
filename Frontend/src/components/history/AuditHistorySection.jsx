import { useMemo, useState } from "react";
import { ArrowUpRight, Clock3, Copy, Database, Search } from "lucide-react";
import Badge from "../common/Badge";
import { useToast } from "../../context/ToastContext";

export default function AuditHistorySection({ history, onLoad }) {
  const [query, setQuery] = useState("");
  const { notify } = useToast();
  const filtered = useMemo(() => history.filter((entry) => `${entry.repo_name} ${entry.pr_number} ${entry.commit_hash}`.toLowerCase().includes(query.toLowerCase())), [history, query]);
  const latency = useMemo(() => {
    if (!history.length) return { fastest: 0, average: 0 };
    const times = history.map((entry) => Number(entry.execution_time_ms)).filter(Number.isFinite);
    return {
      fastest: times.length ? Math.min(...times) : 0,
      average: times.length ? Math.round(times.reduce((sum, time) => sum + time, 0) / times.length) : 0,
    };
  }, [history]);
  async function copyHash(event, hash) {
    event.stopPropagation();
    try {
      await navigator.clipboard.writeText(hash);
      notify("Commit SHA copied.", "copied");
    } catch (error) {
      notify(`Could not copy SHA: ${error.message}`, "error");
    }
  }
  return (
    <section id="audit-history" className="scroll-mt-24 surface overflow-hidden rounded-2xl">
      <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center dark:border-slate-800">
        <div><p className="eyebrow flex items-center gap-1.5"><Database size={12} /> Audit trail</p><h2 className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">Recent database logs <span className="ml-1 font-normal text-slate-400">({history.length})</span></h2><p className="mt-1 flex items-center gap-1.5 text-[10px] text-slate-400"><Clock3 size={11} /> Fastest {latency.fastest} ms <span className="text-slate-300 dark:text-slate-700">·</span> Average {latency.average} ms</p></div>
        <div className="relative w-full sm:max-w-xs"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search audit history" placeholder="Search repository, PR or SHA…" className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs outline-none focus:border-indigo-400 dark:border-slate-700 dark:bg-slate-950 dark:text-white" /></div>
      </div>
      {!filtered.length ? <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">{history.length ? "No audit entries match your search." : "Your completed audits will appear here."}</div> :
        <div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left text-xs">
          <thead className="bg-slate-50 text-[10px] uppercase tracking-wider text-slate-400 dark:bg-slate-950/60"><tr><th className="px-5 py-3 font-semibold">Repository / PR</th><th className="px-4 py-3 font-semibold">Commit SHA</th><th className="px-4 py-3 font-semibold">Health</th><th className="px-4 py-3 font-semibold">Findings</th><th className="px-4 py-3 font-semibold">Latency</th><th className="px-4 py-3" /></tr></thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">{filtered.map((entry) => <tr key={entry.id} onClick={() => onLoad(entry.pr_url)} tabIndex={0} onKeyDown={(event) => event.key === "Enter" && onLoad(entry.pr_url)} className="cursor-pointer text-slate-600 transition hover:bg-indigo-50/50 dark:text-slate-300 dark:hover:bg-indigo-950/20">
            <td className="px-5 py-3.5"><span className="font-semibold text-slate-900 dark:text-white">{entry.repo_name}</span><span className="ml-1 text-slate-400">#{entry.pr_number}</span></td>
            <td className="px-4 py-3.5"><button onClick={(event) => copyHash(event, entry.commit_hash)} className="flex items-center gap-1.5 font-mono text-[10px] hover:text-indigo-600 dark:hover:text-indigo-300" title="Copy SHA">{entry.commit_hash}<Copy size={11} /></button></td>
            <td className="px-4 py-3.5"><Badge>{entry.health_score >= 80 ? "HEALTHY" : entry.health_score >= 60 ? "REVIEW" : "AT RISK"}</Badge><span className="ml-2 font-semibold">{entry.health_score}</span></td>
            <td className="px-4 py-3.5">{entry.issues_count}</td><td className="px-4 py-3.5"><span className="inline-flex items-center gap-1"><Clock3 size={12} />{entry.execution_time_ms} ms</span></td><td className="px-4 py-3.5 text-right"><ArrowUpRight size={14} className="inline text-slate-400" /></td>
          </tr>)}</tbody>
        </table></div>}
      <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-[10px] text-slate-400 dark:border-slate-800"><span>Click any audit to load the report</span><span>Latest scans first</span></div>
    </section>
  );
}
