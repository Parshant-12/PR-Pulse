import { ExternalLink, FileJson2, FileText, Printer, RefreshCw } from "lucide-react";
import { exportJson, exportMarkdown, printReport } from "../../utils/exportReport";

export default function ReportActionHeader({ report, onForceRescan, loading }) {
  const [owner, repo] = report.repo_name.split("/");
  return (
    <section className="surface flex flex-col justify-between gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:px-5">
      <div className="min-w-0">
        <div className="eyebrow mb-1">Audit report</div>
        <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
          <a href={`https://github.com/${owner}`} target="_blank" rel="noreferrer" className="hover:text-indigo-500">{owner}</a><span className="text-slate-300">/</span><a href={`https://github.com/${owner}/${repo}`} target="_blank" rel="noreferrer" className="hover:text-indigo-500">{repo}</a><span className="text-slate-400">#{report.pr_number}</span>
          <a href={report.pr_url} target="_blank" rel="noreferrer" aria-label="Open pull request on GitHub" className="ml-1 text-slate-400 hover:text-indigo-500"><ExternalLink size={14} /></a>
        </div>
        <p className="mt-1 truncate font-mono text-[10px] text-slate-400">SHA {report.commit_hash}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={onForceRescan} disabled={loading} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:border-indigo-300 hover:text-indigo-600 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:border-indigo-700 dark:hover:text-indigo-300"><RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Force re-scan</button>
        <button onClick={() => exportMarkdown(report)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"><FileText size={14} /> .MD</button>
        <button onClick={() => exportJson(report)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"><FileJson2 size={14} /> .JSON</button>
        <button onClick={printReport} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"><Printer size={14} /> Print</button>
      </div>
    </section>
  );
}
