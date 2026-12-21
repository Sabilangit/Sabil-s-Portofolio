export default defineEventHandler((event) => {
  setHeader(event, 'content-type', 'application/xml')
  const root = useRuntimeConfig(event).public.siteUrl
  const paths = ['/', '/work', '/work/musa', '/work/kompak', '/work/kontribusiq', '/lab', '/about']
  const urls = paths.map((path) => '<url><loc>' + root + path + '</loc></url>')
  return '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + urls.join('') + '</urlset>'
})
