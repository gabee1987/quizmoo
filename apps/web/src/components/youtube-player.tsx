import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/cn'

const ORIGIN = 'https://www.youtube-nocookie.com'

/** The player's states we care about, as it reports them (`playerState`). */
const UNSTARTED = -1
const CUED = 5

/** Whether the projector has been given sound; kept for the next questions, since a click is needed once. */
let soundOn = true

interface Player {
  /** The player has answered at least once, so commands reach it. */
  ready: boolean
  /** The video's length in seconds once the player knows it, else null. */
  duration: number | null
  state: number | null
  command: (func: string, ...args: (number | boolean | string)[]) => void
}

/**
 * Talks to YouTube's embedded player with its postMessage protocol, so no script of YouTube's runs in
 * our page (the Content-Security-Policy only allows the frame). `enablejsapi=1` makes the frame answer
 * once told it is listened to.
 */
function usePlayer(frame: React.RefObject<HTMLIFrameElement | null>): Player {
  const [ready, setReady] = useState(false)
  const [duration, setDuration] = useState<number | null>(null)
  const [state, setState] = useState<number | null>(null)

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== ORIGIN || event.source !== frame.current?.contentWindow || typeof event.data !== 'string') return
      let data: { event?: string; info?: { duration?: number; playerState?: number } }
      try {
        data = JSON.parse(event.data)
      } catch {
        return
      }
      setReady(true)
      const info = data.info
      if (info?.duration && info.duration > 0) setDuration(info.duration)
      if (typeof info?.playerState === 'number') setState(info.playerState)
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [frame])

  const post = useCallback(
    (message: object) => frame.current?.contentWindow?.postMessage(JSON.stringify(message), ORIGIN),
    [frame],
  )

  // The frame only starts answering once it is told it is listened to: tell it until it does.
  useEffect(() => {
    if (ready) return
    const listen = () => post({ event: 'listening', id: 1, channel: 'widget' })
    listen()
    const timer = setInterval(listen, 500)
    return () => clearInterval(timer)
  }, [ready, post])

  const command = useCallback(
    (func: string, ...args: (number | boolean | string)[]) => post({ event: 'command', func, args }),
    [post],
  )
  return { ready, duration, state, command }
}

function embedUrl(videoId: string, { controls, autoplay, muted, start }: { controls: boolean; autoplay: boolean; muted: boolean; start: number }) {
  const params = new URLSearchParams({
    enablejsapi: '1',
    origin: window.location.origin,
    controls: controls ? '1' : '0',
    disablekb: controls ? '0' : '1',
    autoplay: autoplay ? '1' : '0',
    mute: muted ? '1' : '0',
    start: String(Math.max(0, Math.floor(start))),
    playsinline: '1',
    rel: '0',
    iv_load_policy: '3',
    cc_load_policy: '0',
    fs: '0',
  })
  return `${ORIGIN}/embed/${videoId}?${params}`
}

/**
 * The projector's video: starts with the question, at the second the server's clock says it is at, and
 * follows the host's pause. Starts without sound (browsers only allow sound after a click) and offers a
 * button for it; the choice is kept for the following questions. Shows nothing of the video's own
 * controls, so nobody can skip ahead.
 */
export function QuestionVideo({
  videoId,
  elapsedSec,
  syncKey,
  paused,
  portrait = false,
  className,
}: {
  videoId: string
  /** A Short: shown upright (9:16) instead of wide. */
  portrait?: boolean
  /** Seconds of the question gone by now, by the server's clock; read when the video starts or resumes. */
  elapsedSec: () => number
  /** The question's end time: it moves when the host resumes or shows the question again, and the video follows. */
  syncKey: number
  paused: boolean
  className?: string
}) {
  const { t } = useTranslation()
  const frame = useRef<HTMLIFrameElement>(null)
  const player = usePlayer(frame)
  const [muted, setMuted] = useState(!soundOn)
  // The address must not change while the frame lives: a new one would reload the video.
  const [src] = useState(() => embedUrl(videoId, { controls: false, autoplay: !paused, muted: !soundOn, start: elapsedSec() }))
  const { ready, state, command } = player

  useEffect(() => {
    if (!ready) return
    // Captions can give the answer away too.
    command('unloadModule', 'captions')
    command('unloadModule', 'cc')
    if (paused) {
      command('pauseVideo')
    } else {
      command('seekTo', elapsedSec(), true)
      command('playVideo')
    }
    // elapsedSec reads the clock when called; only these moves the video.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, paused, syncKey, command])

  // A player that was refused sound stays stopped: carry on without it.
  useEffect(() => {
    // Playing and buffering are fine; only a player that never started (-1) or sits cued (5) was refused.
    if (!ready || paused || muted || (state !== null && state !== UNSTARTED && state !== CUED)) return
    const timer = setTimeout(() => {
      soundOn = false
      setMuted(true)
      command('mute')
      command('playVideo')
    }, 2000)
    return () => clearTimeout(timer)
  }, [ready, paused, state, muted, command])

  return (
    // A size container: the video is the biggest 16:9 box the space allows, whichever side runs out first.
    <div className={cn('flex min-h-0 min-w-0 items-center justify-center [container-type:size]', className)}>
      <div
        className={cn(
          'relative overflow-hidden rounded-2xl bg-black shadow-soft',
          portrait ? 'aspect-[9/16] w-[min(100cqw,calc(100cqh*9/16))]' : 'aspect-video w-[min(100cqw,calc(100cqh*16/9))]',
        )}
      >
        {/*
          YouTube draws the video's title (which may give the answer away) over the top of the player when it
          starts, and a gradient at the bottom. The frame is made taller than the video, which then sits
          centred between black bars, and the box crops the bars: the overlays are drawn in the part cut off.
        */}
        <iframe
          ref={frame}
          src={src}
          title={t('screen.video')}
          allow="autoplay; encrypted-media"
          referrerPolicy="strict-origin-when-cross-origin"
          // Nobody clicks the video: the host's screen is for watching.
          className="pointer-events-none absolute left-0 w-full border-0"
          style={{ top: '-22%', height: '144%' }}
        />
        {muted && (
          <button
            type="button"
            onClick={() => {
              soundOn = true
              setMuted(false)
              command('unMute')
            }}
            className="absolute right-3 bottom-3 rounded-full bg-black/70 px-4 py-2 text-lg font-bold text-white hover:bg-black"
          >
            {t('screen.videoSound')}
          </button>
        )}
      </div>
    </div>
  )
}

/**
 * The editor's preview of the video, with its own controls. Reports the video's length once the player
 * knows it, which the editor offers as the question's time.
 */
export function VideoPreview({ videoId, portrait = false, onDuration }: { videoId: string; portrait?: boolean; onDuration: (sec: number | null) => void }) {
  const { t } = useTranslation()
  const frame = useRef<HTMLIFrameElement>(null)
  const { duration } = usePlayer(frame)
  useEffect(() => onDuration(duration), [duration, onDuration])
  return (
    <iframe
      ref={frame}
      src={embedUrl(videoId, { controls: true, autoplay: false, muted: false, start: 0 })}
      title={t('editor.videoPreview')}
      allow="encrypted-media"
      referrerPolicy="strict-origin-when-cross-origin"
      className={cn('rounded-xl border-0 bg-black', portrait ? 'aspect-[9/16] h-96 max-h-[60vh]' : 'aspect-video w-full max-w-md')}
    />
  )
}
