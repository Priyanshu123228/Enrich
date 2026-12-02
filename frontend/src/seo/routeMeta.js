import { SALON_CONFIG, slugifyServiceName } from '../config/salonConfig.js';

export const SITE_URL = 'https://www.enrichbeautysikar.in';
export const DEFAULT_OG_IMAGE =
  'https://res.cloudinary.com/dzahy6r3o/image/upload/f_auto,q_auto:good,w_1200,h_630,c_fill,g_face/v1792325848/enrich/direct_uploads/rwtxitnjispxjnyy2hqs.jpg';

export const STATIC_ROUTES_META = [
  {
    path: '/',
    canonicalPath: '/',
    title: 'Enrich Ladies Beauty Parlor & Cosmetic Clinic | Best Salon in Sikar (4.9★)',
    description:
      'Top-rated ladies salon in Sikar at Sharda Heights, Chandpol with 512+ 5-star Google reviews. HD bridal makeup, hydrafacial, keratin hair care & clinical skincare.',
    keywords:
      'beauty parlour in sikar, best salon in sikar, bridal makeup in sikar, hydrafacial in sikar, keratin treatment in sikar, enrich ladies beauty parlor',
    changefreq: 'daily',
    priority: '1.0'
  },
  {
    path: '/services',
    canonicalPath: '/services',
    title: 'Beauty & Salon Services Menu | Enrich Ladies Beauty Parlor Sikar',
    description:
      'Browse hair styling, keratin treatment, hydrafacial, skin brightening, waxing, manicure, and bridal makeup services in Sikar with typical durations and 1-tap WhatsApp booking.',
    keywords:
      'salon services in sikar, keratin treatment sikar, hair color sikar, facials in sikar, body waxing sikar, manicure pedicure sikar',
    changefreq: 'weekly',
    priority: '0.9'
  },
  {
    path: '/bridal',
    canonicalPath: '/bridal',
    title: 'Royal Bridal Makeup Studio Sikar | Enrich Ladies Beauty Parlor',
    description:
      'Luxury Rajasthani bridal makeup, HD airbrush bridal packages, poshak draping, and jewelry setting by Lead Cosmetologist Anu Saini at Enrich Sikar.',
    keywords:
      'bridal makeup in sikar, best bridal makeup artist in sikar, bridal hairstyle sikar, rajasthani poshak bridal look, wedding makeup sikar',
    changefreq: 'weekly',
    priority: '0.9'
  },
  {
    path: '/book',
    canonicalPath: '/book',
    title: 'Book Appointment on WhatsApp | Enrich Ladies Beauty Parlor Sikar',
    description:
      'Quick 1-tap WhatsApp appointment booking for hair, skin, bridal, nails, and spa treatments at Enrich Beauty Parlour, Sharda Heights, Chandpol, Sikar.',
    keywords:
      'book salon appointment sikar, whatsapp salon booking sikar, enrich beauty parlour appointment',
    changefreq: 'weekly',
    priority: '0.8'
  },
  {
    path: '/contact',
    canonicalPath: '/contact',
    title: 'Contact & Visit Us | Enrich Ladies Beauty Parlor Sikar',
    description:
      'Visit Enrich Ladies Beauty Parlor at First Floor, Sharda Heights, near Ramlila Maidan, Chandpol, Sikar. Call +91 96679 00313 or message directly on WhatsApp.',
    keywords:
      'enrich beauty parlour sikar address, sharda heights chandpol salon, salon phone number sikar',
    changefreq: 'monthly',
    priority: '0.8'
  },
  {
    path: '/cosmetics',
    canonicalPath: '/cosmetics',
    title: 'Cosmetics & Clinical Beauty Retail | Enrich Ladies Beauty Parlor Sikar',
    description:
      'Shop authentic salon-grade skincare serums, Moroccan argan hair elixirs, bridal lip pigments, and clinical formulations at Enrich Sikar.',
    keywords:
      'salon cosmetics sikar, clinical skincare products sikar, hair serum sikar, enrich cosmetics',
    changefreq: 'weekly',
    priority: '0.8'
  },
  {
    path: '/gallery',
    canonicalPath: '/gallery',
    title: 'Portfolio, Bridal Looks & Reels Gallery | Enrich Beauty Salon Sikar',
    description:
      'Explore real bride transformations, salon walkthrough reels, hair balayage, nail artistry, and before-and-after results at Enrich Sikar.',
    keywords:
      'bridal gallery sikar, salon transformations sikar, enrich beauty parlour photos',
    changefreq: 'weekly',
    priority: '0.8'
  },
  {
    path: '/about',
    canonicalPath: '/about',
    title: 'About Enrich Beauty Parlour & Cosmetic Clinic | Sikar',
    description:
      'Meet Founder & Lead Cosmetologist Anu Saini. 12+ years of beauty expertise, medical-grade hygiene, and 100% female staff at Enrich Sikar.',
    keywords:
      'anu saini beautician sikar, about enrich beauty parlour sikar, ladies salon chandpol sikar',
    changefreq: 'monthly',
    priority: '0.8'
  },
  {
    path: '/privacy-policy',
    canonicalPath: '/privacy-policy',
    title: 'Privacy Policy | Enrich Ladies Beauty Parlor Sikar',
    description:
      'Privacy policy and customer data handling practices at Enrich Ladies Beauty Parlor & Cosmetic Clinic, Sikar.',
    keywords: 'privacy policy enrich beauty parlour sikar',
    changefreq: 'yearly',
    priority: '0.3'
  },
  {
    path: '/terms-and-conditions',
    canonicalPath: '/terms-and-conditions',
    title: 'Terms & Conditions | Enrich Ladies Beauty Parlor Sikar',
    description:
      'Terms of service, appointment guidelines, and salon policies for Enrich Ladies Beauty Parlor & Cosmetic Clinic, Sikar.',
    keywords: 'terms and conditions enrich beauty parlour sikar',
    changefreq: 'yearly',
    priority: '0.3'
  },
  {
    path: '/404',
    canonicalPath: '/404',
    title: '404 - Page Not Found | Enrich Ladies Beauty Parlor Sikar',
    description:
      'The requested page could not be found. Browse our Services menu or Contact Enrich Ladies Beauty Parlor in Sikar.',
    keywords: 'page not found, enrich beauty parlour sikar',
    noIndex: true,
    excludeFromSitemap: true
  }
];

