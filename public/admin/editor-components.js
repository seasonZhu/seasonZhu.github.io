const cms = window.CMS;
document.body.dataset.seasonAdmin = "";
const editorComponents = new Map();

function registerEditorComponent(component) {
  editorComponents.set(component.id, component);
  cms.registerEditorComponent(component);
}

const escapeHTML = (value = "") =>
  String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);

const decodeHTML = (value) => {
  const container = document.createElement("textarea");
  container.innerHTML = value;
  return container.value;
};

const bilibiliBlock = ({ bvid }) => {
  if (!/^BV[0-9A-Za-z]{10}$/.test(bvid ?? "")) return "";
  return `<iframe src="https://player.bilibili.com/player.html?bvid=${bvid}&amp;autoplay=0" title="B 站视频" loading="lazy" allowfullscreen style="width: 100%; aspect-ratio: 16 / 9; border: 0"></iframe>`;
};

registerEditorComponent({
  id: "season-bilibili",
  label: "插入 B 站视频",
  fields: [{ name: "bvid", label: "BV 号", widget: "string", pattern: ["^BV[0-9A-Za-z]{10}$", "请输入完整的 BV 号"] }],
  pattern: /^<iframe src="https:\/\/player\.bilibili\.com\/player\.html\?bvid=(BV[0-9A-Za-z]{10})&amp;autoplay=0"[^>]*><\/iframe>$/,
  fromBlock: ([, bvid]) => ({ bvid }),
  toBlock: bilibiliBlock,
  toPreview: ({ bvid }) => `<p>B 站视频：${escapeHTML(bvid)}</p>`,
});

registerEditorComponent({
  id: "season-spoiler",
  label: "剧透折叠",
  fields: [
    { name: "summary", label: "折叠标题", widget: "string", default: "点击展开剧透" },
    { name: "content", label: "剧透内容", widget: "text" },
  ],
  pattern: /^<details><summary>([^<]*)<\/summary><p>([\s\S]*?)<\/p><\/details>$/,
  fromBlock: ([, summary, content]) => ({
    summary: decodeHTML(summary),
    content: decodeHTML(content.replaceAll("<br>", "\n")),
  }),
  toBlock: ({ summary, content }) =>
    `<details><summary>${escapeHTML(summary)}</summary><p>${escapeHTML(content).replace(/\r?\n/g, "<br>")}</p></details>`,
  toPreview: ({ summary, content }) => `<details><summary>${escapeHTML(summary)}</summary><p>${escapeHTML(content).replace(/\r?\n/g, "<br>")}</p></details>`,
});

registerEditorComponent({
  id: "season-code",
  label: "代码块",
  fields: [
    { name: "language", label: "语言", widget: "string", default: "swift", pattern: ["^[a-zA-Z0-9_+-]+$", "请输入代码语言，例如 swift"] },
    { name: "code", label: "代码", widget: "text" },
  ],
  pattern: /^(\x60{3,}|~{3,})([\w+-]+)\n([\s\S]*?)\n\1$/,
  fromBlock: ([, , language, code]) => ({ language, code }),
  toBlock: ({ language, code = "" }) => {
    const longestRun = Math.max(2, ...(code.match(/~+/g) ?? []).map((run) => run.length));
    const fence = "~".repeat(longestRun + 1);
    const info = /^[\w+-]+$/.test(language ?? "") ? language : "text";
    return `${fence}${info}\n${code}\n${fence}`;
  },
  toPreview: ({ code }) => `<pre><code>${escapeHTML(code)}</code></pre>`,
});

const writingTemplates = {
  tech: { label: "技术文", headings: ["问题", "解决过程", "结果"] },
  recipe: { label: "菜谱", headings: ["用料", "步骤", "食材替换"] },
  travel: { label: "游记", headings: ["路线", "花费", "体验"] },
  acg: { label: "ACG 评论", headings: ["无剧透评价", "剧透讨论"] },
};

for (const [id, template] of Object.entries(writingTemplates)) {
  registerEditorComponent({
    id: `season-template-${id}`,
    label: `写作模板 · ${template.label}`,
    fields: [{
      name: "body",
      label: "模板正文",
      widget: "text",
      default: template.headings.map((heading) => `## ${heading}\n\n在这里写正文。`).join("\n\n"),
    }],
    pattern: new RegExp(`^<!-- season-template:${id} -->\\n([\\s\\S]*?)\\n<!-- /season-template:${id} -->$`),
    fromBlock: ([, body]) => ({ body }),
    toBlock: ({ body }) => `<!-- season-template:${id} -->\n\n${(body || template.headings.map((heading) => `## ${heading}`).join("\n\n")).trim()}\n\n<!-- /season-template:${id} -->`,
    toPreview: ({ body }) => `<pre class="season-template-preview">${escapeHTML(body || template.headings.join("\n"))}</pre>`,
  });
}

const calloutLabels = { note: "注意", tip: "小技巧", substitution: "食材替换" };
const calloutBlock = ({ kind, content }) => {
  const type = Object.hasOwn(calloutLabels, kind) ? kind : "note";
  return `<aside class="season-callout" data-kind="${type}"><strong>${calloutLabels[type]}</strong><p>${escapeHTML(content).replace(/\r?\n/g, "<br>")}</p></aside>`;
};

registerEditorComponent({
  id: "season-callout",
  label: "提示框",
  fields: [
    { name: "kind", label: "类型", widget: "select", default: "note", options: Object.entries(calloutLabels).map(([value, label]) => ({ value, label })) },
    { name: "content", label: "内容", widget: "text" },
  ],
  pattern: /^<aside class="season-callout" data-kind="(note|tip|substitution)"><strong>[^<]*<\/strong><p>([\s\S]*?)<\/p><\/aside>$/,
  fromBlock: ([, kind, content]) => ({ kind, content: decodeHTML(content.replaceAll("<br>", "\n")) }),
  toBlock: calloutBlock,
  toPreview: calloutBlock,
});

