type Caption = { id: string; en: string }
export async function getCaptions() {
  const token = process.env.STORYBLOK_TOKEN
  const captions: Record<string, Caption> = {}
  if (!token) return captions
  const url = new URL('https://api.storyblok.com/v2/cdn/stories/portfolio')
  url.searchParams.set('token', token)
  url.searchParams.set('version', 'published')
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(6000) })
    if (!response.ok) throw new Error()
    const { story } = await response.json()
    for (const slug of ['musa', 'kompak', 'kontribusiq']) {
      const id = story.content[slug + '_id']
      const en = story.content[slug + '_en']
      if (typeof id === 'string' && typeof en === 'string' && id.trim() && en.trim())
        captions[slug] = { id, en }
    }
  } catch {
    console.warn('Storyblok unavailable. Using local project captions.')
  }
  return captions
}