export function buildServiceRouteMeta(service) {
  const slug = service.slug || slugifyServiceName(service.name);
  const path = `/services/${slug}`;
  const durationText = service.duration ? `Typical duration: ${service.duration} mins. ` : '';
  return {
    path,
    canonicalPath: path,
    title: `${service.name} | Enrich Ladies Beauty Parlor Sikar`,
    description: `${service.description} ${durationText}Visit us at Sharda Heights, Chandpol, Sikar or book directly on WhatsApp.`.slice(
      0,
      260
    ),
    keywords: `${service.name.toLowerCase()}, ${service.category?.toLowerCase() || 'salon'} in sikar, enrich beauty parlour sikar`,
    image: service.images?.[0]?.url || service.image || DEFAULT_OG_IMAGE,
    changefreq: 'weekly',
    priority: '0.8',
    service
  };
}

export function getAllPrerenderRoutes(extraServices = []) {
  const seenPaths = new Set(STATIC_ROUTES_META.map((r) => r.path));
  const serviceRoutes = [];

  const mergedServices = [...(SALON_CONFIG.defaultServices || [])];
  const existingSlugs = new Set(
    mergedServices.map((s) => (s.slug || slugifyServiceName(s.name)).toLowerCase())
  );

  for (const srv of extraServices) {
    if (!srv || !srv.name || srv.isActive === false) continue;
    const slug = (srv.slug || slugifyServiceName(srv.name)).toLowerCase();
    if (slug && !existingSlugs.has(slug)) {
      existingSlugs.add(slug);
      mergedServices.push({ ...srv, slug });
    }
  }

  for (const srv of mergedServices) {
    const meta = buildServiceRouteMeta(srv);
    if (!seenPaths.has(meta.path)) {
      seenPaths.add(meta.path);
      serviceRoutes.push(meta);
    }
  }

  return [...STATIC_ROUTES_META, ...serviceRoutes];
}