registerEditorComponent({
  id: "season-divider",
  label: "分隔线",
  fields: [],
  pattern: /^<hr class="season-divider">$/,
  fromBlock: () => ({}),
  toBlock: () => '<hr class="season-divider">',
  toPreview: () => "<hr>",
});

const publicBlogUrl = "https://seasonzhu.github.io";
const cmsPreviewBase = ["localhost", "127.0.0.1"].includes(window.location.hostname) ? "" : publicBlogUrl;

async function loadCategories(signal) {
  const response = await fetch(`${cmsPreviewBase}/admin/categories.json`, { cache: "no-store", signal });
  if (!response.ok) throw new Error("栏目列表暂时无法加载。");
  const { categories } = await response.json();
  return Array.isArray(categories) ? categories : [];
}

const defaultCategory = (categories) =>
  categories.some(({ id, enabled }) => id === "随笔" && enabled !== false) ? "随笔" : "";

const CategoryControl = window.createClass({
  getInitialState() { return { categories: [], status: "正在读取栏目…" }; },
  componentDidMount() { this.refresh(); },
  refresh() {
    this.request?.abort();
    this.request = new AbortController();
    this.setState({ status: "正在读取栏目…" });
    loadCategories(this.request.signal)
      .then((categories) => this.setState({ categories, status: "" }))
      .catch((error) => {
        if (error.name !== "AbortError") this.setState({ status: "栏目暂时无法加载，请刷新后重试。" });
      });
  },
  componentWillUnmount() { this.request.abort(); },
  render() {
    const h = window.h;
    const { value, forID, onChange, setActiveStyle, setInactiveStyle, classNameWrapper } = this.props;
    const { categories, status } = this.state;
    const current = categories.find(({ id }) => id === value);
    const options = categories.filter(({ enabled }) => enabled !== false);
    return h("div", null,
      h("select", {
        id: forID, value: value || "", className: classNameWrapper, disabled: Boolean(status),
        onFocus: setActiveStyle, onBlur: setInactiveStyle,
        onChange: (event) => onChange(event.currentTarget.value || null),
      },
        h("option", { value: "" }, "不选栏目"),
        ...options.map(({ id, name }) => h("option", { key: id, value: id }, name)),
        value && (!current || current.enabled === false) &&
          h("option", { value }, `${current?.name || value}${status ? "" : "（历史栏目）"}`),
      ),
      h("div", { className: "season-field-actions" },
        h("a", { href: "/admin/#/collections/protected_pages/entries/categories", target: "_blank", rel: "noopener noreferrer" }, "管理栏目"),
        h("button", { type: "button", disabled: status === "正在读取栏目…", onClick: this.refresh }, "刷新栏目"),
        status && h("small", { role: "status" }, status),
      ),
    );
  },
});
cms.registerWidget("season-category", CategoryControl);

