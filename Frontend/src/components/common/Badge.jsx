import { SEVERITY_COLORS } from "../../constants/appConfig";

export default function Badge({ children, kind = "neutral", className = "" }) {
  const severity = SEVERITY_COLORS[children];
  const style = severity ? { color: severity, backgroundColor: `${severity}18`, borderColor: `${severity}40` } : undefined;
  const tone = kind === "source"
    ? "border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
    : "border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300";
  return <span style={style} className={`inline-flex items-center rounded-md border px-2 py-1 text-[10px] font-bold uppercase tracking-wide ${severity ? "" : tone} ${className}`}>{children}</span>;
}
