// Google Analytics is only loaded after the visitor accepts it.
import { ref } from 'vue'

type Choice = 'granted' | 'denied'
type GtagWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void; [key: string]: unknown }

const KEY = 'cookie_consent'
const rawId = import.meta.env.PUBLIC_ENV__GOOGLE_ANALYTICS as string | undefined
export const gaId = rawId && !rawId.includes('XXXX') ? rawId : null

const bannerOpen = ref(false)

// These URLs carry a private token, which must not end up in analytics.
const isPrivatePage = () => /\/(preview|inschrijving)\/?$/.test(window.location.pathname)

function loadAnalytics() {
  if (!gaId || isPrivatePage()) return
  const w = window as unknown as GtagWindow
  w[`ga-disable-${gaId}`] = false
  if (w.gtag) return
  w.dataLayer = w.dataLayer || []
  w.gtag = function () {
    // gtag.js requires the arguments object itself, not an array.
    w.dataLayer!.push(arguments)
  }
  w.gtag('js', new Date())
  w.gtag('config', gaId)
  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`
  document.head.appendChild(script)
}

function removeAnalytics() {
  if (!gaId) return
  ;(window as unknown as GtagWindow)[`ga-disable-${gaId}`] = true
  const domains = ['', window.location.hostname, `.${window.location.hostname.replace(/^www\./, '')}`]
  for (const cookie of document.cookie.split(';')) {
    const name = cookie.split('=')[0].trim()
    if (name !== '_ga' && !name.startsWith('_ga_')) continue
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; path=/${domain ? `; domain=${domain}` : ''}`
    }
  }
}

function stored(): Choice | null {
  try {
    const value = localStorage.getItem(KEY)
    return value === 'granted' || value === 'denied' ? value : null
  } catch {
    return null
  }
}

export function useConsent() {
  /** Call once in the browser. */
  function init() {
    if (!gaId) return
    const choice = stored()
    if (choice === 'granted') loadAnalytics()
    // Also clears cookies set before the banner existed.
    else removeAnalytics()
    bannerOpen.value = choice === null
  }

  function choose(choice: Choice) {
    try {
      localStorage.setItem(KEY, choice)
    } catch {}
    bannerOpen.value = false
    if (choice === 'granted') loadAnalytics()
    else removeAnalytics()
  }

  return { bannerOpen, init, choose, reopen: () => (bannerOpen.value = true) }
}