function markdownWithoutCode(body) {
  return body.replace(/^ {0,3}(`{3,}|~{3,})[^\n]*\n[\s\S]*?(?:^ {0,3}\1[ \t]*$|(?![\s\S]))/gm, "")
    .replace(/`[^`\n]+`/g, "");
}

function shortSummary(body) {
  const paragraph = markdownWithoutCode(body).replace(/^ {0,3}#{1,6}[ \t].*$/gm, "").split(/\n\s*\n/).map((part) =>
    part.replace(/<!--[^]*?-->/g, "").replace(/!\[[^\]]*\]\([^\n]*?\)/g, "")
      .replace(/\[([^\]]+)\]\([^\n]*?\)/g, "$1").replace(/<[^>]+>/g, "")
      .replace(/^\s*(?:#+|>|[-*+]\s)\s*/gm, "").trim().replace(/\s+/g, " "),
  ).find(Boolean) ?? "";
  const chars = Array.from(paragraph);
  return chars.length > 120 ? `${chars.slice(0, 120).join("")}…` : paragraph;
}

function articleMetadata(data, categories = []) {
  const body = String(data.get("body") ?? "");
  const quick = data.get("quickPost") === true;
  return {
    summary: String(data.get("description") ?? "").trim() || (quick ? shortSummary(body) : ""),
    category: data.get("category") || (quick ? defaultCategory(categories) : ""),
  };
}

cms.registerEventListener({
  name: "preSave",
  handler: async ({ entry }) => {
    const data = entry.get("data");
    if (data.has("categories")) {
      const categories = data.get("categories")?.toJS() ?? [];
      const ids = new Set();
      const names = new Set();
      for (const { id, name } of categories) {
        const normalizedName = String(name ?? "").trim().normalize("NFKC").toLowerCase();
        if (!/^[A-Za-z0-9一-龥]+(?:-[A-Za-z0-9一-龥]+)*$/.test(id ?? "") || id === "未分类" || !normalizedName || normalizedName === "未分类") {
          throw new Error("请填写有效的栏目标识和名称，名称不能使用「未分类」。");
        }
        if (ids.has(id.toLowerCase()) || names.has(normalizedName)) throw new Error("栏目名称和栏目标识都必须唯一。");
        ids.add(id.toLowerCase());
        names.add(normalizedName);
      }
      return data;
    }
    if (!data.has("published")) return data;
    const categories = data.get("quickPost") && !data.get("category")
      ? await loadCategories(AbortSignal.timeout(5000)).catch(() => []) : [];
    const { summary, category } = articleMetadata(data, categories);
    const linkedBook = Boolean(String(data.get("readingTitle") ?? "").trim());
    if (linkedBook !== Boolean(data.get("readingYear"))) {
      throw new Error("请同时填写阅读年份和书名，或同时留空。");
    }
    if (!summary) throw new Error("请填写摘要。快捷短文也可以通过一段正文生成摘要。");
    return data.set("description", summary).set("category", category || "").set("releaseRevision", crypto.randomUUID());
  },
});

function inspectMarkdown(body, image, pathname) {
  const text = markdownWithoutCode(body);
  const links = [
    ...[...text.matchAll(/(!?)\[[^\]\n]*\]\(\s*(?:<([^>\n]+)>|([^\s)]+))/g)]
      .map(([, imageMarker, enclosed, plain]) => ({ value: enclosed || plain, image: Boolean(imageMarker) })),
    ...[...text.matchAll(/<(img|a)\b[^>]*?\b(?:src|href)\s*=\s*["']([^"']+)["']/gi)]
      .map(([, tag, value]) => ({ value, image: tag.toLowerCase() === "img" })),
  ];
  if (image) links.push({ value: image, image: true });

  const localImages = new Set();
  const internalLinks = new Set();
  const base = new URL(pathname, publicBlogUrl);
  for (const { value, image: isImage } of links) {
    const raw = value.trim();
    if (isImage && (/^(?:file:|[a-z]:[\\/]|~\/|\/(?:Users|home|var\/folders)\/)/i.test(raw) ||
      (!/^(?:\/|https?:|blob:|data:)/i.test(raw)))) {
      localImages.add(raw);
      continue;
    }
    if (!raw || raw.startsWith("#")) continue;
    try {
      const parsed = new URL(raw, base);
      if (parsed.origin === publicBlogUrl) {
        parsed.hash = "";
        internalLinks.add(parsed.href);
      }
    } catch {
      // 无法解析的路径由具体字段或编辑器处理。
    }
  }
  return {
    localImages: [...localImages],
    internalLinks: [...internalLinks],
    hasNotePlaceholder: /<image\b[^>]*\bname\s*=|\[(?:图片|插图|image)(?:占位)?\]/i.test(text),
  };
}

const PostPreview = window.createClass({
  getInitialState() {
    return { mode: "article", checked: null, checking: false };
  },
  componentDidMount() {
    this.previewRequest = new AbortController();
    loadCategories(this.previewRequest.signal)
      .then((categories) => this.setState({ categories }))
      .catch(() => {});
    fetch(`${cmsPreviewBase}/admin/post-preview.json`, { signal: this.previewRequest.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((site) => { if (site && !this.previewRequest.signal.aborted) this.setState({ site }); })
      .catch(() => {});
  },
  componentWillUnmount() {
    this.previewRequest?.abort();
    this.linkRequest?.abort();
    this.linkRequest = undefined;
    this.deploymentRequest?.abort();
    this.deploymentRequest = undefined;
  },
  async checkLinks(links, signature) {
    this.linkRequest?.abort();
    const request = new AbortController();
    const timeout = window.setTimeout(() => request.abort(), 8000);
    this.linkRequest = request;
    this.setState({ checking: true, checked: null });
    const checked = links.slice(0, 30);
    const results = await Promise.all(checked.map(async (hr) => {
      try {
        const response = await fetch(hr, { method: "HEAD", signal: request.signal });
        return { url: hr, status: response.status };
      } catch {
        return { url: hr, status: 0 };
      }
    }));
    window.clearTimeout(timeout);
    if (this.linkRequest === request) this.setState({ checking: false, checked: { signature, results } });
  },
  async checkDeployment(articleUrl) {
    this.deploymentRequest?.abort();
    const request = new AbortController();
    this.deploymentRequest = request;
    const timeout = setTimeout(() => request.abort(), 8000);
    this.setState({ deployment: { articleUrl, loading: true } });
    const actions = "https://api.github.com/repos/seasonZhu/seasonZhu.github.io/actions/workflows/deploy.yml/runs?branch=main&per_page=1";
    const [workflow, publicPage] = await Promise.allSettled([
      fetch(actions, { signal: request.signal, cache: "no-store" }).then(async (response) => {
        if (!response.ok) throw new Error(String(response.status));
        return (await response.json()).workflow_runs?.[0];
      }),
      fetch(articleUrl, { signal: request.signal, cache: "no-store" }).then(async (response) => {
        const page = response.ok ? new DOMParser().parseFromString(await response.text(), "text/html") : null;
        return {
          status: response.status,
          revision: page?.querySelector('meta[name="season-release-revision"]')?.content,
          commit: page?.querySelector('meta[name="season-deployment-commit"]')?.content,
        };
      }),
    ]);
    clearTimeout(timeout);
    if (this.deploymentRequest !== request) return;
    this.setState({ deployment: {
      articleUrl, run: workflow.value, page: publicPage.value,
    } });
  },
  async copyArticleUrl(articleUrl) {
    try {
      await navigator.clipboard.writeText(articleUrl);
      this.setState({ copyMessage: "已复制文章链接。" });
    } catch {
      const link = this.publicLink;
      if (link) {
        const selection = link.ownerDocument.createRange();
        selection.selectNodeContents(link);
        const current = link.ownerDocument.getSelection();
        current?.removeAllRanges();
        current?.addRange(selection);
      }
      this.setState({ copyMessage: "浏览器禁止自动复制，请手动复制选中的地址。" });
    }
  },
  render() {
    const { entry, widgetFor, getAsset } = this.props;
    const data = entry.get("data");
    const h = window.h;
    const image = resolvePreviewImage(data.get("image"), getAsset);
    const title = data.get("title") || "文章标题";
    const { summary, category } = articleMetadata(data, this.state.categories);
    const categoryName = this.state.categories?.find(({ id }) => id === category)?.name || category;
    const date = data.get("published");
    const slug = data.get("permalink") || entry.get("slug");
    const { localImages, internalLinks, hasNotePlaceholder } = inspectMarkdown(
      String(data.get("body") ?? ""), String(data.get("image") ?? ""), slug ? `/blog/${slug}/` : "/blog/",
    );
    const { mode, checked, checking, site, copyMessage } = this.state;
    const articleUrl = slug && !data.get("draft")
      ? `${publicBlogUrl}/blog/${slug.split("/").map(encodeURIComponent).join("/")}/` : "";
    const deployment = this.state.deployment?.articleUrl === articleUrl ? this.state.deployment : null;
    const run = deployment?.run;
    const workflowUrl = "https://github.com/seasonZhu/seasonZhu.github.io/actions/workflows/deploy.yml";
    const buildStatus = !run ? "见工作流状态徽章"
      : run.status !== "completed" ? (run.status === "queued" ? "排队中" : "部署处理中")
      : ({ success: "成功", failure: "失败", cancelled: "已取消" }[run.conclusion] ?? "已结束，请查看日志");
    const pageStatus = deployment?.page?.status;
    const online = pageStatus >= 200 && pageStatus < 300;
    const revision = data.get("releaseRevision");
    const publicRevision = deployment?.page?.revision;
    const commit = deployment?.page?.commit;
    const revisionIsLive = Boolean(revision && publicRevision === revision && online);
    const revisionStatus = !revision ? "此文章没有后台保存版本记录。"
      : !deployment?.page ? "暂时无法读取线上版本。"
      : revisionIsLive ? "此保存版本已上线。"
      : online ? "线上仍是另一版本。" : "此次保存尚未确认上线。";
    const release = articleUrl && h("aside", { className: "season-publish-checklist", "aria-label": "文章链接与部署" },
      h("h2", null, "文章链接与部署"),
      h("p", { className: "season-release-url" }, h("a", { href: articleUrl, ref: (element) => { this.publicLink = element; }, target: "_blank", rel: "noopener noreferrer" }, articleUrl)),
      h("button", { type: "button", onClick: () => this.copyArticleUrl(articleUrl) }, "复制链接"), " ",
      h("button", { type: "button", disabled: deployment?.loading,
        onClick: () => this.checkDeployment(articleUrl) }, deployment?.loading ? "检查中…" : "检查部署状态"), " ",
      h("a", { href: run?.html_url || workflowUrl, target: "_blank", rel: "noopener noreferrer" }, "GitHub Actions 日志"),
      h("p", null, h("a", { href: workflowUrl, target: "_blank", rel: "noopener noreferrer" },
        h("img", { src: `${workflowUrl}/badge.svg?branch=main`, alt: "GitHub Actions 的 main 部署状态" }))),
      online && h("p", null, h("a", { href: `${articleUrl}#article-share`, target: "_blank", rel: "noopener noreferrer" }, "打开文章的分享图区")),
      deployment && !deployment.loading && h("p", { role: "status" },
        `main 最新部署：${buildStatus}。文章地址：${online ? "已可访问" : pageStatus === 404 ? "尚未上线" : "暂时无法确认"}。${revisionStatus}`),
      revisionIsLive && /^[a-f0-9]{40}$/.test(commit ?? "") &&
        h("a", { href: `https://github.com/seasonZhu/seasonZhu.github.io/commit/${commit}`,
          target: "_blank", rel: "noopener noreferrer" }, `查看上线构建提交 ${commit.slice(0, 7)}`),
      copyMessage && h("p", { role: "status" }, copyMessage),
    );
    const signature = internalLinks.join("\n");
    const results = checked?.signature === signature ? checked.results : [];
    const warnings = results.filter(({ status }) => status === 404 || status === 410);
    const unknown = results.filter(({ status }) => status === 0 || status >= 400 && status !== 404 && status !== 410);
    const extra = Boolean(data.get("readingYear")) !== Boolean(String(data.get("readingTitle") ?? "").trim());
    const checklist = h("aside", { className: "season-publish-checklist", "aria-label": "发布前检查" },
      h("h2", null, "发布前检查"),
      h("ul", null,
        h("li", null, `摘要 · ${summary ? (data.get("description") ? "已填写" : "保存时自动生成") : "建议用一句话概括文章"}`),
        h("li", null, `栏目 · ${category ? (data.get("category") ? "已选择" : `保存时使用${categoryName}`) : "建议选择一个栏目"}`),
        h("li", null, `封面替代文字 · ${!image ? "无封面，跳过" : String(data.get("imageAlt") ?? "").trim() ? "已填写" : "建议描述图片主体，装饰图可留空"}`),
        extra && h("li", null, "书单关联 · 请同时填写阅读年份和书名。"),
        hasNotePlaceholder && h("li", null, "便签导入 · 正文仍有便签图片占位符。"),
        ...localImages.map((src) => h("li", { key: src }, `图片路径需要核对：${src}`)),
      ),
      h("button", {
        type: "button", disabled: checking || !internalLinks.length,
        onClick: () => this.checkLinks(internalLinks, signature),
      }, checking ? "检查中…" : `检查站内链接（${internalLinks.length}）`),
      results.length > 0 && h("p", { role: "status" },
        `检查了 ${results.length} 条：${warnings.length} 条未找到，${unknown.length} 条无法确认。按当前线上站点判断，未发布页面可能尚不可访问。`,
      ),
      ...warnings.map(({ url }) => h("p", { key: url }, `线上链接未找到：${url}`)),
    );
    const tabs = h("div", { className: "season-preview-modes", role: "group", "aria-label": "预览模式" },
      ...[["article", "文章"], ["phone", "手机"], ["poster", "分享图"]].map(([key, label]) =>
        h("button", { type: "button", key, "aria-pressed": mode === key, onClick: () => this.setState({ mode: key }) }, label),
      ),
    );
    const content = mode === "poster"
      ? h("div", { className: "season-poster-preview", style: { "--poster-hue": site?.hue ?? 255 } },
          h("strong", null, site?.title || "Season Blog"),
          (image || site?.banner) && h("img", { src: image || site.banner, alt: "分享图封面裁剪预览" }),
          h("h1", null, title),
          h("p", null, summary),
          h("footer", null, "正式二维码在文章发布后生成"),
        )
      : h("div", { className: mode === "phone" ? "season-phone-preview" : undefined },
          h("h1", null, title),
          h("div", { className: "season-post-meta" }, [date, categoryName].filter(Boolean).join(" · ")),
          image && h("img", { className: "season-post-cover", src: image, alt: String(data.get("imageAlt") ?? "").trim() }),
          h("div", { className: "season-post-body" }, widgetFor("body")),
        );

    return h("article", { className: "season-post-preview" }, checklist, release, tabs, content);
  },
});

function resolvePreviewImage(value, getAsset) {
  if (!value) return "";
  const source = String(getAsset(value) || value);
  return source.startsWith("/") ? `https://seasonzhu.github.io${source}` : source;
}

const AppearancePreview = window.createClass({
  getInitialState() { return { banners: null, failed: false }; },
  componentDidMount() {
    this.request = new AbortController();
    fetch(`${cmsPreviewBase}/admin/post-preview.json`, { signal: this.request.signal })
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status));
        return response.json();
      })
      .then(({ themeBanners, title }) => this.setState({ banners: themeBanners, title, failed: !themeBanners }))
      .catch((error) => {
        if (error.name !== "AbortError") this.setState({ failed: true });
      });
  },
  componentWillUnmount() { this.request.abort(); },
  render() {
    const { entry, getAsset } = this.props;
    const settings = entry.get("data");
    const amber = settings.get("preset") === "amber";
    const accent = amber ? "#b85a09" : "#4b65d1";
    const position = settings.get("bannerPosition") || "center";
    const avatar = resolvePreviewImage(settings.get("avatar"), getAsset);
    const banner = resolvePreviewImage(settings.get("banner"), getAsset) ||
      this.state.banners?.[amber ? "amber" : "starry"];
    const reading = settings.get("layout") === "reading";
    const h = window.h;
    const title = this.state.title || "Season Blog";
    const previewFrame = (mobile) => h("section", { className: "season-layout-preview", "data-mobile": mobile },
      h("h3", null, mobile ? "手机预览" : "桌面预览"),
      h("div", { className: "season-layout-frame", "data-layout": reading ? "reading" : "classic" },
        h("header", null, h("strong", null, title), h("span", null, mobile ? "菜单" : "主页　归档　关于")),
        banner ? h("img", { className: "season-layout-banner", src: banner, alt: "横幅预览",
          style: { objectPosition: position } })
          : h("p", { role: "status" }, this.state.failed ? "暂时无法读取预设横幅。" : "正在读取预设横幅…"),
        h("div", { className: "season-layout-columns" },
          !mobile && !reading && h("aside", null,
            avatar && h("img", { src: avatar, alt: "头像预览" }),
            h("p", null, "作者资料"),
            h("p", null, "栏目与标签")),
          h("div", { className: "season-layout-feed" },
            reading && h("div", { className: "season-layout-identity" },
              avatar && h("img", { src: avatar, alt: "头像预览" }), h("strong", null, title)),
            ...["最新文章", "另一篇文章"].map((label) =>
              h("div", { key: label, className: "season-layout-post" }, h("strong", null, label),
                h("span", null, "日期与文章摘要"))),
          ),
        ),
      ),
    );
    return h("div", { className: "season-appearance-preview", style: { "--season-layout-accent": accent } },
      h("h2", null, reading ? "简洁阅读布局" : "Fuwari 经典布局"),
      h("p", null, amber ? "琥珀街景" : "星间夜色"),
      previewFrame(false),
      previewFrame(true),
    );
  },
});

