import { useEffect } from 'react';

const DEFAULT_TITLE = 'GIRAS — Platform Tryout Digital CPNS, UTBK, Kedinasan & Sekolah';
const DEFAULT_DESCRIPTION =
  'Platform Tryout & Simulasi CAT/CBT Digital Indonesia untuk CPNS, UTBK-SNBT, Sekolah Kedinasan, dan SD/SMP/SMA.';

function setMetaTag(selector: string, attribute: 'name' | 'property', key: string, content: string) {
  let tag = document.querySelector<HTMLMetaElement>(selector);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

/** Updates document title and OpenGraph/SEO description dynamically per route. */
export function usePageMeta({ title, description }: { title: string; description?: string }) {
  useEffect(() => {
    const fullTitle = title ? `${title} | GIRAS` : DEFAULT_TITLE;
    const desc = description || DEFAULT_DESCRIPTION;

    document.title = fullTitle;
    setMetaTag('meta[name="description"]', 'name', 'description', desc);
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', fullTitle);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', desc);
  }, [description, title]);
}
