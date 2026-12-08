const PR_URL_PATTERN = /^https:\/\/github\.com\/([^/\s]+)\/([^/\s]+)\/pull\/(\d+)(?:\/)?(?:[?#].*)?$/i;

export function validatePullRequestUrl(value) {
  const match = value.trim().match(PR_URL_PATTERN);
  if (!match) return { valid: false, owner: "", repo: "", number: "" };
  return { valid: true, owner: match[1], repo: match[2], number: match[3] };
}
