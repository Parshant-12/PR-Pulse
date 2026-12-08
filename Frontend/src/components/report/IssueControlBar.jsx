import { Search, SlidersHorizontal } from "lucide-react";
import { CATEGORIES, SEVERITIES } from "../../constants/appConfig";

const selectClass = "rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-700 outline-none focus:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200";
const chipClass = (active) => `rounded-full border px-2.5 py-1 text-[10px] font-semibold transition ${active ? "border-indigo-500 bg-indigo-600 text-white" : "border-slate-200 text-slate-500 hover:border-slate-300 dark:border-slate-700 dark:text-slate-400 dark:hover:border-slate-600"}`;

export default function IssueControlBar({ filters, onChange, viewMode, onViewModeChange, sort, onSortChange }) {
  return (
    <section className="surface space-y-3 rounded-2xl p-4">
      <div className="flex flex-col justify-between gap-3 xl:flex-row xl:items-center">
        <div className="flex items-center gap-2"><SlidersHorizontal size={15} className="text-indigo-500" /><h3 className="text-sm font-semibold text-slate-900 dark:text-white">Findings</h3></div>
        <div className="relative w-full xl:max-w-xs"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input value={filters.query} onChange={(event) => onChange({ ...filters, query: event.target.value })} placeholder="Search title or file path…" aria-label="Search findings" className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs outline-none focus:border-indigo-400 dark:border-slate-700 dark:bg-slate-950 dark:text-white" /></div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap gap-1">{["ALL", ...SEVERITIES].map((value) => <button key={value} onClick={() => onChange({ ...filters, severity: value })} className={chipClass(filters.severity === value)}>{value}</button>)}</div>
        <span className="hidden h-5 w-px bg-slate-200 sm:block dark:bg-slate-700" />
        <select aria-label="Filter by category" value={filters.category} onChange={(event) => onChange({ ...filters, category: event.target.value })} className={selectClass}><option value="ALL">All categories</option>{CATEGORIES.map((value) => <option key={value}>{value}</option>)}</select>
        <select aria-label="Filter by source" value={filters.source} onChange={(event) => onChange({ ...filters, source: event.target.value })} className={selectClass}><option value="ALL">All sources</option><option>Static Scanner</option><option>Gemini Semantic AI</option></select>
        <select aria-label="Sort findings" value={sort} onChange={(event) => onSortChange(event.target.value)} className={selectClass}><option value="severity">Sort: Severity</option><option value="line">Sort: Line number</option></select>
        <div className="ml-auto flex rounded-lg border border-slate-200 p-0.5 dark:border-slate-700"><button onClick={() => onViewModeChange("split")} className={`rounded-md px-2.5 py-1.5 text-[10px] font-medium ${viewMode === "split" ? "bg-indigo-600 text-white" : "text-slate-500 dark:text-slate-400"}`}>Split view</button><button onClick={() => onViewModeChange("unified")} className={`rounded-md px-2.5 py-1.5 text-[10px] font-medium ${viewMode === "unified" ? "bg-indigo-600 text-white" : "text-slate-500 dark:text-slate-400"}`}>Unified</button></div>
      </div>
    </section>
  );
}
