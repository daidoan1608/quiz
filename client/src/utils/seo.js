const SITE_ORIGIN = (
  import.meta.env.VITE_SITE_URL || 'https://doanminhdai.cv'
).replace(/\/+$/, '');
const DEFAULT_TITLE =
  'Quiz VNUA - Nền Tảng Ôn Thi Trắc Nghiệm Trực Tuyến Học Viện Nông Nghiệp';
const DEFAULT_DESCRIPTION =
  'Hệ thống ôn thi trắc nghiệm trực tuyến miễn phí dành cho sinh viên Học viện Nông nghiệp Việt Nam (VNUA). Luyện đề theo môn học, ôn theo chương, flashcard, tài liệu và trợ lý AI giải thích đáp án chi tiết.';
const DEFAULT_ROBOTS =
  'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1';

const upsertMeta = (selector, attrName, attrValue, content) => {
  if (typeof document === 'undefined' || !content) return;
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

const upsertCanonical = (href) => {
  if (typeof document === 'undefined' || !href) return;
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
};

export const setDynamicJsonLd = (data) => {
  if (typeof document === 'undefined') return;
  const existing = document.head.querySelector(
    'script[type="application/ld+json"][data-seo-dynamic="true"]'
  );
  if (!data) {
    existing?.remove();
    return;
  }
  const script = existing || document.createElement('script');
  script.type = 'application/ld+json';
  script.setAttribute('data-seo-dynamic', 'true');
  script.textContent = JSON.stringify(data);
  if (!existing) {
    document.head.appendChild(script);
  }
};

export const applySeoMeta = ({
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  canonicalPath = '/',
  robots = DEFAULT_ROBOTS,
  jsonLd = null,
} = {}) => {
  if (typeof document === 'undefined') return;

  const normalizedPath = canonicalPath.startsWith('/')
    ? canonicalPath
    : `/${canonicalPath}`;
  const canonicalUrl = `${SITE_ORIGIN}${normalizedPath}`;

  document.title = title;
  upsertMeta('meta[name="title"]', 'name', 'title', title);
  upsertMeta('meta[name="description"]', 'name', 'description', description);
  upsertMeta('meta[name="robots"]', 'name', 'robots', robots);
  upsertCanonical(canonicalUrl);

  upsertMeta('meta[property="og:title"]', 'property', 'og:title', title);
  upsertMeta(
    'meta[property="og:description"]',
    'property',
    'og:description',
    description
  );
  upsertMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);

  upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title);
  upsertMeta(
    'meta[name="twitter:description"]',
    'name',
    'twitter:description',
    description
  );
  upsertMeta('meta[name="twitter:url"]', 'name', 'twitter:url', canonicalUrl);

  setDynamicJsonLd(jsonLd);
};

export { DEFAULT_DESCRIPTION, DEFAULT_ROBOTS, DEFAULT_TITLE, SITE_ORIGIN };
