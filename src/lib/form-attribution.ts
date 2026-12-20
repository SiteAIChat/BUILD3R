// Preserve only the last tagged visit in this tab across internal navigation.
// Never merge two campaigns or persist the complete landing URL.
const storageKey = "form-utm-v1";
const fields = ["source", "medium", "campaign", "content", "term"];

function readTags(params: URLSearchParams) {
  const tags: Record<string, string> = {};
  for (const field of fields) {
    const value = params.get("utm_" + field)?.trim().slice(0, 256);
    if (value) tags[field] = value;
  }
  return Object.keys(tags).length ? tags : undefined;
}

export function formAttribution(url: string | URL) {
  const current = readTags(new URL(url).searchParams);
  try {
    if (current) {
      const params = new URLSearchParams();
      for (const [key, value] of Object.entries(current)) params.set("utm_" + key, value);
      window.sessionStorage.setItem(storageKey, params.toString());
    } else {
      return readTags(new URLSearchParams(window.sessionStorage.getItem(storageKey) ?? ""));
    }
  } catch {
    // Storage may be blocked. Keep submitting with current-page tags.
  }
  return current;
}
