import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, ArrowDown, GitPullRequest } from "lucide-react";
import { ThemeProvider } from "./context/ThemeContext";
import { ToastProvider, useToast } from "./context/ToastContext";
import { getAuditHistory, reviewPullRequest } from "./services/api";
import { validatePullRequestUrl } from "./utils/urlValidator";
import useKeyboardShortcuts from "./hooks/useKeyboardShortcuts";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import HeroScanner from "./components/landing/HeroScanner";
import FeatureBentoGrid from "./components/landing/FeatureBentoGrid";
import SkeletonLoader from "./components/common/SkeletonLoader";
import ArchitectureModal from "./components/common/ArchitectureModal";
import ReportActionHeader from "./components/report/ReportActionHeader";
import MetricBentoGrid from "./components/report/MetricBentoGrid";
import ExecutiveSummary from "./components/report/ExecutiveSummary";
import IssueControlBar from "./components/report/IssueControlBar";
import IssueCardList from "./components/report/IssueCardList";
import AuditHistorySection from "./components/history/AuditHistorySection";

const INITIAL_FILTERS = { severity: "ALL", category: "ALL", source: "ALL", query: "" };
const AnalyticsCharts = lazy(() => import("./components/report/AnalyticsCharts"));

function Workspace() {
  const [prUrl, setPrUrl] = useState("");
  const [report, setReport] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState("");
  const [backendHealthy, setBackendHealthy] = useState(false);
  const [architectureOpen, setArchitectureOpen] = useState(false);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [viewMode, setViewMode] = useState("split");
  const [sort, setSort] = useState("severity");
  const inputRef = useRef(null);
  const { notify } = useToast();

  const fetchHistory = useCallback(async () => {
    try {
      const entries = await getAuditHistory();
      if (!Array.isArray(entries)) throw new Error("The history API returned an unexpected response.");
      setHistory(entries);
      setBackendHealthy(true);
    } catch {
      setBackendHealthy(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getAuditHistory().then((entries) => {
      if (!Array.isArray(entries)) throw new Error("The history API returned an unexpected response.");
      if (active) {
        setHistory(entries);
        setBackendHealthy(true);
      }
    }).catch(() => {
      if (active) setBackendHealthy(false);
    });
    return () => { active = false; };
  }, []);
  const clearInput = useCallback(() => setPrUrl(""), []);
  const closeModal = useCallback(() => setArchitectureOpen(false), []);
  useKeyboardShortcuts(inputRef, clearInput, closeModal);

  const runAudit = useCallback(async (url = prUrl, forceRefresh = false) => {
    const parsed = validatePullRequestUrl(url);
    if (!parsed.valid) {
      setError("Enter a valid GitHub pull request URL to start an audit.");
      inputRef.current?.focus();
      return;
    }
    setPrUrl(url);
    setLoading(true);
    setLoadingStep(0);
    setError("");
    let step = 0;
    const progressTimer = window.setInterval(() => {
      step = Math.min(step + 1, 3);
      setLoadingStep(step);
    }, 850);
    try {
      const data = await reviewPullRequest(url, forceRefresh);
      setReport(data);
      setBackendHealthy(true);
      setFilters(INITIAL_FILTERS);
      notify(data.cached ? "Audit loaded from SHA-256 cache." : "Pull request audit completed.", "success");
      await fetchHistory();
    } catch (requestError) {
      setBackendHealthy(!(requestError instanceof TypeError));
      setError(requestError.message || "Unable to complete the pull request audit.");
      notify(requestError.message || "Unable to complete the audit.", "error");
    } finally {
      window.clearInterval(progressTimer);
      setLoading(false);
    }
  }, [fetchHistory, notify, prUrl]);

  const filteredIssues = useMemo(() => {
    if (!report) return [];
    const result = report.issues.filter((issue) => {
      const matchesSeverity = filters.severity === "ALL" || issue.severity === filters.severity;
      const matchesCategory = filters.category === "ALL" || issue.category === filters.category;
      const matchesSource = filters.source === "ALL" || issue.source === filters.source;
      const query = filters.query.trim().toLowerCase();
      const matchesQuery = !query || `${issue.file_path} ${issue.issue_title}`.toLowerCase().includes(query);
      return matchesSeverity && matchesCategory && matchesSource && matchesQuery;
    });
    const severityRank = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
    return result.sort((first, second) => sort === "line"
      ? first.file_path.localeCompare(second.file_path) || first.line_number - second.line_number
      : severityRank[first.severity] - severityRank[second.severity]);
  }, [filters, report, sort]);

  function jumpToFile(file) {
    setFilters(INITIAL_FILTERS);
    window.setTimeout(() => document.getElementById(`file-${encodeURIComponent(file)}`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
  }
  function resetFilters() {
    setFilters(INITIAL_FILTERS);
    setSort("severity");
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <Navbar backendHealthy={backendHealthy} onOpenArchitecture={() => setArchitectureOpen(true)} />
      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <HeroScanner value={prUrl} onChange={(value) => { setPrUrl(value); setError(""); }} onSubmit={() => runAudit()} onSelectDemo={(url) => runAudit(url)} inputRef={inputRef} loading={loading} />

        {error && <div role="alert" className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-200"><AlertTriangle size={17} className="mt-0.5 shrink-0" /><span className="flex-1">{error}</span><button onClick={() => setError("")} aria-label="Dismiss error" className="text-xs font-semibold">Dismiss</button></div>}

        {loading && <SkeletonLoader step={loadingStep} />}
        {!loading && report && <div className="space-y-5">
          <ReportActionHeader report={report} onForceRescan={() => runAudit(report.pr_url, true)} loading={loading} />
          <MetricBentoGrid report={report} />
          <ExecutiveSummary report={report} onJumpFile={jumpToFile} />
          <Suspense fallback={<div className="grid gap-3 lg:grid-cols-2"><div className="surface shimmer h-72 rounded-2xl" /><div className="surface shimmer h-72 rounded-2xl" /></div>}>
            <AnalyticsCharts issues={report.issues} />
          </Suspense>
          <IssueControlBar filters={filters} onChange={setFilters} viewMode={viewMode} onViewModeChange={setViewMode} sort={sort} onSortChange={setSort} />
          <IssueCardList issues={report.issues} filteredIssues={filteredIssues} filters={filters} onResetFilters={resetFilters} viewMode={viewMode} />
        </div>}

        {!report && !loading && <FeatureBentoGrid />}
        <AuditHistorySection history={history} onLoad={(url) => runAudit(url)} />
        {report && <div className="flex items-center justify-center gap-2 py-2 text-[10px] text-slate-400"><GitPullRequest size={13} /> Review is complete · <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="inline-flex items-center gap-1 hover:text-indigo-500">Back to top <ArrowDown size={11} className="rotate-180" /></button></div>}
      </main>
      <Footer />
      <ArchitectureModal open={architectureOpen} onClose={closeModal} />
    </div>
  );
}

export default function App() {
  return <ThemeProvider><ToastProvider><Workspace /></ToastProvider></ThemeProvider>;
}
