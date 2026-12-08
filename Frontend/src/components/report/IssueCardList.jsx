import { useMemo, useState } from "react";
import { ChevronDown, ChevronRight, Copy, FileCode2, RotateCcw } from "lucide-react";
import Badge from "../common/Badge";
import { SEVERITY_COLORS } from "../../constants/appConfig";
import { useToast } from "../../context/ToastContext";

function CodePanel({ title, code, variant, onCopy }) {
  const lines = String(code || "").split("\n");
  const isFix = variant === "fix";
  return (
    <div className={`overflow-hidden rounded-xl border ${isFix ? "border-emerald-200 bg-emerald-50/60 dark:border-emerald-900/70 dark:bg-emerald-950/20" : "border-rose-200 bg-rose-50/60 dark:border-rose-900/70 dark:bg-rose-950/20"}`}>
      <div className="flex items-center justify-between border-b border-inherit px-3 py-2">
        <span className={`text-[10px] font-bold uppercase tracking-wide ${isFix ? "text-emerald-700 dark:text-emerald-300" : "text-rose-700 dark:text-rose-300"}`}>{isFix ? "+ " : "− "}{title}</span>
        {isFix && <button onClick={onCopy} className="flex items-center gap-1 text-[10px] text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-300"><Copy size={12} /> Copy fix</button>}
      </div>
      <pre className="overflow-x-auto p-3 text-[11px] leading-5 text-slate-700 dark:text-slate-200"><code>{lines.map((line, index) => <span key={`${index}-${line}`} className="block whitespace-pre"><span className="mr-3 inline-block w-5 select-none text-right text-slate-400">{index + 1}</span><span className={isFix ? "text-emerald-800 dark:text-emerald-200" : "text-rose-800 dark:text-rose-200"}>{line || " "}</span></span>)}</code></pre>
    </div>
  );
}

function UnifiedCodePanel({ issue, onCopy }) {
  const rows = [
    ...String(issue.bad_code || "").split("\n").map((line) => ({ prefix: "−", line, fix: false })),
    ...String(issue.suggested_fix || "").split("\n").map((line) => ({ prefix: "+", line, fix: true })),
  ];
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950/60"><span className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Unified diff</span><button onClick={onCopy} className="flex items-center gap-1 text-[10px] text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-300"><Copy size={12} /> Copy fix</button></div>
      <pre className="overflow-x-auto text-[11px] leading-5"><code>{rows.map((row, index) => <span key={`${index}-${row.line}`} className={`block whitespace-pre px-3 ${row.fix ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200" : "bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-200"}`}><span className="mr-3 inline-block w-4 select-none text-right opacity-70">{row.prefix}</span>{row.line || " "}</span>)}</code></pre>
    </div>
  );
}

export default function IssueCardList({ issues, filteredIssues, onResetFilters, viewMode }) {
  const [expanded, setExpanded] = useState({});
  const { notify } = useToast();
  const grouped = useMemo(() => filteredIssues.reduce((result, issue) => {
    const key = issue.file_path || "Unknown file";
    if (!result[key]) result[key] = [];
    result[key].push(issue);
    return result;
  }, {}), [filteredIssues]);
  const issueKeys = useMemo(() => new Map(filteredIssues.map((issue, index) => [issue, `${issue.file_path}:${issue.line_number}:${issue.issue_title}:${index}`])), [filteredIssues]);

  async function copyFix(text) {
    try {
      await navigator.clipboard.writeText(text);
      notify("Suggested fix copied to clipboard.", "copied");
    } catch (error) {
      notify(`Could not copy fix: ${error.message}`, "error");
    }
  }
  const allKeys = [...issueKeys.values()];
  const isAllExpanded = allKeys.length > 0 && allKeys.every((key) => expanded[key] !== false);
  function toggleAll(open) {
    setExpanded(Object.fromEntries(allKeys.map((key) => [key, open])));
  }

  if (!filteredIssues.length) {
    return <div className="surface grid place-items-center rounded-2xl px-5 py-12 text-center"><div className="grid h-11 w-11 place-items-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800"><FileCode2 size={20} /></div><h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">{issues.length ? "No issues match your active filters" : "No issues detected"}</h3><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{issues.length ? "Adjust the search or filters to see findings." : "This pull request passed the review checks."}</p>{issues.length > 0 && <button onClick={onResetFilters} className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"><RotateCcw size={13} /> Reset filters</button>}</div>;
  }

  return (
    <section id="issue-list" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs text-slate-500 dark:text-slate-400">Showing <strong className="text-slate-800 dark:text-slate-200">{filteredIssues.length}</strong> of {issues.length} findings</p><button onClick={() => toggleAll(!isAllExpanded)} className="text-[11px] font-medium text-indigo-600 hover:underline dark:text-indigo-300">{isAllExpanded ? "Collapse all" : "Expand all"}</button></div>
      {Object.entries(grouped).map(([file, entries]) => (
        <div key={file} id={`file-${encodeURIComponent(file)}`} data-issue-file={file} className="space-y-2">
          <div className="flex items-center gap-2 px-1 pt-2"><FileCode2 size={13} className="text-slate-400" /><span className="truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">{file}</span><span className="rounded-full bg-slate-100 px-2 py-0.5 text-[9px] text-slate-500 dark:bg-slate-800">{entries.length}</span></div>
          {entries.map((issue) => {
            const issueKey = issueKeys.get(issue);
            const isOpen = expanded[issueKey] !== false;
            const severityColor = SEVERITY_COLORS[issue.severity] || SEVERITY_COLORS.LOW;
            return (
              <article key={issueKey} className="surface overflow-hidden rounded-2xl">
                <button aria-expanded={isOpen} onClick={() => setExpanded((current) => ({ ...current, [issueKey]: !isOpen }))} className="flex w-full items-start gap-3 p-4 text-left sm:items-center">
                  <span className="mt-0.5 text-slate-400 sm:mt-0">{isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}</span>
                  <span className="min-w-0 flex-1"><span className="flex flex-wrap items-center gap-1.5"><Badge>{issue.severity}</Badge><Badge>{issue.category}</Badge><Badge kind="source">{issue.source}</Badge></span><span className="mt-2 block truncate text-sm font-semibold text-slate-900 dark:text-white">{issue.issue_title}</span></span>
                  <span className="shrink-0 rounded-lg bg-slate-100 px-2.5 py-1.5 font-mono text-[10px] text-slate-500 dark:bg-slate-800 dark:text-slate-300">L{issue.line_number}</span>
                </button>
                {isOpen && <div className="space-y-4 border-t border-slate-100 px-4 pb-4 pt-3 dark:border-slate-800 sm:pl-11">
                  <p className="text-xs leading-5 text-slate-600 dark:text-slate-300">{issue.explanation}</p>
                  {viewMode === "split" ? <div className="grid gap-3 xl:grid-cols-2"><CodePanel title="Flagged diff code" code={issue.bad_code} variant="bad" /><CodePanel title="Suggested fix" code={issue.suggested_fix} variant="fix" onCopy={() => copyFix(issue.suggested_fix)} /></div>
                    : <UnifiedCodePanel issue={issue} onCopy={() => copyFix(issue.suggested_fix)} />}
                  <div className="flex items-center gap-2 text-[10px]" style={{ color: severityColor }}><span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: severityColor }} />{issue.severity} priority · {issue.category}</div>
                </div>}
              </article>
            );
          })}
        </div>
      ))}
    </section>
  );
}