const markdownWidget = cms.getWidget("markdown");
const toolbarActions = [
  ["season-bilibili", "B 站视频"],
  ["season-spoiler", "剧透折叠"],
  ["season-code", "代码块"],
  ["season-callout", "提示框"],
  ["season-divider", "分隔线"],
];

const fieldUpdates = new EventTarget();
const readingYears = new EventTarget();
let activeReadingYear = "";
const importLabels = { title: "标题", description: "摘要", published: "发布日期", tags: "标签" };

for (const [name, type] of Object.entries({
  title: "string", description: "text", published: "datetime", tags: "list",
  readingYear: "string", readingTitle: "string",
})) {
  const widget = cms.getWidget(type);
  const Control = window.createClass({
    getInitialState() { return { books: {}, year: activeReadingYear }; },
    componentDidMount() {
      fieldUpdates.addEventListener(name, this.applyValue);
      if (name === "readingYear") this.sendYear();
      if (name === "tags") {
        this.request = new AbortController();
        fetch(`${cmsPreviewBase}/admin/editor-index.json`, { signal: this.request.signal })
          .then((response) => response.ok ? response.json() : null)
          .then((index) => { if (index && !this.request.signal.aborted) this.setState({ suggestions: index.tags }); })
          .catch(() => {});
      }
      if (name === "readingTitle") {
        readingYears.addEventListener("change", this.changeYear);
        this.request = new AbortController();
        fetch(`${cmsPreviewBase}/admin/reading-books.json`, { signal: this.request.signal })
          .then((response) => {
            if (!response.ok) throw new Error("书单不可用");
            return response.json();
          })
          .then((books) => this.setState({ books }))
          .catch((error) => {
            if (error.name !== "AbortError") this.setState({ unavailable: true });
          });
      }
    },
    componentDidUpdate(previous) {
      if (name === "readingYear" && previous.value !== this.props.value) this.sendYear();
    },
    componentWillUnmount() {
      fieldUpdates.removeEventListener(name, this.applyValue);
      readingYears.removeEventListener("change", this.changeYear);
      this.request?.abort();
    },
    sendYear() {
      activeReadingYear = String(this.props.value ?? "");
      readingYears.dispatchEvent(new CustomEvent("change", { detail: activeReadingYear }));
    },
    changeYear(event) { this.setState({ year: event.detail }); },
    applyValue(event) {
      this.props.onChange(event.detail);
      if (name === "tags") this.setState(({ revision = 0 }) => ({ revision: revision + 1 }));
    },
    render() {
      const h = window.h;
      const input = h(widget.control, { ...this.props, key: this.state.revision });
      if (name === "tags" && this.state.suggestions?.length) {
        const current = Array.from(this.props.value ?? []);
        const query = (this.state.tagQuery ?? "").trim().toLowerCase();
        const matches = this.state.suggestions.filter((tag) => !current.includes(tag) && tag.toLowerCase().includes(query)).slice(0, 8);
        return h("div", null, input,
          h("div", { className: "season-field-actions" },
            h("input", { type: "search", "aria-label": "搜索常用标签", placeholder: "搜索常用标签",
              value: this.state.tagQuery ?? "", onChange: (event) => this.setState({ tagQuery: event.currentTarget.value }) }),
            ...matches.map((tag) => h("button", { key: tag, type: "button", onClick: () =>
              this.applyValue({ detail: [...current, tag] }) }, tag)),
          ));
      }
      if (name !== "readingTitle") return input;
      const { books, year, unavailable } = this.state;
      const titles = books[year] ?? [];
      return h("div", null, input,
        titles.length > 0 && h("select", {
          "aria-label": "从年度书单选书", className: "season-book-select", value: "",
          onChange: (event) => this.props.onChange(event.currentTarget.value),
        }, h("option", { value: "" }, `从 ${year} 年书单选书`),
        ...titles.map((title) => h("option", { key: title, value: title }, title))),
        unavailable && h("small", null, "书单暂时无法加载，可以手动填写书名。"),
      );
    },
  });
  cms.registerWidget(`season-${name.toLowerCase()}`, Control, widget.preview, widget.schema);
}

