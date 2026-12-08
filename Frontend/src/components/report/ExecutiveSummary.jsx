import { ArrowDown, FileCode2, Sparkles } from "lucide-react";

export default function ExecutiveSummary({ report, onJumpFile }) {
  const files = [...new Set(report.issues.map((issue) => issue.file_path))];
  return (
    <section className="surface rounded-2xl p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row">
        <div className="max-w-3xl">
          <div className="mb-3 flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-lg bg-violet-100 text-violet-600 dark:bg-violet-950 dark:text-violet-300"><Sparkles size={16} /></span><div><p className="eyebrow">AI-generated</p><h2 className="text-sm font-semibold text-slate-900 dark:text-white">Executive summary</h2></div></div>
          <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">{report.summary}</p>
        </div>
        <div className="shrink-0 rounded-xl bg-slate-50 p-3 dark:bg-slate-950/70 sm:min-w-48">
          <p className="eyebrow mb-2 flex items-center gap-1.5"><FileCode2 size={12} /> Impacted files</p>
          {files.length ? <div className="flex flex-col gap-1.5">{files.slice(0, 4).map((file) => <button key={file} onClick={() => onJumpFile(file)} className="truncate text-left font-mono text-[10px] text-indigo-600 hover:underline dark:text-indigo-300">{file}</button>)}{files.length > 4 && <span className="text-[10px] text-slate-400">+{files.length - 4} more</span>}</div> : <span className="text-[11px] text-slate-400">No impacted files</span>}
        </div>
      </div>
      {report.issues.length > 0 && <button onClick={() => onJumpFile(report.issues[0].file_path)} className="mt-4 inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 hover:underline dark:text-indigo-300">Jump to findings <ArrowDown size={12} /></button>}
    </section>
  );
}
