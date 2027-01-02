import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  escapeHtml,
  renderSiteFooter,
  renderSiteHead,
  renderSiteHeader,
} from './site-chrome.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MOMENTS_DIR = path.join(ROOT, 'moments');
const DATA_FILE = path.join(MOMENTS_DIR, 'data.json');
const MOMENTS_PER_PAGE = 15;

const ISO_DATE_TIME =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?(Z|([+-])(\d{2}):(\d{2}))$/;

function fail(message) {
  throw new Error(message);
}

function parseMomentDate(value, label) {
  if (typeof value !== 'string' || !ISO_DATE_TIME.test(value)) {
    fail(`${label} must be an ISO 8601 date-time with a time zone, for example 2027-01-02T22:12:00+08:00.`);
  }

  const match = ISO_DATE_TIME.exec(value);
  const [, year, month, day, hour, minute, second = '00', fraction = '', zone, sign, offsetHour, offsetMinute] =
    match;
  const localTime = Date.UTC(
    Number(year),
    Number(month) - 1,
    Number(day),
    Number(hour),
    Number(minute),
    Number(second),
    Number(fraction.padEnd(3, '0'))
  );
  const checked = new Date(localTime);

  if (
    checked.getUTCFullYear() !== Number(year) ||
    checked.getUTCMonth() !== Number(month) - 1 ||
    checked.getUTCDate() !== Number(day) ||
    checked.getUTCHours() !== Number(hour) ||
    checked.getUTCMinutes() !== Number(minute) ||
    checked.getUTCSeconds() !== Number(second)
  ) {
    fail(`${label} is not a valid calendar date-time.`);
  }

  let offsetMinutes = 0;
  if (zone !== 'Z') {
    const hours = Number(offsetHour);
    const minutes = Number(offsetMinute);
    if (hours > 23 || minutes > 59) fail(`${label} has an invalid UTC offset.`);
    offsetMinutes = (sign === '-' ? -1 : 1) * (hours * 60 + minutes);
  }

  return {
    date: value,
    timestamp: localTime - offsetMinutes * 60 * 1000,
  };
}

function resolveUrl(value, label, { externalOnly = false } = {}) {
  if (typeof value !== 'string' || !value.trim()) {
    fail(`${label} must be a non-empty string.`);
  }

  const url = value.trim();
  const scheme = /^([a-z][a-z\d+.-]*):/i.exec(url);
  if (scheme) {
    const protocol = scheme[1].toLowerCase();
    if (protocol !== 'http' && protocol !== 'https') {
      fail(`${label} must use http(s) or a path relative to the site root.`);
    }
    return url;
  }

  if (url.startsWith('//')) {
    fail(`${label} must not be protocol-relative. Use an absolute http(s) URL or a site-relative path.`);
  }
  if (externalOnly) {
    fail(`${label} must be an absolute http(s) URL.`);
  }

  // Site data uses repository-root-relative paths. The page lives one directory
  // deep, both on the custom domain and under the GitHub Pages project path.
  return `../${url.replace(/^\/+/, '')}`;
}

function optionalText(value, label) {
  if (value === undefined) return '';
  if (typeof value !== 'string') fail(`${label} must be a string.`);
  return value.trim();
}

function normalizeImages(rawImages, label) {
  if (rawImages === undefined) return [];
  if (!Array.isArray(rawImages)) fail(`${label} must be an array.`);

  return rawImages.map((rawImage, index) => {
    const imageLabel = `${label}[${index}]`;
    if (!rawImage || typeof rawImage !== 'object' || Array.isArray(rawImage)) {
      fail(`${imageLabel} must be an object.`);
    }

    const image = {
      src: resolveUrl(rawImage.src, `${imageLabel}.src`),
      alt: optionalText(rawImage.alt, `${imageLabel}.alt`),
    };

    if (rawImage.width !== undefined || rawImage.height !== undefined) {
      if (
        !Number.isInteger(rawImage.width) ||
        rawImage.width <= 0 ||
        !Number.isInteger(rawImage.height) ||
        rawImage.height <= 0
      ) {
        fail(`${imageLabel}.width and height must both be positive integers when either is set.`);
      }
      image.width = rawImage.width;
      image.height = rawImage.height;
    }

    return image;
  });
}

