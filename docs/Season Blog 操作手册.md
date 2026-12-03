# Season Blog 操作手册

更新日期：2026-11-27

## 一、当前站点和写作入口

| 用途 | 地址或位置 |
| --- | --- |
| 公开博客 | [seasonzhu.github.io](https://seasonzhu.github.io/) |
| 写作入口 | [seasonzhu.github.io/admin/](https://seasonzhu.github.io/admin/) 自动跳转到 [Netlify 的 Decap 后台](https://seasonzhu.netlify.app/admin/) |
| 源码与文章 | [seasonZhu/seasonZhu.github.io](https://github.com/seasonZhu/seasonZhu.github.io)，发布分支为 `main` |
| 发布进度 | [GitHub Actions](https://github.com/seasonZhu/seasonZhu.github.io/actions)，工作流名为「发布博客」 |
| 当前主题 | Astro + Fuwari，站名 Season Blog，副标题「星间生活志」 |

日常写作时，打开 Netlify 后台，用 GitHub 登录，编辑并发布。Decap CMS 提交 Markdown 到 GitHub，GitHub Actions 构建 Fuwari 并更新 GitHub Pages。只有修改后台本身的页面或字段时，才需要重新部署 Netlify。

如果直接打开后台时先遇到 Netlify 项目访问验证，用该项目所属的 Netlify 账号登录。看到 Decap 页面后，再使用有仓库写权限的 GitHub 账号登录。这是两道独立的登录。

## 二、从零搭建或恢复博客

### 恢复现有站点

换电脑时，优先克隆当前仓库。Fuwari、横幅、文章、写作后台配置和 Pages 工作流都随源码保存。

```sh
git clone https://github.com/seasonZhu/seasonZhu.github.io.git season-blog
cd season-blog
node --version
npx --yes pnpm@9.14.4 install --frozen-lockfile
npx --yes pnpm@9.14.4 dev
```

当前构建使用 Node.js 24，版本记录在 `.nvmrc`。若使用 nvm，在仓库根目录先运行 `nvm install` 和 `nvm use`。打开终端显示的地址，检查首页、归档、关于和任一文章。静态构建命令如下，产物位于 `dist/`，并包含 Pagefind 搜索索引。

```sh
npx --yes pnpm@9.14.4 build
npx --yes pnpm@9.14.4 preview
```

生产预览里的 `/admin/` 会跳到线上 Netlify。要本机试用 Decap，保持 `dev` 运行，在项目根目录另开终端运行 `npx --yes decap-server@3.11.6`，然后打开开发地址下的 `/admin/`。本地代理直接写工作区，试改后用 `git diff` 核对。

### 新建同类站点

1. 在 GitHub 创建公开仓库 `<用户名>.github.io`，默认分支用 `main`。个人站点的默认地址是 `https://<用户名>.github.io/`。
2. 从 [Fuwari 上游模板](https://github.com/saicaca/fuwari) 创建项目，或复制本仓库作为起点。新项目要调整 `astro.config.mjs` 的 `site`，个人站点根路径使用 `base: "/"`。同步检查 CMS 的仓库、域名和跳转目标。
3. 参考本仓库的 `.github/workflows/deploy.yml`。工作流安装 pnpm 锁定的依赖、运行构建、上传 `dist/`，再由 GitHub Pages 部署。
4. 在仓库进入 **Settings → Pages → Build and deployment → Source**，选择 **GitHub Actions**。推送 `main` 后去 **Actions** 查看「发布博客」，等待 build 和 deploy 都成功。
5. 打开正式地址，检查首页、归档、文章详情、图片和搜索。上线前验证移动端排版以及旧文章链接。

参考 [GitHub Pages 快速入门](https://docs.github.com/en/pages/quickstart) 和 [Astro 的 GitHub Pages 部署指南](https://docs.astro.build/en/guides/deploy/github/)。

## 三、换主题和调整 Fuwari

### 从旧模板换主题

1. 先同步 `main`，在独立分支试做。主题迁移会涉及页面、路由与样式，日常换图和换色只改配置即可。
2. 保留已有 Markdown 和文件名。本次从 Astro 默认模板迁移时，把文章从 `src/content/blog/` 移到 Fuwari 的 `src/content/posts/`，把 `pubDate` 改为 `published`。封面按需迁到 `image` 字段。Fuwari 的栏目信息用 `category`，标签用 `tags`。
3. 保留已公开的 `/blog/<文件名>/` 地址。当前主题把旧 `/blog/` 列表入口指向归档。换主题时检查正文链接、图片、RSS 与文章路由。
4. 更新 Decap 的文章目录、字段和预览路径，确认现有文章能在后台读写。后台文件修改后，按第五节重新部署 Netlify。
5. 通过本地构建和预览后再合并到 `main`，跟踪 GitHub Actions。平时发文也会更新 `main`，开始改主题前先拉取最新提交。

### 更换头像、横幅、颜色和站名

日常换头像、横幅和配色推荐直接在写作后台操作：

1. 打开 [Decap 后台](https://seasonzhu.netlify.app/admin/)，选择「站点页面 → 站点外观」。
2. 在「前台布局」选择「Fuwari 经典布局」或「简洁阅读布局」。简洁阅读布局在首页使用紧凑文章列表，文章和固定页使用居中单栏。可在右侧查看桌面与手机示意。发布后等 GitHub Pages 构建完成，切回经典布局的操作相同。
3. 选择「星间夜色」或「琥珀街景」。两个预设分别对应蓝紫色配星空车站、暖橙色配雨后街景。浏览器手动调色按预设分别记忆。
4. 点头像或横幅的「选择图片」，或从 URL 插入公开的 HTTPS 图片。清空图片字段可恢复默认头像或当前预设的横幅。横幅裁剪可以选居中、顶部或底部。 两套预设横幅和当前共用的 Saber 头像由 Cloudinary 提供。只切换预设时头像沿用当前头像设置。
5. 右侧预览能检查新选图片和裁剪。通过「工作流」发布外观变更，然后到 GitHub Actions 查看部署。发布写入 `src/data/appearance.json`，日常调整无需重新上传 Netlify 后台。

以下配置适合开发者修改主题默认值和高级选项。

在当前仓库修改 `src/config.ts`。以下路径均以项目为基准。

| 设置 | 当前做法 |
| --- | --- |
| 侧栏头像 | 将正方形图片存到 `src/assets/images/season-avatar.webp`，设置 `profileConfig.avatar: "assets/images/season-avatar.webp"`。原配置使用 `demo-avatar.png`。 |
| 顶部横幅 | 当前为 `src/assets/images/season-banner.png`。将新图放在同一目录，在 `siteConfig.banner.src` 写 `"assets/images/新文件名.webp"`，保留 `banner.enable: true`。 |
| 横幅裁剪 | `siteConfig.banner.position` 可设为 `"top"`、`"center"` 或 `"bottom"`。手机端检查主体有没有被裁掉。 |
| 主题色 | `siteConfig.themeColor.hue` 当前为 `255`。可以试 `210` 看偏青蓝的效果。把 `fixed` 设为 `true` 可隐藏访客调色入口。 |
| 站名、副标题、简介 | 修改 `siteConfig.title`、`siteConfig.subtitle`、`profileConfig.name` 和 `profileConfig.bio`。当前简介里也出现了「星间生活志」。 |
| 标签页图标 | 把新图标放在 `public/favicon/season.png`，在 `siteConfig.favicon` 中填入 `{ src: "/favicon/season.png" }`。 |

配置中的 `assets/images/` 相对 `src/`，省略开头的 `src/`。头像和横幅也支持公开 HTTPS 图片直链。站点固定素材随源码保存更方便恢复，文章图片可以使用外部图床。

改完先跑 `dev` 检查头像、横幅、长文和手机端，再跑 `build`。准备发布时，只提交涉及的配置与素材，然后推送到 `main` 或通过 Pull Request 合并。

## 四、在后台写作与发布

1. 在浏览器新标签页打开 [写作后台](https://seasonzhu.netlify.app/admin/)。如果从 GitHub Pages 的 `/admin/` 进入，确认地址栏最终是 `seasonzhu.netlify.app`。
2. 点击「使用 GitHub 登录」，用 `seasonZhu` 账号授权。成功后应看到文章集合和现有文章。
3. 点击「新建文章」，填写标题、摘要、发布日期，按需从栏目列表选择一项。标签可选，例如 Swift、菜谱、星穹铁道。正文可以用富文本或 Markdown，按需添加封面。
4. 封面和正文可直接通过 Cloudinary 媒体库上传本地图片，选图后自动填入 HTTPS 链接。已有图片直链也可以直接粘贴。具体按钮和排查步骤见[从 Decap 上传图片到 Cloudinary](#十一从-decap-上传图片到-cloudinary)。
5. 使用「工作流」保存和管理未发布稿件。准备好后把稿件移到「待发布」并点击发布，Decap 会将改动合入 `main`。等 GitHub Actions 部署成功后核对文章。表单里单独的「草稿」开关用于在线上隐藏已提交文章，正式发文时保持关闭。仓库是公开的，工作流保存到 GitHub 分支或 Pull Request 的稿件也可能被查看。
6. 修改已发布文章时打开旧条目编辑，保留原文件名，原链接就可以继续用。文章列表可以按栏目分组、按发布日期排序，并筛选标记为草稿的文章。
7. 左侧「固定页面」可新增、编辑和删除自定义页面，包括追番与游戏清单。顶部导航会自动列出每个已发布固定页的标题，手机上可从菜单进入。「站点页面 → 关于页」只可编辑。正文的「添加组件」菜单可插入 B 站视频、剧透折叠和代码块。

编辑器的「添加组件」也提供技术文、菜谱、游记、ACG 评论和读书评论模板，以及注意、小技巧、食材替换提示框和分隔线。右侧可预览标题、封面和正文排版。需要首页优先展示的文章可开启「首页置顶」。新文章可以选填短链接名，如 `swift-task-cancellation`，留空沿用默认地址。短链接名需要唯一且发布后应保持稳定，原文件地址仍可用。

固定页可单独设置是否出现在顶部导航，以及显示顺序。数值越小越靠前。隐藏导航入口后仍可通过直链和固定页面列表访问。「站点页面 → 站点资料」可修改站名、副标题、作者名称、侧栏简介和社交链接。

### 写作表单与文章筛选

- 新建文章时，标题和栏目下方就是正文。「文章设置」展开封面、短链接、日期、置顶与草稿设置。「关联年度书单」展开阅读年份和书名。
- 单击标签框下方的常用标签即可添加，也可以先搜索标签，或在标签框中输入新标签。
- 在文章列表的筛选器中，可查看读书短评、未分类、已置顶和标记为草稿的文章。按栏目分组时，组标题显示最新栏目名称，并标明历史栏目。
- 文章表单的栏目旁可直接打开「管理栏目」。设置发布并部署后，回到原文章点「刷新栏目」，当前正文会保留。

### 固定页与书单批量录入

固定页面和关于页的正文也支持插入图片、整理便签和导入 Markdown。固定页导入只追加正文，标题等表单信息仍可单独编辑。

在「固定页面 → 看书清单」点「批量录入书单」，输入年份并粘贴书名，每行一本。确认新增和重复项后点「写入书单」。工具会写入指定年份段落，年份不存在时创建新段落。检查页面内容后再发布。

### 栏目管理

1. 在后台打开「站点页面 → 栏目管理」，展开「栏目列表」，可查看各栏目的标识、显示名称和启用状态。
2. 新增时填写唯一标识和显示名称，例如标识 `reading`、显示名称「阅读」。改名时只修改显示名称，保持标识不变。已发布文章和归档链接通过标识关联。
3. 停用栏目后，新文章下拉框将隐藏该项。已有文章仍保留栏目和名称。移除列表项目会删除配置，已有文章保留原标识，可在文章编辑页改选其他栏目。
4. 发布「栏目管理」，等 GitHub Actions 部署成功后，重新打开文章编辑页查看新列表。快捷短文仅在「随笔」启用时自动使用它。

### 桌面文章列表封面的比例与尺寸

桌面端文章列表的右侧封面框占卡片宽度的 28%，高度由标题、摘要等内容撑开。以首页桌面预览为例，封面框约宽 240 CSS 像素、高 180–220 CSS 像素，宽高比约为 1.1:1 到 1.3:1。这是备图参考，实际尺寸会随窗口和文章内容变化。图片按原比例完整显示，空余区域由主题底色填充。

| 图片用途 | 建议宽高比（宽:高） | 建议上传尺寸（宽 × 高） |
| --- | --- | --- |
| 新制作的通用封面 | 1:1 | 600 × 600 像素 |
| 略宽的照片或插图 | 4:3 | 800 × 600 像素 |
| 书封、海报等竖图 | 保留原比例，例如 2:3 | 宽约 400–600 像素，例如 400 × 600 或 600 × 900 像素 |

新做封面时优先选方图，在常见桌面卡片里留白较少。已有书封和插图可以直接上传，原图清晰即可，无需为了凑尺寸放大。保存前在桌面首页确认书名、人物或其他画面主体清楚可见。

### 封面替代文字与发布前检查

在文章编辑页选好封面后，用「封面替代文字」描述画面主体，例如「《好吃！苏东坡》的绿色封面放在木桌上」。这段文字用于首页卡片和文章详情页的图片替代文本。纯装饰图可留空。

文章右侧预览顶部的「发布前检查」会提示摘要、栏目和封面替代文字是否填写。无封面时跳过图片说明。导入 Markdown 后也会提醒本机或相对图片路径和便签图片占位符。「检查站内链接」会按当前线上版本检测最多 30 个链接，未发布的目标可能暂时无法访问。点「手机」可查看窄屏排版，点「分享图」可查看标题、摘要和封面裁剪，带正式二维码的 PNG 在文章发布后生成。

### 快捷工具栏、模板管理和 Markdown 导入

- 文章编辑页正文上方有独立按钮，可直接选择模板、插入 B 站视频、剧透、代码块、提示框和分隔线。原编辑器仍支持富文本和 Markdown。
- 在「站点页面 → 写作模板」中查看、添加、编辑、排序或移除模板。每个模板由名称和 Markdown 正文组成，发布后由 GitHub Actions 把数据发布到站点。待部署成功，重新打开文章编辑页即可使用。修改模板只影响以后插入的内容。
- 点击「导入 Markdown」，选择本机的 `.md` 或 `.markdown` 文件。先预览正文，从文件开头的 YAML 元数据中按需勾选标题、摘要、发布日期或标签；所选字段会覆盖表单原值。点击「确认导入」后，正文追加到末尾。栏目仍可在表单里单独设置。本地或相对图片路径需要改成读者可访问的地址。
- 点击「整理便签」，粘贴原文并核对整理预览。预览会保留段落，去掉多余空行和图片占位符。点击「替换正文」才会写入，已有正文时需要再确认一次。
- 刷新或重开后台时，如果 Decap 提示发现本地备份，确认即可恢复未保存的表单内容。备份依赖当前浏览器及其站点数据，跨设备续写请保存到工作流。
- 填好阅读年份后，可从「书名」下方的年度书单选择已有条目，也可继续手填新书。选项随公开博客部署更新。发布时请同时填写年份和书名。
- 发布后可在右侧预览的「文章链接与部署」复制公开链接、检查文章地址能否访问，或打开 GitHub Actions 日志。工作流徽章反映 `main` 的最新部署。点击「检查部署状态」还会读取文章页面上的版本标记，区分此保存版本已经上线和线上仍是另一版本。匹配时可打开上线构建的提交。没有后台保存版本记录的旧文章，可在下一次通过后台保存后使用这项比对。文章地址可访问时，面板也会提供分享图区入口。

GitHub 网页也能应急发文。在 `src/content/posts/` 新建 Markdown，直接提交到 `main`，或先提交到分支再合并。例如：

```markdown
---
title: "我的第一篇笔记"
description: "文章摘要。"
published: 2026-11-27
category: "随笔"
tags: ["日常"]
---

正文写在这里。

![给读者看的图片说明](https://img.example.com/season-blog/example.webp)
```

参考 [GitHub 网页编辑](https://docs.github.com/en/repositories/working-with-files/managing-files/editing-files)。

## 五、从零配置 Netlify 写作后台

当前 `seasonzhu` 项目已配置 OAuth。日常更新后台直接执行本节的「打包与部署」，创建新项目或恢复授权时再做前两步。

### 1. 创建或找到现有项目

- 现有站点使用项目名 `seasonzhu`，主机名为 `seasonzhu.netlify.app`。进入 Netlify 的对应项目，确认地址后再操作。
- 从零搭建时，登录 [Netlify Drop](https://app.netlify.com/drop)，用带根级 `index.html` 的小目录创建项目，记下 Netlify 分配的项目名和域名。已有项目的后续更新使用 CLI 并指定项目名。
- 本站的 Netlify 项目有项目访问验证。测试时用顶级浏览器标签页访问，可避免 Safari 内嵌预览的登录限制。

### 2. 配置 GitHub OAuth

1. 用仓库所有者账号打开 [GitHub OAuth Apps](https://github.com/settings/developers)，点击 **New OAuth App**。
2. 填写应用名 `Season Blog CMS`、Homepage URL `https://seasonzhu.github.io/`、Authorization callback URL `https://api.netlify.com/auth/done`。
3. 注册后记下 Client ID，生成 Client Secret。
4. 在 Netlify 项目进入 **Project configuration → Security → OAuth → Authentication Providers → Install Provider → GitHub**，填入 Client ID 和 Client Secret，保存。Secret 只保存在 Netlify 的配置中。
5. 核对仓库的 `public/admin/config.yml`。当前 `backend.name` 为 `github`，`repo` 为 `seasonZhu/seasonZhu.github.io`，`branch` 为 `main`，`site_domain` 为 `seasonzhu.netlify.app`。文章目录是 `src/content/posts`。重建到其他域名时，还要改 `src/pages/admin/index.astro` 中的线上跳转目标。

参考 [Netlify OAuth 配置](https://docs.netlify.com/manage/security/secure-access-to-sites/oauth-provider-tokens/) 和 [Decap GitHub 后端](https://decapcms.org/docs/github-backend/)。

### 3. 打包与部署

GitHub Pages 生产构建里的 `dist/admin/index.html` 是跳转页。Netlify 需要单独的 Decap 页面和 `config.yml`，文件布局为根目录 `index.html`，以及 `admin/index.html`、`admin/config.yml`、`admin/editor-components.js`、`admin/editor-preview.css` 和 `admin/editor-toolbar.css`。下面的命令从仓库准备这些文件，保留目录结构。使用前确认账号有对应 Netlify 项目的部署权限。

1. 打开 Netlify 控制台，选择现有的 `seasonzhu` 项目，核对域名为 `seasonzhu.netlify.app`，并在团队用量页面确认有可用额度。
2. 在项目的 **Deploys** 页面记下当前成功的生产部署，便于回退。
3. 在仓库根目录切到待发布分支。本批改动使用 `git switch codex/blog-pending-release`。运行 `git status --short`，确认待打包的后台文件没有未提交改动。
4. 登录 CLI，浏览器弹出授权时按提示确认。

```sh
npx --yes netlify-cli@27.20.1 login
```

然后在同一个终端执行：

```sh
(
  set -eu
  cd '/Users/dy/Documents/Vue&uni-app Git/season-blog'
  cms_dir="$(mktemp -d "${TMPDIR:-/tmp}/season-netlify-cms.XXXXXX")"
  mkdir -p "$cms_dir/admin"
  cp public/admin/config.yml public/admin/editor-components.js public/admin/editor-preview.css public/admin/editor-toolbar.css "$cms_dir/admin/"
  printf '%s\n' '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>Season Blog</title><p><a href="/admin/">打开写作后台</a></p><p><a href="https://seasonzhu.github.io/">访问博客</a></p></html>' > "$cms_dir/index.html"
  cat > "$cms_dir/admin/index.html" <<'HTML'
<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>Season Blog 写作后台</title>
  <link rel="stylesheet" href="/admin/editor-toolbar.css">
</head>
<body>
  <script>window.CMS_MANUAL_INIT = true;</script>
  <script src="https://cdn.jsdelivr.net/npm/decap-cms@3.18.0/dist/decap-cms.js"></script>
  <script src="/admin/editor-components.js"></script>
</body>
</html>
HTML
  cd "$cms_dir"
  npx --yes netlify-cli@27.20.1 deploy \
    --site seasonzhu \
    --dir "$cms_dir" \
    --no-build \
    --prod
)
```

`--site` 指定现有项目，`--no-build` 直接上传静态文件，`--prod` 更新主地址。CLI 若无法按名称查找项目，可以在 Netlify 项目信息页复制 **Project ID** 替换 `seasonzhu`。若仍提示 `Project not found`，在打包目录执行 `npx --yes netlify-cli@27.20.1 link --id <Project ID>`，然后从同一目录执行 `npx --yes netlify-cli@27.20.1 deploy --dir . --no-build --prod`。换电脑时把命令里的 `cd` 路径改成实际仓库路径。以后升级 Decap 版本，要同时检查上面打包命令和 Astro 本地后台页面的 CDN 版本。

部署完成后，在新标签页打开后台、用 GitHub 登录，确认弹窗关闭并出现文章列表。再从 GitHub Pages 的旧入口进入，确认跳转目标相同。如果要验证写入与自动部署，用你准备发布的文章实测，检查 `main` 的新提交以及 GitHub Actions 结果。

### 4. 上线核对与回退

1. 在 Netlify 项目的 **Deploys** 页面确认本次生产部署显示为 **Live**。打开 [写作后台](https://seasonzhu.netlify.app/admin/)，用 GitHub 登录，确认文章列表可用，并打开一篇现有文章核对本次修改涉及的编辑器功能。
2. 如果新版本出现问题，在 **Deploys** 中打开之前记录的成功生产部署，点击 **Publish deploy** 恢复，然后重新检查登录和文章列表。若后台部署或验证失败，保留待发布分支，暂停合并。
3. 后台验证通过后，再把待发布分支合并到 `main`，等待 GitHub Actions 的「发布博客」完成。本批改动上线后，从公开博客重新生成一张带竖版封面的分享图，确认封面按原比例完整显示。

日常发文在 Decap 的「工作流」中发布，GitHub Actions 会更新公开博客。编辑器页面、配置或静态资源有改动时，才执行本节的 Netlify 手动部署。

参考 [Netlify CLI 部署参数](https://cli.netlify.com/commands/deploy/)和 [Netlify 部署管理与回退](https://docs.netlify.com/deploy/manage-deploys/manage-deploys-overview/)。

## 六、常见问题

| 现象 | 检查步骤 |
| --- | --- |
| GitHub 授权显示 `Authorized`，原页面停在登录页 | 关闭旧弹窗和旧后台页。从 [Netlify 后台](https://seasonzhu.netlify.app/admin/) 重新进入。若旧 GitHub Pages 入口仍显示 Decap 登录页，刷新并确认最新 Pages 部署已生效。 |
| Safari 内嵌预览提示无法登录 | 在新标签页访问 Netlify 后台，按需先完成项目访问验证，再点 Decap 的 GitHub 登录。 |
| Netlify 显示 `Pull request / Didn’t build` | 这是在项目界面使用 `Drop new files` 时遇到的预览构建。用本手册的 CLI 命令对现有项目做生产部署，在 Deploys 确认最新生产版本为 Live。 |
| 后台修改已提交，博客没更新 | 在 GitHub 确认提交到了 `main`，查看「发布博客」的构建与部署日志，再确认文章草稿开关已关闭、路由正确。 |
| 图片能上传但正文显示不出来 | 提取文章里的 HTTPS 直链，在无痕窗口打开。检查访问权限、域名、证书和路径，避免使用会过期的测试或签名链接。 |
| 需要恢复上一版 | 博客代码用 Git 创建回退提交并由 Actions 发布。Netlify 编辑器页面与配置可用上一份静态包重新执行生产部署。 |

## 七、七牛云 Kodo 配合 PicList

### 1. 在七牛控制台准备空间

1. 确认账号已实名认证并开通对象存储 Kodo。在「对象存储 → 空间管理」新建一个**专门用于博客公开图片**的空间，记下实际空间名和区域。
2. 存储类型选择标准存储。对于正文公开图片，使用公开读的专用空间，上传仍需要凭据。草稿中的私密截图或公司资料另外保管。
3. 在空间「域名管理」配置自己的图片域名，例如 `img.example.com`。按控制台提示添加 CNAME，为域名启用 HTTPS，等证书和解析生效。中国大陆 CDN 加速需要已备案的自有域名。博客可以继续使用 `seasonzhu.github.io`。
4. 测试域名有效期为 30 天，适合验证上传，正式文章使用自有 HTTPS 域名。如果暂时没有自有域名，可以先完成 PicList 上传测试，等域名准备好再发布长期图片链接。
5. 在七牛账号的密钥管理中取得具有该空间上传权限的 AccessKey / SecretKey。只在本机 PicList 中填写，别把密钥写进文章、GitHub 仓库或分享出去的配置文件。

参考 [七牛空间域名管理](https://developer.qiniu.com/kodo/8527/kodo-domain-name-management) 和 [测试域名使用规范](https://developer.qiniu.com/fusion/1319/test-domain-access-restriction-rules)。

### 2. 在 PicList 中添加七牛云

打开 PicList 主窗口，在图床设置选择「七牛云」，新建一套配置，例如 `Season Blog`。

| 字段 | 填写内容 |
| --- | --- |
| AccessKey / SecretKey | 七牛控制台的密钥对 |
| Bucket | 空间管理里显示的完整空间名 |
| 区域 `area` | 和空间一致，例如华东-浙江为 `z0`。其他区域用控制台所示区域与官方区域代码核对。 |
| 访问地址 `url` | 读者访问图片的域名，含协议，例如 `https://img.example.com` |
| 存储路径 `path` | 可填 `season-blog/`，用于把博客图片归到同一前缀 |
| 处理参数 `options` | 初次留空，之后需要七牛图片样式时再填 |

保存后将此配置设为当前图床，链接输出格式选 Markdown。可以把文件拖到 Mac 菜单栏 PicList 图标，也可以截图后用剪贴板上传。完成后粘贴类似这样的结果：

```markdown
![给读者看的图片说明](https://img.example.com/season-blog/example.webp)
```

第一次先上传一张测试图，在七牛空间确认对象存在，再用浏览器无痕窗口打开 HTTPS 直链。上传失败先检查区域、空间名和密钥权限。对象存在但直链打不开时，检查 CNAME、证书、公开读策略和地址里的前缀。最后用手机流量打开文章页，验证真实读者网络上的加载情况。

参考 [PicList 七牛配置](https://piclist.cn/providers/services#七牛云) 和 [PicList 上传流程](https://www.piclist.cn/workflows/uploads)。

### 3. 免费额度与流量费用

七牛官方说明，实名认证并开通对应服务后，按月优先抵扣免费额度，未用完的额度不结转，超额部分按量计费。

| 计费项 | 公开免费额度 |
| --- | --- |
| Kodo 标准存储 | 10 GB |
| Kodo CDN 回源流出 | 10 GB/月 |
| PUT / DELETE 请求 | 10 万次/月 |
| GET 请求 | 100 万次/月 |
| 融合 CDN HTTP 下载 | 中国大陆和其他区域各 10 GB/月 |
| 融合 CDN HTTPS 下载 | 无上述 HTTP 免费额度，按 HTTPS 流量计费 |
| Kodo 源站直连的外网流出 | 七牛计费明细说明该项无免费额度 |

**对 Season Blog，重点看 HTTPS 图片流量。** 读者如果通过 CDN 访问图片，会产生 CDN 下行流量。缓存未命中时，还可能产生 Kodo 到 CDN 的回源流量。两项分别计费。博客使用 HTTPS，因此按 HTTPS 图床链接配置，并按实际流量评估费用。举例来说，一篇文章加载 5 张各 300 KB 的图片，1000 次完整加载约为 1.5 GB 下行数据，实际用量会受浏览器缓存和图片大小影响。

首次上线后可以在七牛「财务中心 → 价格和优惠」查看已用额度，在费用明细里分别关注 CDN HTTPS、Kodo 回源和 Kodo 外网流出。这里列的是公开规则，个人账号的实际可用额度和账单以控制台显示为准。

参考 [免费额度及查看方法](https://developer.qiniu.com/af/12968/freequota) · [按量计费明细](https://developer.qiniu.com/af/kb/12990/real-spending-detail-describe) · [CDN 定价](https://developer.qiniu.com/fusion/6843/cdn-product-pricing)。


## 八、更换博客托管平台

推荐保留 GitHub 仓库作为文章和源码来源，先只迁移公开博客。这样 Decap 继续写入原来的仓库，Netlify 上的编辑器和 OAuth 也可以继续使用。

1. 在新平台创建静态网站项目，如 Netlify、Vercel 或 Cloudflare Pages。选择从 Git 导入，并授权读取 `seasonZhu/seasonZhu.github.io`。选择 `main` 为生产分支，项目根目录为仓库根目录。
2. 指定 Node.js 24，使用仓库锁定的 pnpm 9.14.4。平台自动识别 pnpm 时，构建用 `pnpm build`。手动指定命令时可用 `npx --yes pnpm@9.14.4 install --frozen-lockfile` 安装，`npx --yes pnpm@9.14.4 build` 构建。发布目录为 `dist`。项目的构建命令还负责生成 Pagefind 搜索索引。
3. 先在新平台分配的预览域名验证首页、原文章和固定页链接、RSS、搜索和图片。如果也选 Netlify 托管公开博客，创建一个独立项目，保留现有 `seasonzhu.netlify.app` 专供编辑器使用。
4. 确定正式网址后，更新 `astro.config.mjs` 的 `site`、Decap 的 `site_url` 与 `display_url`，以及 `public/admin/editor-components.js` 中用于读取模板、图片预览的公开博客地址。根域名部署继续使用 `base: "/"`。后台地址和 GitHub 仓库未变时，保留 `backend.repo`、`backend.site_domain` 和既有 OAuth 配置。修改了后台配置或脚本后，按第五节重新部署 Netlify 后台。
5. 新域名如需绑定自有域名，按新平台提示配置 DNS 和 HTTPS。旧 GitHub Pages 是否保留跳转入口，可以在新站验证成功后再决定。
6. 在后台发布一次计划公开的内容，确认 GitHub 提交触发新平台部署，并复核线上页面。外部图床的绝对 HTTPS 地址可以继续使用；旧站自身绝对地址和仅对旧站放行的图片，要逐项检查。以后如还要迁移 Git 仓库，需单独更新 Decap 的仓库、登录授权和自动部署源。

参考 [Astro 静态部署指南](https://docs.astro.build/en/guides/deploy/) 和 [Astro 部署到 Netlify](https://docs.astro.build/en/guides/deploy/netlify/)。


## 九、分享文章到微信或朋友圈

1. 打开已发布的文章，点击文末「生成分享图」。
2. 检查标题、摘要和二维码。分享图优先使用文章封面，其次使用可绘制的站点横幅。如果图床限制跨域绘制，会使用站点样式生成底图。
3. 点击「保存图片」下载 PNG，再到微信聊天或朋友圈选中图片发送。支持系统文件分享的浏览器也会显示「分享图片」。微信或朋友圈是否出现在系统分享列表，由手机系统和客户端决定。
4. 如需发送可点开的链接，使用同一弹窗里的「复制链接」。图片上的二维码指向正式文章地址。


## 十、从锤子便签更新书单和短评

锤子便签用于随手记，Decap 用于挑选和发布。电脑端可登录 [锤子便签](https://yun.smartisan.com/?from=snote#/notes)，进入「读书笔记」分类。

### 只更新当年的书单

1. 打开 [写作后台](https://seasonzhu.netlify.app/admin/)。
2. 进入「固定页面 → 看书清单」，找到对应年份，在末尾加一行 `- 《书名》`。今年完结前保留「持续更新」字样。
3. 通过编辑工作流发布。GitHub Actions 完成后，到公开的「看书清单」检查。

### 单独发布一篇短文

1. 在锤子便签复制正文，在 Decap 新建文章并粘贴。有本地 `.md` 文件时，可点正文上方「导入 Markdown」，它会追加正文。导入不会填充标题、日期和栏目。
2. 填写标题，发布日期默认当天。开启「快捷短文」后，保存时空白摘要取自正文首段，未选栏目时，若「随笔」启用则自动使用它。手动填写的摘要和栏目优先。
3. 如要关联书单，同时填写「阅读年份」和「书名」。通过「工作流」发布后，匹配的书目会自动显示读后感链接，新书也会自动补入对应年份。删除或取消发布文章后，自动关联会随重新部署消失。手动维护的旧链接仍保留。
4. 只打算公开文字时，删除便签导出的本机图片路径。配图保留在本机即可。

固定页面与文章各自有一份发布记录。只有几句读后感时，也可以直接放在书名下方，减少单独发文章和回填链接的操作。

## 十一、从 Decap 上传图片到 Cloudinary

1. 打开 [Netlify 写作后台](https://seasonzhu.netlify.app/admin/)，使用 GitHub 登录并打开文章。
2. **插入封面**时，在「封面」字段点击「选择图片」。**插入正文图片**时，将光标放在插图位置，在富文本模式点正文工具栏的「插入图片」。也可使用「+（添加组件）→ Image → 选择图片」。
3. 如果媒体库显示 **Sign in to Cloudinary**，登录有权访问 `vcrtbcmi` 图片环境的 Cloudinary 账号。
4. 上传新图时，在媒体库点 **Upload** 并选择本地文件。上传完成后选中该图。已有图片可以在媒体库直接搜索并选中。
5. 点 **Insert**，Decap 会把 HTTPS 图片链接填入封面或正文。正文图片可填写替代文字，封面则在文章表单的「封面替代文字」字段填写。
6. 在右侧预览确认图已显示，再保存或发布。部署完成后，打开公开文章页检查封面和正文。

### 图片打不开时

- 媒体库一直停在登录页时，先在新标签页登录 [Cloudinary 控制台](https://console.cloudinary.com/)，再回文章编辑页打开选图窗口。
- 云端有图片但文章里没出现时，重新选中图片并点 **Insert**。上传到媒体库和插入文章是两个操作。
- 预览或公开页面图片不显示时，把文章里的图片地址粘贴到无痕窗口打开，确认读者无需登录也能访问。Markdown 导入后若仍引用本机文件或相对路径，可在媒体库上传对应原图，再替换旧路径。
- 新上传的文件保存在 Cloudinary，文章里保存图片链接。原来的仓库图片和其他图床链接可继续使用。准备删除云端图片前，先检查是否还有已发布文章在引用。

### 更换 Cloudinary 环境

在 Cloudinary 控制台的 **API Keys** 页面，标题旁会显示 **Cloud name**，表格中列出 **API Key**。更新 `public/admin/config.yml` 中的 `media_library.config.cloud_name` 和 `api_key`，按第五节重新部署 Netlify 后台，再从封面和正文各试一次选图。API Secret 保留在 Cloudinary 控制台。

参考 [Decap 的 Cloudinary 媒体库配置](https://decapcms.org/docs/cloudinary/)。