async function readMarkdown(contents) {
  const text = contents.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const frontmatter = text.match(/^---[ \t]*\n([\s\S]*?)\n(?:---|\.\.\.)[ \t]*(?:\n|$)/);
  if (!frontmatter || !/^[\w\u3400-\u9fff-]+[ \t]*:/m.test(frontmatter[1])) {
    return { body: text, fields: {} };
  }
  const body = text.slice(frontmatter[0].length);
  try {
    const { parse } = await import("https://cdn.jsdelivr.net/npm/yaml@2.8.2/browser/index.js");
    const data = parse(frontmatter[1]) ?? {};
    const fields = {};
    for (const name of ["title", "description"]) {
      if (typeof data[name] === "string" && data[name].trim()) fields[name] = data[name].trim();
    }
    const date = data.published ?? data.date;
    const day = typeof date === "string" && date.match(/^\d{4}-\d{2}-\d{2}(?=$|T| )/)?.[0];
    if (day && !Number.isNaN(Date.parse(day)) && new Date(day).toISOString().slice(0, 10) === day) fields.published = day;
    const tags = typeof data.tags === "string" ? data.tags.split(/[,，]/) : data.tags;
    if (Array.isArray(tags)) {
      const values = [...new Set(tags.filter((tag) => typeof tag === "string").map((tag) => tag.trim()).filter(Boolean))];
      if (values.length) fields.tags = values;
    }
    return { body, fields };
  } catch {
    return { body, fields: {}, warning: "无法读取元数据，仍可导入正文。" };
  }
}

