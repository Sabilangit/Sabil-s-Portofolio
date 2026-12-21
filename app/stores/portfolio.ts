export const usePortfolio = defineStore('portfolio', () => {
  const lang = ref<'id' | 'en'>('id')
  const theme = ref<'light' | 'dark'>('light')
  const sound = ref(false)
  const bill = ref(0)
  const card = ref(-1)
  const person = ref(0)
  const tr = (id: string, en: string) => (lang.value === 'id' ? id : en)
  function init() {
    try {
      if (localStorage.getItem('lang') === 'en') lang.value = 'en'
      if (localStorage.getItem('theme') === 'dark') theme.value = 'dark'
    } catch {
      /* Storage is optional. */
    }
    watch([lang, theme], () => {
      try {
        localStorage.setItem('lang', lang.value)
        localStorage.setItem('theme', theme.value)
      } catch {
        /* Private tab. */
      }
    })
    watch(sound, (value) => uiAudio.setEnabled(value))
  }
  return { lang, theme, sound, bill, card, person, tr, init }
})