function normalizePost(rawPost, label) {
  if (rawPost === undefined) return null;
  if (!rawPost || typeof rawPost !== 'object' || Array.isArray(rawPost)) {
    fail(`${label} must be an object with title and href.`);
  }
  if (typeof rawPost.title !== 'string' || !rawPost.title.trim()) {
    fail(`${label}.title must be a non-empty string.`);
  }
  return {
    title: rawPost.title.trim(),
    href: resolveUrl(rawPost.href, `${label}.href`),
  };
}

function normalizeShare(rawShare, label) {
  if (rawShare === undefined) return null;
  if (!rawShare || typeof rawShare !== 'object' || Array.isArray(rawShare)) {
    fail(`${label} must be an object with url and title.`);
  }
  if (typeof rawShare.title !== 'string' || !rawShare.title.trim()) {
    fail(`${label}.title must be a non-empty string.`);
  }
  return {
    url: resolveUrl(rawShare.url, `${label}.url`, { externalOnly: true }),
    title: rawShare.title.trim(),
    description: optionalText(rawShare.description, `${label}.description`),
  };
}

function normalizeMoment(rawMoment, index) {
  const label = `moments[${index}]`;
  if (!rawMoment || typeof rawMoment !== 'object' || Array.isArray(rawMoment)) {
    fail(`${label} must be an object.`);
  }

  const { date, timestamp } = parseMomentDate(rawMoment.date, `${label}.date`);
  const content = optionalText(rawMoment.content, `${label}.content`).replace(/\r\n?/g, '\n');
  const images = normalizeImages(rawMoment.images, `${label}.images`);
  const post = normalizePost(rawMoment.post, `${label}.post`);
  const share = normalizeShare(rawMoment.share, `${label}.share`);
  const location = optionalText(rawMoment.location, `${label}.location`);
  const event = optionalText(rawMoment.event, `${label}.event`);

  if (!content && !images.length && !post && !share && !location && !event) {
    fail(`${label} needs content, images, a post, a share link, a location, or an event.`);
  }

  return { date, timestamp, order: index, content, images, post, share, location, event };
}

function formatDateForDisplay(timestamp) {
  const date = new Date(timestamp);
  const datePart = new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'Asia/Shanghai',
  }).format(date);
  const timePart = new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: 'Asia/Shanghai',
  }).format(date);
  return `${datePart} ${timePart}`;
}

const isExternalUrl = (url) => /^https?:\/\//i.test(url);

function renderGallery(images) {
  if (!images.length) return '';

  const groupAttributes =
    images.length > 1
      ? ' tabindex="0" role="group" aria-label="Images attached to this moment" data-i18n-aria-label="momentsImagesLabel"'
      : '';
  const imageTags = images
    .map((image) => {
      const dimensions =
        image.width !== undefined ? ` width="${image.width}" height="${image.height}"` : '';
      return `                    <img src="${escapeHtml(image.src)}" alt="${escapeHtml(image.alt)}"${dimensions} loading="lazy" decoding="async">`;
    })
    .join('\n');

  return `                <div class="moment-gallery"${groupAttributes}>
${imageTags}
                </div>
`;
}

function renderContext(moment) {
  const items = [];
  if (moment.location) {
    items.push(`                    <span class="moment-context-item">
                        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                            <use href="../assets/icons.svg#icon-map-pin"></use>
                        </svg>
                        <span>${escapeHtml(moment.location)}</span>
                    </span>`);
  }
  if (moment.event) {
    items.push(`                    <span class="moment-context-item">
                        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                            <use href="../assets/icons.svg#icon-trophy"></use>
                        </svg>
                        <span>${escapeHtml(moment.event)}</span>
                    </span>`);
  }
  if (!items.length) return '';

  return `                <div class="moment-context">
${items.join('\n')}
                </div>
`;
}

function renderPost(post) {
  if (!post) return '';
  const linkTarget = isExternalUrl(post.href) ? ' target="_blank" rel="noopener noreferrer"' : '';

  return `                <a class="moment-attachment" href="${escapeHtml(post.href)}"${linkTarget}>
                    <span class="moment-attachment-kicker" data-i18n="momentsRelatedPost">Related post</span>
                    <span class="moment-attachment-title">${escapeHtml(post.title)}</span>
                </a>
`;
}