function cleanNote(text) {
  return text.replace(/\r\n?/g, "\n")
    .replace(/<image\b[^>]*\bname\s*=[^>]*>(?:<\/image>)?|\[(?:图片|插图|image)(?:占位)?\]/gi, "")
    .replace(/[ \t]+$/gm, "").replace(/\n{3,}/g, "\n\n").trim();
}

const postFieldSections = {
  settings: ["permalink", "published", "updated", "pinned", "image", "imageAlt", "draft"],
  books: ["readingYear", "readingTitle"],
};
const postRoute = () => /^#\/collections\/posts\//.test(window.location.hash);
const readingListRoute = () => {
  try {
    return decodeURIComponent(window.location.hash).split("?")[0] === "#/collections/pages/entries/看书清单";
  } catch { return false; }
};

function planBookImport(body, year, input) {
  const lines = body.replace(/\r\n?/g, "\n").split("\n");
  const inside = /^20\d{2}$/.test(year);
  if (!inside) return { added: [], duplicates: [], body };
  let start = -1;
  let end = lines.length;
  let fence = "";
  for (let index = 0; index < lines.length; index++) {
    const line = lines[index];
    const delimiter = line.match(/^ {0,3}(`{3,}|~{3,})/)?.[1];
    if (delimiter) {
      if (!fence) fence = delimiter;
      else if (delimiter[0] === fence[0] && delimiter.length >= fence.length) fence = "";
      continue;
    }
    if (fence || !/^#{1,2}\s/.test(line)) continue;
    if (start >= 0) { end = index; break; }
    if (line.match(/^##\s+(20\d{2})\s*年/)?.[1] === year) start = index;
  }
  const title = (line) => line.trim().replace(/^(?:[-*+]\s+|\d+[.)、]\s*)/, "").split(" · ")[0].trim();
  const key = (value) => value.normalize("NFKC").replace(/[《》\s，,。！!：:]/g, "").toLowerCase();
  const known = new Set(start < 0 ? [] : lines.slice(start + 1, end)
    .filter((line) => /^\s*(?:[-*+]|\d+[.)])\s+/.test(line)).map((line) => key(title(line))));
  const added = [];
  const duplicates = [];
  for (const line of input.split(/\r?\n/)) {
    const book = title(line);
    const id = key(book);
    if (!id) continue;
    if (known.has(id)) duplicates.push(book);
    else { known.add(id); added.push(book); }
  }
  if (added.length === 0) return { added, duplicates, body };
  const items = added.map((book) => {
    const escaped = book.replace(/[\\`*_{}[\]<>]/g, "\\$&");
    return `- ${escaped.startsWith("《") ? escaped : `《${escaped}》`}`;
  });
  if (start < 0) {
    const firstYear = lines.findIndex((line) => /^##\s+20\d{2}\s*年/.test(line));
    const position = firstYear < 0 ? lines.length : firstYear;
    lines.splice(position, 0, "", `## ${year} 年`, "", ...items, "");
  } else {
    let position = end;
    while (position > start + 1 && !lines[position - 1].trim()) position--;
    lines.splice(position, 0, ...(position === start + 1 ? [""] : []), ...items,
      ...(position === end && end < lines.length ? [""] : []));
  }
  return { added, duplicates, body: lines.join("\n").trimEnd() + "\n" };
}

