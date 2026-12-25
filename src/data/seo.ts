import { profile } from './content.ts'
import type { Locale } from '../i18n/types.ts'

/** each language has its own address, so search engines can list both */
export const HOME: Record<Locale, string> = { en: '/', zh: '/zh/' }

export const SEO: Record<Locale, { title: string; description: string }> = {
  en: {
    title: `M2 · ${profile.name.zh} ${profile.name.en} — ${profile.role.en} | RAG · Agent · SEO / AEO`,
    // kept under ~160 characters so search results show it whole
    description: `${profile.name.en} (${profile.name.zh}, M2) — ${profile.role.en}: React, FastAPI, RAG and agent systems. Senior Developer at RankAI, leading SEO / AEO.`,
  },
  zh: {
    title: `${profile.name.zh}（M2 / mowtwo）— ${profile.role.zh} | RAG · Agent · SEO / AEO`,
    // Baidu cuts at roughly 80 characters
    description: `${profile.name.zh}（M2、mowtwo）的个人网站。${profile.role.zh}，做 React 前端、FastAPI 后端、RAG 与 Agent 系统，现任 RankAI 高级开发，负责 SEO / AEO。`,
  },
}
