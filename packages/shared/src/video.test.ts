import { describe, expect, it } from 'vitest'
import { questionSchema } from './quiz.js'
import { isYoutubeShort, youtubeId } from './video.js'

describe('youtubeId', () => {
  it.each([
    ['https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
    ['https://youtube.com/watch?v=dQw4w9WgXcQ&t=30s', 'dQw4w9WgXcQ'],
    ['https://m.youtube.com/watch?v=dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
    ['https://youtu.be/dQw4w9WgXcQ?si=abc', 'dQw4w9WgXcQ'],
    ['https://www.youtube.com/shorts/dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
    ['https://www.youtube.com/embed/dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
    ['  https://www.youtube.com/live/dQw4w9WgXcQ  ', 'dQw4w9WgXcQ'],
  ])('reads the id from %s', (url, id) => {
    expect(youtubeId(url)).toBe(id)
  })

  it.each([
    'dQw4w9WgXcQ',
    'https://vimeo.com/123456789',
    'https://www.youtube.com/watch',
    'https://www.youtube.com/watch?v=short',
    'https://www.youtube.com/playlist?list=PL1234567890A',
    'https://evil.example/watch?v=dQw4w9WgXcQ',
    'https://youtube.com.evil.example/watch?v=dQw4w9WgXcQ',
    'javascript:alert(1)',
    '',
  ])('rejects %s', (url) => {
    expect(youtubeId(url)).toBeNull()
  })
})

describe('isYoutubeShort', () => {
  it('knows Shorts by their path only', () => {
    expect(isYoutubeShort('https://www.youtube.com/shorts/T7MgM8seaGo')).toBe(true)
    expect(isYoutubeShort('https://youtube.com/shorts/T7MgM8seaGo?feature=share')).toBe(true)
    expect(isYoutubeShort('https://www.youtube.com/watch?v=T7MgM8seaGo')).toBe(false)
    expect(isYoutubeShort('https://youtu.be/T7MgM8seaGo')).toBe(false)
    expect(isYoutubeShort('https://evil.example/shorts/T7MgM8seaGo')).toBe(false)
  })
})

describe('video questions', () => {
  const base = { id: 'q1', type: 'truefalse', text: 'Who is it?', correct: true } as const

  it('accepts a YouTube link and a time up to ten minutes', () => {
    const q = questionSchema.parse({ ...base, videoUrl: ' https://youtu.be/dQw4w9WgXcQ ', timeLimitSec: 600 })
    expect(q.videoUrl).toBe('https://youtu.be/dQw4w9WgXcQ')
    expect(q.timeLimitSec).toBe(600)
  })

  it('still works without a video, and refuses other links and longer times', () => {
    expect(questionSchema.parse(base).videoUrl).toBeUndefined()
    expect(questionSchema.safeParse({ ...base, videoUrl: 'https://vimeo.com/1' }).success).toBe(false)
    expect(questionSchema.safeParse({ ...base, timeLimitSec: 601 }).success).toBe(false)
  })
})
