import { useEffect } from 'react';
import { SITE, absoluteUrl, defaultDescription } from '../../lib/site';
import { seoFor, seoMetas } from '../../core/seo';

/**
 * Pone en la página el SEO de su ruta al navegar dentro de la app. Los textos de cada
 * aplicación están en core/seo.js; aquí solo se pasan los que dependen de datos.
 */
export default function SeoHead({ path = '/', title, description, keywords, image, imageAlt, type, noindex, jsonLd, site, themeColor, sized, extra, icon, touchIcon }) {
  useEffect(() => {
    const seo = seoFor(path, { title, description, keywords, image, imageAlt, type, noindex, site, themeColor, sized, extra, icon, touchIcon });
    document.title = seo.title;

    for (const [attr, name, content] of seoMetas(seo)) {
      let el = document.head.querySelector(`meta[${attr}="${name}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, name);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    }

    let link = document.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.setAttribute('rel', 'canonical');
      document.head.appendChild(link);
    }
    link.setAttribute('href', seo.url);
    document.querySelector('link[rel="icon"]')?.setAttribute('href', seo.icon);
    document.querySelector('link[rel="apple-touch-icon"]')?.setAttribute('href', seo.touchIcon);

    const scriptId = 'matu-jsonld';
    let script = document.getElementById(scriptId);
    if (jsonLd) {
      if (!script) {
        script = document.createElement('script');
        script.id = scriptId;
        script.type = 'application/ld+json';
        document.head.appendChild(script);
      }
      script.textContent = JSON.stringify(jsonLd);
    } else if (script) {
      script.remove();
    }
  }, [path, title, description, keywords, image, imageAlt, type, noindex, jsonLd, site, themeColor, sized, extra, icon, touchIcon]);

  return null;
}

export function buildOrganizationLd() {
  return {
    '@type': 'Organization',
    '@id': absoluteUrl('/#organization'),
    name: SITE.companyName,
    alternateName: [SITE.companyShort, 'Matubyte', 'MatByte', SITE.productLegal],
    url: SITE.url,
    logo: absoluteUrl('/favicon.png'),
    email: SITE.email,
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'CO',
    },
    sameAs: SITE.sameAs,
    founder: {
      '@type': 'Organization',
      name: SITE.companyName,
    },
  };
}

export function buildSoftwareLd() {
  return {
    '@type': 'SoftwareApplication',
    '@id': absoluteUrl('/#software'),
    name: SITE.productName,
    alternateName: [SITE.productLegal, 'Matu', 'MatuAI', 'Matu AI Chat'],
    applicationCategory: 'BusinessApplication',
    applicationSubCategory: 'Artificial Intelligence Chat',
    operatingSystem: 'Web',
    url: absoluteUrl('/'),
    description: defaultDescription(),
    offers: [
      {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
        name: 'Free',
      },
      {
        '@type': 'Offer',
        price: '29',
        priceCurrency: 'USD',
        name: 'Pro',
      },
      {
        '@type': 'Offer',
        price: '99',
        priceCurrency: 'USD',
        name: 'Team',
      },
    ],
    provider: { '@id': absoluteUrl('/#organization') },
    publisher: { '@id': absoluteUrl('/#organization') },
    inLanguage: 'es',
    featureList: [
      'Chat con modelos propios: Matu, VO0, VO5, Matu Forge, Matu Dev 3.5, Matu Space Ultra, Matu Commerce, Matu Marketing, MatuSports Pro y EduCreator',
      'MatuBot 3.5 para WhatsApp, Instagram y Messenger',
      'Proyectos con contexto, tablas CSV/Excel y preview HTML',
      'Plan gratis, Pro y Team',
    ],
  };
}

export function buildWebSiteLd() {
  return {
    '@type': 'WebSite',
    '@id': absoluteUrl('/#website'),
    url: absoluteUrl('/'),
    name: SITE.productLegal,
    description: defaultDescription(),
    publisher: { '@id': absoluteUrl('/#organization') },
    inLanguage: 'es-CO',
  };
}

export function buildFaqLd(faq, idPath = '/#faq') {
  return {
    '@type': 'FAQPage',
    '@id': absoluteUrl(idPath),
    mainEntity: faq.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };
}

export function buildBreadcrumbLd(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: absoluteUrl(it.path),
    })),
  };
}

export function graphLd(...nodes) {
  return {
    '@context': 'https://schema.org',
    '@graph': nodes.filter(Boolean),
  };
}
