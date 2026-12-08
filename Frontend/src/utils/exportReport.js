function download(content, filename, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function exportJson(report) {
  download(JSON.stringify(report, null, 2), `pr-pulse-${report.repo_name.replace("/", "-")}-${report.pr_number}.json`, "application/json");
}

export function exportMarkdown(report) {
  const issues = report.issues.map((issue) => [
    `### ${issue.severity} · ${issue.issue_title}`,
    `**File:** \`${issue.file_path}:${issue.line_number}\`  `,
    `**Category:** ${issue.category} · **Source:** ${issue.source}`,
    "",
    issue.explanation,
    "",
    "```",
    issue.suggested_fix,
    "```",
  ].join("\n")).join("\n\n");
  const markdown = [
    `# PR-Pulse Audit: ${report.repo_name} #${report.pr_number}`,
    "",
    `- **Pull request:** ${report.pr_url}`,
    `- **Health score:** ${report.health_score}/100`,
    `- **Commit SHA:** ${report.commit_hash}`,
    `- **Files analyzed:** ${report.files_analyzed}`,
    `- **Diff:** +${report.additions} / -${report.deletions}`,
    `- **Latency:** ${report.execution_time_ms} ms${report.cached ? " (cache hit)" : ""}`,
    "",
    "## Executive summary",
    "",
    report.summary,
    "",
    `## Findings (${report.issues.length})`,
    "",
    issues || "No issues detected.",
  ].join("\n");
  download(markdown, `pr-pulse-${report.repo_name.replace("/", "-")}-${report.pr_number}.md`, "text/markdown");
}

export function printReport() {
  window.print();
}
