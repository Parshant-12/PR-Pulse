import { CheckCircle2, Database, GitBranch, Layers3, ScanSearch, Sparkles } from "lucide-react";
import { ARCHITECTURE_STEPS, STATIC_RULES } from "../../constants/appConfig";
import Modal from "./Modal";

const icons = [GitBranch, Database, ScanSearch, Sparkles, Layers3, CheckCircle2];

export default function ArchitectureModal({ open, onClose }) {
  return <Modal open={open} onClose={onClose} title="How PR·Pulse works">
    <p className="mb-5 text-sm leading-6 text-slate-500 dark:text-slate-400">Every review follows a hybrid pipeline designed to balance repeatable checks with contextual reasoning.</p>
    <ol className="grid gap-2 sm:grid-cols-2">{ARCHITECTURE_STEPS.map((step, index) => {
      const Icon = icons[index];
      return <li key={step.title} className="flex gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300"><Icon size={16} /></span><div><p className="text-xs font-semibold text-slate-900 dark:text-white">{index + 1}. {step.title}</p><p className="mt-1 text-[11px] leading-4 text-slate-500 dark:text-slate-400">{step.detail}</p></div></li>;
    })}</ol>
    <div className="mt-7"><p className="eyebrow mb-3">Active deterministic static rules</p><div className="space-y-2">{STATIC_RULES.map((rule) => <div key={rule.name} className="rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-950/70"><p className="text-xs font-semibold text-slate-800 dark:text-slate-100">{rule.name}</p><p className="mt-1 text-[11px] leading-5 text-slate-500 dark:text-slate-400">{rule.detail}</p></div>)}</div></div>
  </Modal>;
}
