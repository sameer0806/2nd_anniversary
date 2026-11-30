const ID_PATTERNS = [/\/file\/d\/([\w-]{10,})/, /[?&]id=([\w-]{10,})/, /\/d\/([\w-]{10,})/];

export function extractDriveId(url) {
  for (const re of ID_PATTERNS) {
    const m = re.exec(url);
    if (m) return m[1];
  }
  return null;
}

/**
 * Turns whatever the user pasted into an ordered list of image URLs to try.
 * Google Drive share links are converted to direct-image URLs; the component
 * walks the list on error and finally falls back to the designed placeholder.
 * The file must be shared as "Anyone with the link can view".
 */
export function toImageCandidates(raw, width = 1600) {
  if (!raw || typeof raw !== 'string') return [];
  const url = raw.trim();
  if (!url) return [];
  if (url.startsWith('/')) return [url]; // local file served from /public

  let host;
  try {
    host = new URL(url).hostname;
  } catch {
    return [];
  }

  const isDrive = ['drive.google.com', 'docs.google.com', 'drive.usercontent.google.com'].includes(host);
  if (!isDrive) return [url];

  const id = extractDriveId(url);
  if (!id) return [url];

  return [
    `https://drive.google.com/thumbnail?id=${id}&sz=w${width}`,
    `https://lh3.googleusercontent.com/d/${id}=w${width}`,
    `https://drive.google.com/uc?export=view&id=${id}`,
  ];
}
