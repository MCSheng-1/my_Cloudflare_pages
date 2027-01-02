import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import rehypeKatex from 'rehype-katex';
import rehypePrettyCode from 'rehype-pretty-code';
import rehypeStringify from 'rehype-stringify';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { bundledThemes } from 'shiki';
import { unified } from 'unified';

import {
  escapeHtml,
  renderSiteFooter,
  renderSiteHead,
  renderSiteHeader,
} from './site-chrome.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BLOG_DIR = path.join(ROOT, 'blog');
const POSTS_DIR = path.join(BLOG_DIR, 'posts');
const KATEX_SOURCE = path.join(ROOT, 'node_modules', 'katex', 'dist');
const KATEX_DESTINATION = path.join(ROOT, 'assets', 'vendor', 'katex');

const MAX_EXCERPT_LENGTH = 112;
const POSTS_PER_PAGE = 10;

const stripInlineMarkdown = (value) =>
  value
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[`*_~]/g, '')
    .trim();

function walk(node, callback) {
  callback(node);
  if (Array.isArray(node.children)) {
    for (const child of node.children) walk(child, callback);
  }
}

function collectText(node) {
  if (!node) return '';
  if (node.type === 'text' || node.type === 'inlineCode') return node.value;
  if (node.type === 'inlineMath' || node.type === 'math' || node.type === 'html') return '';
  if (node.type === 'break') return ' ';
  if (node.type === 'image') return node.alt || '';
  return (node.children || []).map(collectText).join('');
}

function fallbackExcerpt(stats) {
  const parts = [];
  if (stats.code > 0) parts.push('C++ 代码');
  if (stats.inlineMath + stats.displayMath > 0) parts.push('数学公式');
  if (!parts.length) return '学习笔记。';
  return `${parts.join('与')}笔记。`;
}

function makeExcerpt(tree, stats, isContest) {
  if (isContest) return '模拟赛赛后总结与题解记录。';

  const blocks = [];
  for (const node of tree.children) {
    if (node.type !== 'paragraph' && node.type !== 'list') continue;
    let containsMath = false;
    walk(node, (child) => {
      if (child.type === 'inlineMath' || child.type === 'math') containsMath = true;
    });
    if (containsMath) continue;

    const text = collectText(node).replace(/\s+/g, ' ').trim();
    if (text.length >= 16 && !/[:：]$/.test(text)) blocks.push(text);
    if (blocks.join(' ').length >= MAX_EXCERPT_LENGTH) break;
  }

  let excerpt = blocks.join(' ').trim();
  if (excerpt.length < 16) excerpt = fallbackExcerpt(stats);
  if (excerpt.length > MAX_EXCERPT_LENGTH) {
    excerpt = `${excerpt.slice(0, MAX_EXCERPT_LENGTH).trimEnd()}…`;
  }
  return excerpt;
}

function extractTitleAndMarkdown(source, filenameTitle) {
  const markdown = source.replace(/\r\n?/g, '\n');
  const heading = markdown.match(/^#\s+(.+?)\s*$/m);
  if (!heading || markdown.slice(0, heading.index).trim() !== '') {
    return { markdown, title: filenameTitle };
  }

  const rawHeading = heading[1].trim();
  if (/总分/.test(rawHeading)) {
    // Contest headers also carry the score, so keep them as the first paragraph.
    return {
      markdown: `${markdown.slice(0, heading.index)}${rawHeading}${markdown.slice(
        heading.index + heading[0].length
      )}`,
      title: filenameTitle,
    };
  }

  return {
    markdown: `${markdown.slice(0, heading.index)}${markdown.slice(
      heading.index + heading[0].length
    )}`,
    title: stripInlineMarkdown(rawHeading),
  };
}

function normalizeDisplayMath(markdown) {
  const lines = markdown.split('\n');
  const output = [];
  let fence = '';

  for (const line of lines) {
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);
    if (fenceMatch) {
      const marker = fenceMatch[1];
      if (!fence) {
        fence = marker;
      } else if (marker[0] === fence[0] && marker.length >= fence.length && line.trim() === marker) {
        fence = '';
      }
      output.push(line);
      continue;
    }

    if (!fence) {
      const singleLineDisplay = line.match(/^(\s*)\$\$([^$\n]+?)\$\$\s*$/);
      if (singleLineDisplay) {
        output.push(
          `${singleLineDisplay[1]}$$`,
          `${singleLineDisplay[1]}${singleLineDisplay[2].trim()}`,
          `${singleLineDisplay[1]}$$`
        );
        continue;
      }
    }
    output.push(line);
  }

  return output.join('\n');
}

function stripLeadingSeparators(markdown) {
  let result = markdown.replace(/^(?:[ \t]*\n)+/, '');
  while (/^[ \t]*(?:\*{4,}|-{3,}|_{3,})[ \t]*\n+/.test(result)) {
    result = result.replace(/^[ \t]*(?:\*{4,}|-{3,}|_{3,})[ \t]*\n+/, '');
    result = result.replace(/^(?:[ \t]*\n)+/, '');
  }
  return result;
}

function remarkDemoteContentHeadings() {
  return (tree) => {
    walk(tree, (node) => {
      if (node.type === 'heading' && node.depth === 1) node.depth = 2;
    });
  };
}

function languageLabel(language) {
  const normalized = String(language || '').toLowerCase();
  if (normalized === 'cpp' || normalized === 'c++') return 'C++';
  return language || 'Code';
}

function rehypeCodeWindows() {
  return (tree) => {
    walk(tree, (node) => {
      if (node.type !== 'element' || node.tagName !== 'figure') return;
      if (
        !node.properties ||
        !(
          'dataRehypePrettyCodeFigure' in node.properties ||
          'data-rehype-pretty-code-figure' in node.properties
        )
      ) {
        return;
      }

      const pre = node.children.find(
        (child) => child.type === 'element' && child.tagName === 'pre'
      );
      if (!pre) return;

      const language =
        pre.properties?.['data-language'] ||
        pre.properties?.dataLanguage ||
        pre.properties?.lang ||
        'plaintext';
      node.properties.className = ['code-window'];
      node.children.unshift({
        type: 'element',
        tagName: 'div',
        properties: { className: ['code-window-bar'] },
        children: [
          {
            type: 'element',
            tagName: 'span',
            properties: { className: ['code-dots'], ariaHidden: 'true' },
            children: ['red', 'yellow', 'green'].map((color) => ({
              type: 'element',
              tagName: 'span',
              properties: { className: ['code-dot', `code-dot--${color}`] },
              children: [],
            })),
          },
          {
            type: 'element',
            tagName: 'span',
            properties: { className: ['code-language'] },
            children: [{ type: 'text', value: languageLabel(language) }],
          },
          {
            type: 'element',
            tagName: 'button',
            properties: {
              type: 'button',
              className: ['code-copy'],
              ariaLabel: 'Copy code',
              title: 'Copy code',
            },
            children: [{ type: 'text', value: 'Copy' }],
          },
        ],
      });
    });
  };
}

// Shiki ships the Atom One Light palette under the `one-light` ID. Register the
// palette explicitly as `atom-one-light` so generated HTML records the theme
// that readers actually see in light mode.
const oneLightModule = await bundledThemes['one-light']();
const atomOneLightTheme = {
  ...(oneLightModule.default || oneLightModule),
  name: 'atom-one-light',
  displayName: 'Atom One Light',
};

const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkMath)
  .use(remarkDemoteContentHeadings)
  .use(remarkRehype)
  .use(rehypeKatex, { throwOnError: true, strict: 'ignore' })
  .use(rehypePrettyCode, {
    theme: { light: atomOneLightTheme, dark: 'one-dark-pro' },
    keepBackground: false,
    defaultLang: 'plaintext',
  })
  .use(rehypeCodeWindows)
  .use(rehypeStringify);

async function syncKatexAssets() {
  const fontSource = path.join(KATEX_SOURCE, 'fonts');
  const fontDestination = path.join(KATEX_DESTINATION, 'fonts');
  await fs.mkdir(fontDestination, { recursive: true });
  await fs.copyFile(
    path.join(KATEX_SOURCE, 'katex.min.css'),
    path.join(KATEX_DESTINATION, 'katex.min.css')
  );
  for (const entry of await fs.readdir(fontSource, { withFileTypes: true })) {
    if (
      !entry.isFile() ||
      !['.woff2', '.woff', '.ttf'].includes(path.extname(entry.name).toLowerCase())
    ) {
      continue;
    }
    await fs.copyFile(path.join(fontSource, entry.name), path.join(fontDestination, entry.name));
  }
}

async function loadPosts() {
  const entries = (await fs.readdir(POSTS_DIR, { withFileTypes: true }))
    .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
    .sort((a, b) => a.name.localeCompare(b.name, 'en'));

  const posts = [];
  const ids = new Set();

  for (const entry of entries) {
    const match = entry.name.match(/\.(\d+)\.md$/);
    if (!match) throw new Error(`Post filename needs a numeric suffix: ${entry.name}`);
    const id = match[1];
    if (ids.has(id)) throw new Error(`Duplicate post id: ${id}`);
    ids.add(id);

    const filenameTitle = entry.name.slice(0, -`.${id}.md`.length).trim();
    const source = await fs.readFile(path.join(POSTS_DIR, entry.name), 'utf8');
    const prepared = extractTitleAndMarkdown(source, filenameTitle);
    prepared.markdown = normalizeDisplayMath(stripLeadingSeparators(prepared.markdown));

    const parsedTree = unified()
      .use(remarkParse)
      .use(remarkGfm)
      .use(remarkMath)
      .parse(prepared.markdown);
    const stats = { code: 0, inlineMath: 0, displayMath: 0 };
    walk(parsedTree, (node) => {
      if (node.type === 'code') stats.code += 1;
      if (node.type === 'inlineMath') stats.inlineMath += 1;
      if (node.type === 'math') stats.displayMath += 1;
    });

    const isContest = /^\d{4}\.\d{1,2}\.\d{1,2}\b|模拟赛|CSP-J|CSP-S/.test(filenameTitle);
    const tags = [];
    if (stats.code > 0) tags.push({ label: 'C++', tone: 'code' });
    if (stats.inlineMath + stats.displayMath > 0) tags.push({ label: '数学', tone: 'math' });
    if (isContest) tags.push({ label: '模拟赛', tone: 'contest' });
    if (/题解/.test(filenameTitle)) tags.push({ label: '题解', tone: 'solution' });
    if (!tags.length) tags.push({ label: '笔记', tone: 'note' });

    const excerpt = makeExcerpt(parsedTree, stats, isContest);
    const html = String(await processor.process(prepared.markdown));
    if (html.includes('katex-error')) throw new Error(`KaTeX reported an error in ${entry.name}`);
    if ((html.match(/<figure\b[^>]*\bclass="code-window"[^>]*>/g) || []).length !== stats.code) {
      throw new Error(`Code block count mismatch in ${entry.name}`);
    }

    posts.push({
      id,
      filename: entry.name,
      title: prepared.title,
      excerpt,
      tags,
      stats,
      html,
      contest: isContest,
    });
  }

  return posts.sort((a, b) => Number(b.id) - Number(a.id));
}

function renderTags(tags) {
  return `<div class="blog-tags">${tags
    .map((tag) => `<span class="blog-tag blog-tag--${tag.tone}">${escapeHtml(tag.label)}</span>`)
    .join('')}</div>`;
}

function blogIndexHref(root, page) {
  return page === 1 ? `${root}blog/index.html` : `${root}blog/page/${page}.html`;
}

function renderPaginator(page, totalPages, root) {
  if (totalPages <= 1) return '';

  const mid = Math.min(Math.max(page, 2), totalPages - 1);
  const pageNumbers = Array.from(new Set([1, mid - 1, mid, mid + 1, totalPages])).filter(
    (number) => number >= 1 && number <= totalPages
  );
  const hasPrevious = page > 1;
  const hasNext = page < totalPages;
  const previous = hasPrevious
    ? `<a class="blog-page-nav" href="${blogIndexHref(root, page - 1)}" aria-label="Previous" data-i18n-aria-label="paginationPrev">←</a>`
    : `<span class="blog-page-nav blog-page-nav--disabled" aria-disabled="true" aria-label="Previous" data-i18n-aria-label="paginationPrev">←</span>`;
  const next = hasNext
    ? `<a class="blog-page-nav" href="${blogIndexHref(root, page + 1)}" aria-label="Next" data-i18n-aria-label="paginationNext">→</a>`
    : `<span class="blog-page-nav blog-page-nav--disabled" aria-disabled="true" aria-label="Next" data-i18n-aria-label="paginationNext">→</span>`;
  const items = pageNumbers
    .map((number, index) => {
      const showEllipsis = index > 0 && number - pageNumbers[index - 1] > 1;
      const current =
        number === page
          ? `<span class="blog-page-number blog-page-number--active" aria-current="page">${number}</span>`
          : `<a class="blog-page-number" href="${blogIndexHref(root, number)}">${number}</a>`;
      const ellipsis = showEllipsis
        ? `                            <li class="blog-page-ellipsis" aria-hidden="true">…</li>\n`
        : '';
      return `${ellipsis}                            <li>${current}</li>`;
    })
    .join('\n');

  return `            <nav class="blog-pagination" aria-label="Pagination" data-i18n-aria-label="paginationLabel">
                ${previous}
                <ol class="blog-page-list">
${items}
                </ol>
                ${next}
            </nav>`;
}

function renderBlogIndex(posts, page, totalPages, root) {
  const start = (page - 1) * POSTS_PER_PAGE;
  const visiblePosts = posts.slice(start, start + POSTS_PER_PAGE);
  const cards = visiblePosts
    .map(
      (post) => `            <article class="card blog-card" lang="zh-CN">
                <a class="blog-card-link" href="${root}blog/${post.id}.html">
                    ${renderTags(post.tags)}
                    <h2 class="blog-card-title">${escapeHtml(post.title)}</h2>
                    <p class="blog-card-excerpt">${escapeHtml(post.excerpt)}</p>
                    <span class="blog-card-footer">
                        <span class="blog-read-more"><span data-i18n="blogReadMore">Read post</span><span aria-hidden="true"> →</span></span>
                    </span>
                </a>
            </article>`
    )
    .join('\n');

  const main = `        <main id="main" class="blog-main">
            <header class="blog-hero">
                <div class="blog-hero-copy">
                    <h1 class="blog-title">
                        <span class="blog-title-icon" aria-hidden="true">
                            <svg class="icon" viewBox="0 0 24 24" focusable="false">
                                <use href="${root}assets/icons.svg#icon-pen-line"></use>
                            </svg>
                        </span>
                        <span data-i18n="blogTitle">Blog</span>
                    </h1>
                    <p class="blog-subtitle" data-i18n="blogSubtitle">Notes, solutions, and formula derivations.</p>
                </div>
                <span class="blog-count"><strong>${posts.length}</strong> <span data-i18n="blogPostsLabel">posts</span></span>
            </header>

            <div class="blog-grid">
${cards}
            </div>

${renderPaginator(page, totalPages, root)}
        </main>`;

  return `${renderSiteHead({
    title: 'Blog | MCSheng',
    description: 'Notes, solutions, and formula derivations by MCSheng.',
    root,
  })}
<body id="top" data-page="blog-index">
    <a class="skip-link" href="#main" data-i18n="skipToContent">Skip to content</a>

${renderSiteHeader(root, 'blog')}

${main}

${renderSiteFooter(root)}
</body>
</html>
`;
}

function renderPostPage(post) {
  const main = `        <main id="main" class="blog-main">
            <div class="blog-article">
                <nav class="post-breadcrumb" aria-label="Breadcrumb">
                    <a href="index.html">
                        <span aria-hidden="true">←</span>
                        <span data-i18n="blogBack">Back to blog</span>
                    </a>
                </nav>

                <header class="post-header">
                    ${renderTags(post.tags)}
                    <h1 class="post-title" lang="zh-CN">${escapeHtml(post.title)}</h1>
                </header>

                <article class="card post-content" lang="zh-CN">
${post.html}
                </article>
            </div>
        </main>`;

  return `${renderSiteHead({
    title: `${post.title} | MCSheng`,
    description: post.excerpt,
    katexCss: post.stats.inlineMath + post.stats.displayMath > 0,
  })}
<body id="top" data-page="blog-post">
    <a class="skip-link" href="#main" data-i18n="skipToContent">Skip to content</a>

${renderSiteHeader('../', 'blog')}

${main}

${renderSiteFooter('../')}
</body>
</html>
`;
}

async function removeStaleGeneratedPages(ids, totalPages) {
  const keep = new Set(['index.html', ...ids.map((id) => `${id}.html`)]);
  const existing = await fs.readdir(BLOG_DIR, { withFileTypes: true });
  for (const entry of existing) {
    if (!entry.isFile() || !/^\d+\.html$/.test(entry.name) || keep.has(entry.name)) continue;
    await fs.rm(path.join(BLOG_DIR, entry.name));
  }

  const pageDirectory = path.join(BLOG_DIR, 'page');
  let pageEntries;
  try {
    pageEntries = await fs.readdir(pageDirectory, { withFileTypes: true });
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  if (pageEntries) {
    const keepPages = new Set(
      Array.from({ length: Math.max(0, totalPages - 1) }, (_, index) => `${index + 2}.html`)
    );
    for (const entry of pageEntries) {
      if (!entry.isFile() || !/^\d+\.html$/.test(entry.name) || keepPages.has(entry.name)) {
        continue;
      }
      await fs.rm(path.join(pageDirectory, entry.name));
    }
    if ((await fs.readdir(pageDirectory)).length === 0) {
      await fs.rm(pageDirectory, { recursive: true, force: true });
    }
  }
}

async function main() {
  await syncKatexAssets();
  const posts = await loadPosts();
  if (!posts.length) throw new Error('No Markdown posts found in blog/posts');
  const totalPages = Math.max(1, Math.ceil(posts.length / POSTS_PER_PAGE));

  await fs.writeFile(
    path.join(BLOG_DIR, 'index.html'),
    renderBlogIndex(posts, 1, totalPages, '../'),
    'utf8'
  );
  if (totalPages > 1) {
    const pageDirectory = path.join(BLOG_DIR, 'page');
    await fs.mkdir(pageDirectory, { recursive: true });
    for (let page = 2; page <= totalPages; page += 1) {
      await fs.writeFile(
        path.join(pageDirectory, `${page}.html`),
        renderBlogIndex(posts, page, totalPages, '../../'),
        'utf8'
      );
    }
  }
  for (const post of posts) {
    await fs.writeFile(path.join(BLOG_DIR, `${post.id}.html`), renderPostPage(post), 'utf8');
  }
  await removeStaleGeneratedPages(
    posts.map((post) => post.id),
    totalPages
  );

  const totalCode = posts.reduce((sum, post) => sum + post.stats.code, 0);
  const totalDisplayMath = posts.reduce((sum, post) => sum + post.stats.displayMath, 0);
  const totalInlineMath = posts.reduce((sum, post) => sum + post.stats.inlineMath, 0);
  console.log(
    `Built ${posts.length} posts across ${totalPages} pages (up to ${POSTS_PER_PAGE} per page): ${totalCode} code blocks, ${totalDisplayMath} display formulas, ${totalInlineMath} inline formulas`
  );
  for (const post of posts) {
    console.log(
      `${post.id}  ${post.title}  [${post.tags.map((tag) => tag.label).join(', ')}]  ${post.excerpt}`
    );
  }
}

await main();
