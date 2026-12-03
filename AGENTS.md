## 写作

写新文章前先读 `docs/写作模板.md`，那是本项目文章的统一模板（frontmatter 字段、可选字段、文件命名与提交规范）。

要点：

- 文章在 `src/content/posts/`，文件名用小写字母、数字和短横线。
- Frontmatter 必填 `title`、`description`、`published`、`category`，推荐 `tags`、`image`（Cloudinary 原图直链）、`imageAlt`。
- 写完提交：中文祈使句、不加标点、一次只做一个主题，例如 `发布某某读后感`。
- 读书短评发布后同步 `src/content/pages/看书清单.md` 对应年份的条目与读后感链接。

## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
