// @ts-check
import { defineConfig } from 'astro/config'
import vue from '@astrojs/vue'
import { unified } from '@astrojs/markdown-remark'
import remarkEmoji from 'remark-emoji'
import { transformerMetaHighlight, transformerNotationDiff } from '@shikijs/transformers'

// Code block theme — any Shiki theme name works: https://shiki.style/themes
// Dark ones that suit the site: 'vitesse-dark', 'github-dark-dimmed', 'tokyo-night', 'catppuccin-mocha',
// 'one-dark-pro', 'rose-pine-moon', 'poimandres', 'vesper', 'min-dark'
const CODE_THEME = 'vesper'

export default defineConfig({
  site: 'https://deployandpray.com',
  // Keep the exact URLs of the old VitePress site: /blog/<slug> and /portfolio/
  build: { format: 'preserve' },
  trailingSlash: 'ignore',
  // Same port the old VitePress dev server used (`vitepress dev docs --open`)
  server: { port: 5173, open: true },
  integrations: [vue()],
  markdown: {
    // Astro 7 defaults to the Sätteri processor; the unified one keeps remark plugins (emoji shortcodes).
    processor: unified({ remarkPlugins: [remarkEmoji] }),
    shikiConfig: {
      theme: CODE_THEME,
      wrap: false,
      // ```js {5-8} line highlighting, same syntax VitePress used
      transformers: [transformerMetaHighlight(), transformerNotationDiff()]
    }
  }
})
