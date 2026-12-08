import { useState } from "react";
import { BookOpen, Database, GitPullRequest, Menu, Moon, ScanSearch, Sun, Workflow, X } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

export default function Navbar({ backendHealthy, onOpenArchitecture }) {
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    setMenuOpen(false);
  };
  const sectionLink = (id, label, Icon) => (
    <a href={`#${id}`} onClick={(event) => { event.preventDefault(); scrollTo(id); }} className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-indigo-600 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-indigo-300">
      <Icon size={14} />{label}
    </a>
  );
  const architectureLink = <button onClick={() => { onOpenArchitecture(); setMenuOpen(false); }} className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-indigo-600 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-indigo-300"><Workflow size={14} />Architecture &amp; Rules</button>;
  const apiDocsLink = <a href="http://localhost:8000/docs" target="_blank" rel="noreferrer" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-indigo-600 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-indigo-300"><BookOpen size={14} />API Docs</a>;
  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-950/85">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8" aria-label="Main navigation">
        <a href="#scanner" onClick={(event) => { event.preventDefault(); scrollTo("scanner"); }} className="flex min-w-0 shrink-0 items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"><GitPullRequest size={20} /></span>
          <span className="min-w-0"><span className="block truncate text-sm font-bold tracking-tight text-slate-900 dark:text-white">PR<span className="text-indigo-500">·</span>Pulse</span><span className="hidden text-[10px] text-slate-500 sm:block">INTELLIGENCE ENGINE</span></span>
        </a>
        <div className="hidden items-center gap-1 lg:flex">
          {sectionLink("scanner", "Scanner", ScanSearch)}
          {sectionLink("audit-history", "Audit Logs", Database)}
          {architectureLink}
          {apiDocsLink}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span role="status" aria-label={backendHealthy ? "API connected" : "API unavailable"} title={backendHealthy ? "API connected" : "API unavailable"} className={`flex h-9 w-9 items-center justify-center gap-2 rounded-full border text-[11px] font-medium sm:w-auto sm:px-3 ${backendHealthy ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300" : "border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"}`}>
            <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${backendHealthy ? "bg-emerald-500" : "bg-slate-400"}`} /><span className="hidden sm:inline">{backendHealthy ? "API connected" : "API unavailable"}</span>
          </span>
          <button onClick={toggleTheme} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`} className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900">
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <button onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={menuOpen} aria-controls="mobile-navigation" className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 lg:hidden dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900">
            {menuOpen ? <X size={17} /> : <Menu size={17} />}
          </button>
        </div>
      </nav>
      <div id="mobile-navigation" className={`${menuOpen ? "grid" : "hidden"} gap-1 border-t border-slate-200 px-4 py-2 sm:px-6 lg:hidden dark:border-slate-800`}>
        {sectionLink("scanner", "Scanner", ScanSearch)}
        {sectionLink("audit-history", "Audit Logs", Database)}
        {architectureLink}
        {apiDocsLink}
      </div>
    </header>
  );
}
