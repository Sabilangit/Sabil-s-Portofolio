export function useMedia() {
  const base = useRuntimeConfig().app.baseURL
  return (path: string) => base + path
}
