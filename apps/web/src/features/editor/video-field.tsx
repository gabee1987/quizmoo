import { MAX_TIME_LIMIT_SEC, isYoutubeShort, youtubeId } from '@quizmoo/shared'
import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { VideoPreview } from '@/components/youtube-player'

/**
 * The question's YouTube video: a link, a preview, and a button that sets the question's time to the
 * video's length (the player in the preview reports it). Keeps the typed text until it is a link.
 */
export function VideoField({
  videoUrl,
  timeLimitSec,
  onChange,
  onTime,
}: {
  videoUrl: string | undefined
  timeLimitSec: number
  onChange: (videoUrl: string | undefined) => void
  onTime: (sec: number) => void
}) {
  const { t } = useTranslation()
  const id = useId()
  const [text, setText] = useState(videoUrl ?? '')
  const [duration, setDuration] = useState<number | null>(null)
  const videoId = youtubeId(text)
  const invalid = text.trim() !== '' && videoId === null
  const videoSec = duration === null ? null : Math.min(MAX_TIME_LIMIT_SEC, Math.max(5, Math.ceil(duration)))

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id} className="font-semibold">
        {t('editor.video')}
      </Label>
      <Input
        id={id}
        type="url"
        inputMode="url"
        value={text}
        maxLength={200}
        placeholder="https://www.youtube.com/watch?v=…"
        onChange={(e) => {
          setText(e.target.value)
          setDuration(null)
          const next = e.target.value.trim()
          if (next === '') onChange(undefined)
          else if (youtubeId(next) !== null) onChange(next)
        }}
        aria-invalid={invalid ? true : undefined}
        aria-describedby={`${id}-hint`}
      />
      <p id={`${id}-hint`} className={invalid ? 'text-sm font-semibold text-destructive' : 'text-sm text-muted-foreground'}>
        {t(invalid ? 'editor.errors.videoUrl' : 'editor.videoHint')}
      </p>
      {videoId && (
        <div className="flex flex-col items-start gap-2">
          <VideoPreview key={videoId} videoId={videoId} portrait={isYoutubeShort(text)} onDuration={setDuration} />
          {videoSec !== null && (
            <Button type="button" variant="outline" disabled={videoSec === timeLimitSec} onClick={() => onTime(videoSec)}>
              {videoSec === timeLimitSec ? t('editor.videoTimeSet', { count: videoSec }) : t('editor.videoUseLength', { count: videoSec })}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
