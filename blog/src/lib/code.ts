import { codeToHtml, createCssVariablesTheme } from 'shiki'

/** colours live in styles.css, so code follows the article's accent */
const theme = createCssVariablesTheme({ name: 'm2', variablePrefix: '--code-' })
const plain = (s: string) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')

/** `<pre><code class="language-x">` in, coloured lines out; anything unknown stays as it was */
export async function highlight(html: string): Promise<string> {
  const blocks = [...html.matchAll(/<pre><code(?: class="language-([\w+#-]+)")?>([\s\S]*?)<\/code><\/pre>/g)]
  const done = await Promise.all(
    blocks.map(async ([whole, lang, code]) => {
      const inner = lang ? await codeToHtml(plain(code).trimEnd(), { lang, theme }).catch(() => whole) : whole
      return `<div class="code"${lang ? ` data-lang="${lang}"` : ''}>${inner}</div>`
    }),
  )
  let i = 0
  return html.replace(/<pre><code(?: class="language-[\w+#-]+")?>[\s\S]*?<\/code><\/pre>/g, () => done[i++])
}
