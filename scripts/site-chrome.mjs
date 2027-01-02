export const SITE_NAME = 'MCSheng';

const SOURCE_REPOSITORY = 'https://github.com/MCSheng-1/OwnWeb';

export const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (character) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[character]
  );

export function renderSiteHead({
  title,
  description,
  root = '../',
  katexCss = false,
  pageStylesheet = 'blog.css',
  pageScript = '',
}) {
  const katexLink = katexCss
    ? `\n    <link rel="stylesheet" href="${root}assets/vendor/katex/katex.min.css">`
    : '';
  const pageStylesheetLink = pageStylesheet
    ? `\n    <link rel="stylesheet" href="${root}assets/css/${pageStylesheet}">`
    : '';
  const pageScriptTag = pageScript
    ? `\n    <script src="${root}assets/js/${pageScript}" defer></script>`
    : '';

  return `<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(title)}</title>
    <meta id="metaDescription" name="description" content="${escapeHtml(description)}">
    <meta name="author" content="${SITE_NAME}">
    <meta name="color-scheme" content="light dark">
    <meta name="theme-color" content="#ffffff">
    <link rel="icon" href="${root}assets/img/gravatar.png" type="image/png">

    <!-- Restore the saved appearance before the stylesheet paints. -->
    <script>
        (() => {
            try {
                const savedTheme = localStorage.getItem("theme");
                const theme = savedTheme === "light" || savedTheme === "dark"
                    ? savedTheme
                    : window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
                document.documentElement.dataset.theme = theme;
                if (localStorage.getItem("lang") === "zh") {
                    document.documentElement.lang = "zh-CN";
                }
            } catch {
                // Storage may be unavailable; the default light English page still works.
            }
        })();
    </script>

    <link rel="preload" href="${root}assets/fonts/inter-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="preload" href="${root}assets/fonts/inter-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="stylesheet" href="${root}assets/vendor/laikit/theme.css">
    <link rel="stylesheet" href="${root}assets/css/site.css">${katexLink}${pageStylesheetLink}
    <script src="${root}assets/js/site.js" defer></script>${pageScriptTag}
</head>`;
}

export function renderSiteHeader(root, activePage) {
  const isBlog = activePage === 'blog';
  const isMoments = activePage === 'moments';

  return `    <header class="site-header" id="siteHeader">
        <nav class="nav" aria-label="Primary navigation" data-i18n-aria-label="navAriaLabel">
            <button class="icon-button menu-button"
                    id="menuButton"
                    type="button"
                    aria-controls="siteNav"
                    aria-expanded="false"
                    aria-label="Open navigation"
                    title="Open navigation">
                <svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <use href="${root}assets/icons.svg#icon-menu"></use>
                </svg>
            </button>

            <a class="brand" href="${root}index.html">
                <img class="brand-logo" src="${root}assets/img/gravatar.png" alt="" width="32" height="32">
                <span data-i18n="brand">MCSheng's Home</span>
            </a>

            <div class="nav-links" id="siteNav">
                <a class="nav-link" href="${root}index.html#about" data-i18n="navAbout">About</a>
                <a class="nav-link" href="${root}index.html#works" data-i18n="navWorks">Works</a>
                <a class="nav-link${isMoments ? ' is-active' : ''}"
                   href="${root}moments/"
                   data-i18n="navMoments"${
                     isMoments ? '\n                   aria-current="page"' : ''
                   }>Moments</a>
                <a class="nav-link${isBlog ? ' is-active' : ''}"
                   href="${root}blog/index.html"
                   data-i18n="navBlog"${
                     isBlog ? '\n                   aria-current="page"' : ''
                   }>Blog</a>
            </div>

            <div class="nav-actions">
                <button class="icon-button lang-button"
                        id="langButton"
                        type="button"
                        aria-label="Switch language to Chinese"
                        title="Switch language to Chinese">
                    <span data-i18n="langButtonText">中文</span>
                </button>
                <button class="icon-button theme-button"
                        id="themeButton"
                        type="button"
                        aria-label="Switch to dark mode"
                        title="Switch to dark mode">
                    <svg class="icon theme-icon-sun" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                        <use href="${root}assets/icons.svg#icon-sun"></use>
                    </svg>
                    <svg class="icon theme-icon-moon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                        <use href="${root}assets/icons.svg#icon-moon"></use>
                    </svg>
                </button>
            </div>
        </nav>
    </header>`;
}

export function renderSiteFooter(root) {
  return `    <footer class="site-footer">
        <div class="footer-inner">
            <p data-i18n="thanks">Thanks for visiting!</p>
            <p>
                <a href="${SOURCE_REPOSITORY}" target="_blank" rel="noopener noreferrer" data-i18n="footerSource">Source on GitHub</a>
            </p>
            <p>
                <span data-i18n="footerCredit">Design adapted from</span>
                <a href="https://lailai.one" target="_blank" rel="noopener noreferrer">lailai.one</a>
                (<a href="${root}LICENSES/LAILAI0916-MIT.txt">MIT</a>)
                <span class="footer-separator" aria-hidden="true">·</span>
                <a href="${root}THIRD_PARTY_NOTICES.md" data-i18n="footerLicenses">Credits &amp; licenses</a>
            </p>
        </div>
    </footer>`;
}
