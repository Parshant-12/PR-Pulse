import { useState } from "react";
import { ArrowUpRight, Check, Clipboard, Command, LoaderCircle, Sparkles, X } from "lucide-react";
import { validatePullRequestUrl } from "../../utils/urlValidator";
import { DEMO_PRS } from "../../constants/appConfig";

export default function HeroScanner({ value, onChange, onSubmit, onSelectDemo, inputRef, loading }) {
  const [clipboardError, setClipboardError] = useState("");
  const parsed = validatePullRequestUrl(value);
  async function pasteUrl() {
    setClipboardError("");
    try {
      onChange(await navigator.clipboard.readText());
    } catch {
      setClipboardError("Clipboard access was blocked. Paste the URL into the field.");
    }
  }
  return (
    <section id="scanner" className="scroll-mt-24 relative overflow-hidden rounded-3xl border border-slate-200 bg-white px-5 py-8 shadow-sm sm:px-9 sm:py-11 dark:border-slate-800 dark:bg-slate-900">
      <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full bg-indigo-500/10 blur-3xl" />
      <div className="relative mx-auto max-w-3xl text-center">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.13em] text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300"><Sparkles size={13} /> Intelligent code review, in one pulse</div>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-5xl dark:text-white">Ship with <span className="bg-gradient-to-r from-indigo-500 to-violet-500 bg-clip-text text-transparent">confidence.</span></h1>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-slate-500 sm:text-base dark:text-slate-400">Connect a public GitHub pull request. PR·Pulse combines deterministic security checks with semantic AI review.</p>
        <form className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-2 shadow-lg shadow-slate-900/5 dark:border-slate-700 dark:bg-slate-950" onSubmit={(event) => { event.preventDefault(); onSubmit(); }}>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative min-w-0 flex-1">
              <input ref={inputRef} value={value} onChange={(event) => onChange(event.target.value)} aria-label="GitHub pull request URL" placeholder="https://github.com/owner/repo/pull/123" className="h-12 w-full rounded-xl border border-transparent bg-white px-4 pr-24 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:ring-4 focus:ring-indigo-500/10 dark:bg-slate-900 dark:text-white dark:focus:border-indigo-700" />
              <div className="absolute inset-y-0 right-2 flex items-center gap-1">
                <button type="button" onClick={pasteUrl} title="Paste URL" aria-label="Paste URL from clipboard" className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"><Clipboard size={15} /></button>
                {value && <button type="button" onClick={() => onChange("")} title="Clear URL" aria-label="Clear URL" className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"><X size={15} /></button>}
              </div>
            </div>
            <button type="submit" disabled={loading || !parsed.valid} className="flex h-12 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50">
              {loading ? <LoaderCircle size={16} className="animate-spin" /> : <Sparkles size={16} />}{loading ? "Reviewing…" : "Run audit"} {!loading && <ArrowUpRight size={15} />}
            </button>
          </div>
          <div className="flex min-h-8 flex-wrap items-center justify-between gap-2 px-2 pt-2 text-left">
            <div aria-live="polite">
              {parsed.valid ? <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400"><Check size={13} /> Detected: {parsed.owner}/{parsed.repo} · PR #{parsed.number}</span>
                : value.trim() ? <span className="text-[11px] text-amber-600 dark:text-amber-400">Enter a GitHub pull request URL in the format github.com/owner/repo/pull/123</span>
                  : <span className="text-[11px] text-slate-400">{clipboardError || "Paste a public GitHub PR URL to get started."}</span>}
            </div>
            <span className="hidden items-center gap-1 text-[10px] text-slate-400 sm:flex"><Command size={12} /> Ctrl K to focus</span>
          </div>
        </form>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <span className="mr-1 text-[9px] font-bold uppercase tracking-[0.14em] text-slate-400">Try a demo</span>
          {DEMO_PRS.map((demo) => <button key={demo.url} onClick={() => onSelectDemo(demo.url)} className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[10px] font-medium text-slate-500 transition hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400 dark:hover:border-indigo-700 dark:hover:text-indigo-300">{demo.label}</button>)}
        </div>
      </div>
    </section>
  );
}