const WritingControl = window.createClass({
  getInitialState() {
    return { templates: [], action: null, values: {}, revision: 0, status: "", sections: {} };
  },
  componentDidMount() {
    if (postRoute()) {
      this.loadTemplates();
      this.syncPostSections();
    }
  },
  componentDidUpdate(_, previous) {
    if (previous.sections !== this.state.sections) this.syncPostSections();
  },
  syncPostSections() {
    const pane = this.root?.closest('[class*="ControlPaneContainer"]');
    if (!pane) return;
    this.sectionFields = [...pane.querySelectorAll("label[for]")].flatMap((label) => {
      const section = Object.entries(postFieldSections)
        .find(([, fields]) => fields.some((field) => label.htmlFor.startsWith(`${field}-field-`)))?.[0];
      if (!section) return [];
      const field = label.closest('[class*="ControlContainer"]');
      if (field) field.hidden = !this.state.sections[section];
      return field ? [field] : [];
    });
  },
  componentWillUnmount() {
    this.templateRequest?.abort();
    this.sectionFields?.forEach((field) => { field.hidden = false; });
  },
  async loadTemplates() {
    this.templateRequest?.abort();
    const request = new AbortController();
    this.templateRequest = request;
    try {
      const response = await fetch(`${cmsPreviewBase}/admin/writing-templates.json`, {
        cache: "no-store",
        signal: request.signal,
      });
      if (!response.ok) throw new Error(String(response.status));
      const { templates } = await response.json();
      this.setState({ templates: templates ?? [], status: "" });
    } catch (error) {
      if (error.name !== "AbortError") this.setState({ status: "写作模板暂时无法加载，请重试。" });
    }
  },
  replaceBody(body, status) {
    this.props.onChange(body);
    this.setState(({ revision }) => ({ revision: revision + 1, status, action: null, pending: null }));
  },
  openImage() {
    const trigger = this.root.querySelector('button[title="添加组件"], button[title="Add component"]');
    if (!trigger) {
      this.setState({ status: "先切换到富文本模式，再插入图片。" });
      return;
    }
    const pickers = () => [...this.root.querySelectorAll("button")].filter((button) =>
      /^(选择图片|Choose an image|Choose image)$/i.test(button.textContent.trim()));
    const previous = new Set(pickers());
    const menuTrigger = trigger.parentElement;
    // 在快捷按钮的点击派发结束后打开菜单，避免 Decap 将它当作外部点击关闭。
    window.setTimeout(() => {
      if (!this.root) return;
      if (menuTrigger.getAttribute("aria-expanded") !== "true") menuTrigger.click();
      requestAnimationFrame(() => {
        const item = [...this.root?.querySelectorAll('[role="menuitem"]') ?? []]
          .find((node) => /^(Image|图片)$/.test(node.textContent.trim()));
        if (!item) {
          this.setState({ status: "选图菜单未打开，请使用编辑器的「添加组件 → Image」。" });
          return;
        }
        item.click();
        requestAnimationFrame(() => {
          if (this.root) pickers().find((button) => !previous.has(button))?.click();
        });
      });
    }, 0);
  },
  insert(text) {
    if (!text?.trim()) {
      this.setState({ status: "没有可插入的正文。" });
      return;
    }
    const current = String(this.props.value ?? "");
    const body = text.replace(/^\n+|\n+$/g, "");
    this.replaceBody(current.trim() ? `${current.replace(/\n+$/, "")}\n\n${body}` : body, "已追加到正文末尾。");
  },
  async importMarkdown(event) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    if (!/\.(md|markdown)$/i.test(file.name)) {
      this.setState({ status: "请选择 .md 或 .markdown 文件。" });
      return;
    }
    try {
      const pending = await readMarkdown(await file.text());
      if (!postRoute()) pending.fields = {};
      this.setState({ action: "import", pending, selected: {}, status: "" });
    } catch {
      this.setState({ status: "读取文件失败，请检查文件后重试。" });
    }
  },
  showAction(id) {
    const component = editorComponents.get(id);
    if (component.fields.length === 0) {
      this.insert(component.toBlock({}));
      return;
    }
    this.setState({
      action: id,
      values: Object.fromEntries(component.fields.map((field) => [field.name, field.default ?? ""])),
      status: "",
    });
  },
  renderAction() {
    const { action, pending, selected, note = "" } = this.state;
    const h = window.h;
    const cancel = h("button", { type: "button", onClick: () => this.setState({ action: null, pending: null }) }, "取消");
    if (action === "books") {
      const { year = String(new Date().getFullYear()), bookLines = "" } = this.state;
      const plan = planBookImport(String(this.props.value ?? ""), year, bookLines);
      return h("div", { className: "season-writing-fields" },
        h("label", null, "书单年份", h("input", { value: year, inputMode: "numeric", maxLength: 4,
          onChange: (event) => this.setState({ year: event.currentTarget.value }) })),
        h("label", null, "每行一本书", h("textarea", { rows: 6, value: bookLines,
          onChange: (event) => this.setState({ bookLines: event.currentTarget.value }) })),
        h("p", null, `将新增 ${plan.added.length} 本${plan.added.length ? "：" + plan.added.join("、") : ""}`),
        plan.duplicates.length > 0 && h("p", null, `跳过重复项：${plan.duplicates.join("、")}`),
        h("button", { type: "button", disabled: !plan.added.length, onClick: () =>
          this.replaceBody(plan.body, `已把 ${plan.added.length} 本书加入 ${year} 年书单。`) }, "写入书单"), cancel);
    }
    if (action === "note") {
      const cleaned = cleanNote(note);
      return h("div", { className: "season-writing-fields" },
        h("label", null, "粘贴便签", h("textarea", { rows: 5, value: note,
          onChange: (event) => this.setState({ note: event.currentTarget.value }) })),
        h("label", null, "整理预览", h("textarea", { rows: 5, value: cleaned, readOnly: true })),
        h("button", { type: "button", disabled: !cleaned, onClick: () => {
          if (!String(this.props.value ?? "").trim() || window.confirm("用整理后的便签替换当前正文？")) {
            this.replaceBody(cleaned, "已替换正文。");
          }
        } }, "替换正文"), cancel);
    }
    if (action === "import" && pending) {
      return h("div", { className: "season-writing-fields" },
        h("p", null, pending.warning || "正文将追加到末尾。勾选的字段会覆盖表单中的对应值。"),
        ...Object.entries(pending.fields).map(([name, value]) =>
          h("label", { key: name, className: "season-import-option" },
            h("input", { type: "checkbox", checked: Boolean(selected[name]),
              onChange: (event) => this.setState({ selected: { ...selected, [name]: event.currentTarget.checked } }) }),
            `${importLabels[name]}：${Array.isArray(value) ? value.join("、") : value}`)),
        h("label", null, "正文预览", h("textarea", { rows: 4, value: pending.body, readOnly: true })),
        h("button", { type: "button", disabled: !pending.body.trim() && !Object.values(selected).some(Boolean),
          onClick: () => {
            for (const [name, value] of Object.entries(pending.fields)) {
              if (selected[name]) fieldUpdates.dispatchEvent(new CustomEvent(name, { detail: value }));
            }
            if (pending.body.trim()) this.insert(pending.body);
            else this.setState({ action: null, pending: null, status: "已带入所选字段。" });
          } }, "确认导入"), cancel);
    }
    const component = editorComponents.get(action);
    if (!component) return null;
    return h("div", { className: "season-writing-fields" },
      ...component.fields.map((field) => {
        const props = {
          value: this.state.values[field.name],
          onChange: (event) => {
            const value = event.currentTarget.value;
            this.setState(({ values }) => ({ values: { ...values, [field.name]: value } }));
          },
        };
        return h("label", { key: field.name }, field.label,
          field.widget === "select"
            ? h("select", props, ...field.options.map(({ value, label }) => h("option", { key: value, value }, label)))
            : h(field.widget === "text" ? "textarea" : "input", props),
        );
      }),
      h("button", { type: "button", onClick: () => {
        const invalid = component.fields.find(({ name, pattern }) => pattern && !new RegExp(pattern[0]).test(this.state.values[name]));
        if (invalid) this.setState({ status: invalid.pattern[1] });
        else this.insert(component.toBlock(this.state.values));
      } }, "插入正文"),
      h("button", { type: "button", onClick: () => this.setState({ action: null, status: "" }) }, "取消"),
    );
  },
  render() {
    const h = window.h;
    const { templates, revision, status } = this.state;
    return h("div", { className: this.props.classNameWrapper, ref: (element) => { this.root = element; } },
      h("div", { className: "season-writing-toolbar", role: "group", "aria-label": "正文快捷操作" },
        h("div", { className: "season-writing-row season-writing-primary" },
          h("button", { type: "button", onMouseDown: (event) => event.preventDefault(), onClick: this.openImage }, "插入图片"),
          h("button", { type: "button", onClick: () => this.setState({ action: "note", status: "", note: "" }) }, "整理便签"),
          h("button", { type: "button", onClick: () => this.fileInput.click() }, "导入 Markdown"),
          readingListRoute() && h("button", { type: "button", onClick: () => this.setState({ action: "books", bookLines: "" }) }, "批量录入书单"),
          h("input", { type: "file", accept: ".md,.markdown,text/markdown", hidden: true,
            ref: (element) => { this.fileInput = element; }, onChange: this.importMarkdown }),
        ),
        h("div", { className: "season-writing-row" },
          h("span", { className: "season-writing-label" }, "组件"),
          ...toolbarActions.map(([id, label]) => h("button", { key: id, type: "button", onClick: () => this.showAction(id) }, label)),
        ),
        templates.length > 0 && h("div", { className: "season-writing-row" },
          h("span", { className: "season-writing-label" }, "模板"),
          ...templates.map(({ name, body }, index) => h("button", { key: index, type: "button", onClick: () => this.insert(body) }, name)),
        ),
        h("small", { className: "season-local-backup" },
          "未保存的编辑可从当前浏览器的本机备份恢复。跨设备续写请保存到工作流。"),
        this.renderAction(),
        status && h("p", { role: "status" }, status),
        status === "写作模板暂时无法加载，请重试。" &&
          h("button", { type: "button", onClick: this.loadTemplates }, "重新加载模板"),
      ),
      h(markdownWidget.control, { ...this.props, key: revision }),
      postRoute() && h("div", { className: "season-field-actions season-editor-sections" },
        ...[["settings", "文章设置"], ["books", "关联年度书单"]].map(([key, label]) =>
          h("button", { key, type: "button", "aria-expanded": Boolean(this.state.sections[key]),
            onClick: () => this.setState(({ sections }) => ({ sections: { ...sections, [key]: !sections[key] } })) }, label))),

    );
  },
});