function renderShare(share) {
  if (!share) return '';
  const description = share.description
    ? `\n                    <span class="moment-attachment-description">${escapeHtml(share.description)}</span>`
    : '';

  return `                <a class="moment-attachment moment-attachment--share" href="${escapeHtml(share.url)}" target="_blank" rel="noopener noreferrer">
                    <span class="moment-attachment-kicker" data-i18n="momentsShareLabel">Link</span>
                    <span class="moment-attachment-title">${escapeHtml(share.title)}</span>${description}
                </a>
`;
}

function renderMoment(moment, index) {
  const hidden = index >= MOMENTS_PER_PAGE ? ' hidden' : '';
  const parts = [
    moment.content ? `                <p class="moment-content">${escapeHtml(moment.content)}</p>\n` : '',
    renderGallery(moment.images),
    renderContext(moment),
    renderPost(moment.post),
    renderShare(moment.share),
  ].join('');

  return `            <article class="moment" data-moment${hidden}>
                <img class="moment-avatar" src="../assets/img/gravatar.png" alt="" width="40" height="40" loading="lazy" decoding="async">
                <div class="moment-body">
                    <div class="moment-meta">
                        <span class="moment-author">MCSheng</span>
                        <time class="moment-date" datetime="${escapeHtml(moment.date)}" data-moment-date>${escapeHtml(
                      formatDateForDisplay(moment.timestamp)
                    )}</time>
                    </div>
${parts}                </div>
            </article>`;
}

function renderPage(moments) {
  const total = moments.length;
  const countLabel = total === 1 ? 'moment' : 'moments';
  const feed = total
    ? moments.map(renderMoment).join('\n')
    : '            <p class="moments-empty" data-i18n="momentsEmpty">No moments yet.</p>';
  const loadMoreHidden = total > MOMENTS_PER_PAGE ? '' : '\n                hidden';

  return `${renderSiteHead({
    title: 'Moments | MCSheng',
    description: 'Short updates, thoughts, and moments from MCSheng.',
    pageStylesheet: 'moments.css',
    pageScript: 'moments.js',
  })}
<body id="top" data-page="moments">
    <a class="skip-link" href="#main" data-i18n="skipToContent">Skip to content</a>

${renderSiteHeader('../', 'moments')}

    <main id="main" class="moments-main">
        <header class="moments-hero">
            <div class="moments-hero-copy">
                <h1 class="moments-title" data-i18n="momentsTitle">Moments</h1>
                <p class="moments-subtitle" data-i18n="momentsSubtitle">Some thoughts, shares, and fun little things</p>
            </div>
            <span class="moments-count" data-moment-count="${total}">${total} ${countLabel}</span>
        </header>

        <div class="moments-feed" id="momentsFeed">
${feed}
        </div>

        <div class="moments-more">
            <button class="moments-load-more"
                    id="momentsLoadMore"
                    type="button"
                    data-page-size="${MOMENTS_PER_PAGE}"
                    data-i18n="momentsLoadMore"
                    aria-controls="momentsFeed"${loadMoreHidden}>Load more</button>
        </div>
    </main>

${renderSiteFooter('../')}
</body>
</html>
`;
}

async function main() {
  let data;
  try {
    data = JSON.parse(await fs.readFile(DATA_FILE, 'utf8'));
  } catch (error) {
    fail(`Could not read or parse moments/data.json: ${error.message}`);
  }
  if (!Array.isArray(data)) {
    fail('moments/data.json must contain a JSON array of moments.');
  }

  const moments = data
    .map(normalizeMoment)
    .sort((a, b) => b.timestamp - a.timestamp || a.order - b.order);

  await fs.writeFile(path.join(MOMENTS_DIR, 'index.html'), renderPage(moments), 'utf8');
  console.log(
    `Built ${moments.length} ${moments.length === 1 ? 'moment' : 'moments'} into moments/index.html (${MOMENTS_PER_PAGE} per page).`
  );
}

main().catch((error) => {
  console.error(`Moments build failed: ${error.message}`);
  process.exitCode = 1;
});
