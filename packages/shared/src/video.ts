/** The longest time a question may run: a video question lasts as long as its video. */
export const MAX_TIME_LIMIT_SEC = 600

const YOUTUBE_HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtu.be', 'www.youtu.be'])
const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/

/**
 * Whether the link is a YouTube Short (`/shorts/<id>`), which is shown upright (9:16) instead of wide.
 * A Short opened as a normal watch link is not recognised: the player would show it wide anyway.
 */
export function isYoutubeShort(url: string): boolean {
  if (youtubeId(url) === null) return false
  try {
    return new URL(url.trim()).pathname.split('/').filter(Boolean)[0] === 'shorts'
  } catch {
    return false
  }
}

/**
 * The 11-character id of the YouTube video a link points to (watch, short, embed, live and youtu.be
 * links), or null when the text is not such a link. Only the id is ever used to build the player's
 * address, so the stored link cannot make the projector load anything else.
 */
export function youtubeId(url: string): string | null {
  let parsed: URL
  try {
    parsed = new URL(url.trim())
  } catch {
    return null
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null
  if (!YOUTUBE_HOSTS.has(parsed.hostname.toLowerCase())) return null
  const parts = parsed.pathname.split('/').filter(Boolean)
  const candidate = parsed.hostname.toLowerCase().endsWith('youtu.be')
    ? parts[0]
    : parts[0] === 'watch'
      ? parsed.searchParams.get('v')
      : ['embed', 'shorts', 'live', 'v'].includes(parts[0] ?? '')
        ? parts[1]
        : undefined
  return candidate && VIDEO_ID.test(candidate) ? candidate : null
}
