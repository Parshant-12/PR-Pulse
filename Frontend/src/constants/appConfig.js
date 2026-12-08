import { Activity, Bug, Gauge, Shield, Sparkles } from "lucide-react";

export const DEMO_PRS = [
  { label: "FastAPI · Auth", url: "https://github.com/fastapi/fastapi/pull/11200" },
  { label: "Flask · PR #5005", url: "https://github.com/pallets/flask/pull/5005" },
  { label: "Octocat · Hello World", url: "https://github.com/octocat/Hello-World/pull/1" },
];

export const SEVERITIES = ["CRITICAL", "HIGH", "MEDIUM", "LOW"];
export const CATEGORIES = ["Security", "Logic", "Performance", "Maintainability"];
export const SEVERITY_COLORS = {
  CRITICAL: "#ef4444",
  HIGH: "#f97316",
  MEDIUM: "#eab308",
  LOW: "#3b82f6",
};
export const CATEGORY_ICONS = {
  Security: Shield,
  Logic: Bug,
  Performance: Gauge,
  Maintainability: Activity,
};
export const STATIC_RULES = [
  { name: "Hardcoded secrets", detail: "Flags credential-like values assigned directly in source. Move secrets to environment variables." },
  { name: "Dynamic code execution", detail: "Detects eval() and exec() calls that can execute untrusted input." },
  { name: "SQL injection", detail: "Identifies query strings assembled with interpolation or concatenation; use parameterized queries." },
  { name: "Debug leftovers", detail: "Finds print() and console.log() calls that should be removed or replaced with structured logging." },
];
export const PIPELINE_STEPS = [
  { title: "Fetch GitHub diff", detail: "Retrieve the pull request patch" },
  { title: "Check SHA-256 cache", detail: "Reuse a prior review when possible" },
  { title: "Static security gate", detail: "Run deterministic rules on changed lines" },
  { title: "Gemini semantic audit", detail: "Inspect for contextual issues" },
];
export const ARCHITECTURE_STEPS = [
  { title: "Submit a pull request", detail: "Validate the GitHub URL and resolve repository and PR metadata." },
  { title: "Fetch the unified diff", detail: "Retrieve changed files and additions/deletions from GitHub." },
  { title: "Fingerprint and check cache", detail: "Calculate a SHA-256 digest and reuse a matching prior audit." },
  { title: "Run deterministic rules", detail: "Inspect changed lines for known security and maintainability risks." },
  { title: "Run semantic AI review", detail: "Ask Gemini to identify contextual bugs and edge cases." },
  { title: "Score, return and persist", detail: "Combine findings, calculate health, and save the report to history." },
];
export const FEATURES = [
  { icon: Activity, title: "Diff extraction", detail: "Reviews only changed lines, with file and line-level context.", tone: "text-cyan-600 dark:text-cyan-400", label: "01 / CONTEXT" },
  { icon: Shield, title: "Deterministic static gate", detail: "Fast, predictable checks catch known risky patterns before AI review.", tone: "text-indigo-600 dark:text-indigo-400", label: "02 / GUARDED" },
  { icon: Sparkles, title: "Gemini semantic audit", detail: "A second pass reasons about bugs and edge cases static rules miss.", tone: "text-violet-600 dark:text-violet-400", label: "03 / INTELLIGENT" },
  { icon: Gauge, title: "Sub-3ms SHA caching", detail: "Repeat reviews can return from cache, keyed to the exact diff.", tone: "text-emerald-600 dark:text-emerald-400", label: "04 / INSTANT" },
];