cms.registerWidget("season-writing", WritingControl, markdownWidget.preview, markdownWidget.schema);

cms.registerPreviewStyle("/admin/editor-preview.css");
cms.registerPreviewTemplate("posts", PostPreview);
cms.registerPreviewTemplate("appearance", AppearancePreview);
cms.init();

// Decap 按栏目 ID 分组，保留筛选键并更新分组标题。
let groupCatalog = null;
function updateCategoryGroups() {
  if (!groupCatalog || !/^#\/collections\/posts(?:\?.*)?$/.test(window.location.hash)) return;
  for (const heading of document.querySelectorAll('[id^="按栏目"] > h2')) {
    const id = heading.parentElement.id.slice("按栏目".length);
    const category = groupCatalog.find((item) => item.id === id);
    const name = !id || id === "null" ? "未分类"
      : category && category.enabled !== false ? category.name : `${category?.name || id}（历史栏目）`;
    if (heading.textContent !== name) heading.textContent = name;
  }
}
function watchCategoryGroups() {
  if (!/^#\/collections\/posts(?:\?.*)?$/.test(window.location.hash)) return;
  loadCategories().then((categories) => {
    groupCatalog = categories;
    updateCategoryGroups();
  }).catch(() => {});
}
window.addEventListener("hashchange", watchCategoryGroups);
new MutationObserver(updateCategoryGroups).observe(document.body, { childList: true, subtree: true });
watchCategoryGroups();
