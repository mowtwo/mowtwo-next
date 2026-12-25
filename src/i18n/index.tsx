import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { LocaleContext, type Ctx } from './context.ts'

import { BASE_SEO, HOME, isBase, SEO } from '../data/seo.ts'
import type { L, Locale } from './types.ts'
export type { L, Locale }

const KEY = 'm2.locale'

function initial(): Locale {
  if (/^\/zh(\/|$)/.test(window.location.pathname)) return 'zh' // the address wins over what was picked before
  try {
    const saved = localStorage.getItem(KEY)
    if (saved === 'en' || saved === 'zh') return saved
  } catch {
    /* storage blocked — fall through to the browser language */
  }
  return navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en'
}


export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(initial)

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l)
    window.history.replaceState(null, '', HOME[l] + window.location.search + window.location.hash)
    try {
      localStorage.setItem(KEY, l)
    } catch {
      /* ignore */
    }
  }, [])

  useEffect(() => {
    document.documentElement.lang = locale === 'zh' ? 'zh-CN' : 'en'
    document.title = (isBase(window.location.pathname) ? BASE_SEO : SEO)[locale].title
  }, [locale])

  const value = useMemo<Ctx>(() => ({ locale, setLocale, t: (s) => s[locale] }), [locale, setLocale])
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
}
