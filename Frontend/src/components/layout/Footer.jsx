import { GitBranch, GitPullRequest, Keyboard, ShieldCheck, Sparkles, Workflow } from "lucide-react";

export default function Footer() {
  return (
    <footer className="no-print mt-16 border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div className="md:col-span-2 lg:col-span-1">
          <div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white"><GitPullRequest size={17} className="text-indigo-500" /> PR·Pulse</div>
          <p className="max-w-xs text-xs leading-5 text-slate-500 dark:text-slate-400">A hybrid intelligence layer for confident, thoughtful pull request reviews.</p>
        </div>
        <div><h3 className="eyebrow mb-3 flex items-center gap-2"><Workflow size={13} /> Pipeline</h3><p className="text-xs leading-6 text-slate-500 dark:text-slate-400">GitHub diff → SHA-256 cache → deterministic rules → Gemini semantic review</p></div>
        <div><h3 className="eyebrow mb-3">Technology</h3><div className="flex flex-wrap gap-1.5">{["FastAPI", "Gemini AI", "Redis", "SQL", "React"].map((item) => <span key={item} className="rounded-md border border-slate-200 px-2 py-1 text-[10px] text-slate-500 dark:border-slate-800 dark:text-slate-400">{item}</span>)}</div></div>
        <div><h3 className="eyebrow mb-3">Shortcuts</h3><div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400"><Keyboard size={14} /> <kbd className="rounded border border-slate-200 px-1.5 py-0.5 dark:border-slate-700">/</kbd> or <kbd className="rounded border border-slate-200 px-1.5 py-0.5 dark:border-slate-700">Ctrl K</kbd> to scan</div><div className="mt-2 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400"><ShieldCheck size={14} /> Static checks + semantic AI</div></div>
      </div>
      <div className="border-t border-slate-200 dark:border-slate-800"><div className="mx-auto flex max-w-7xl flex-col justify-between gap-2 px-4 py-4 text-[10px] text-slate-400 sm:flex-row sm:px-6 lg:px-8"><span>© {new Date().getFullYear()} PR·Pulse Intelligence. Built for better reviews.</span><span className="flex items-center gap-1.5"><Sparkles size={12} /> Powered by Gemini <GitBranch size={12} className="ml-1" /></span></div></div>
    </footer>
  );
}
