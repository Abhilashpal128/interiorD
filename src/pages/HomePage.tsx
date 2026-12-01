import { useSeo } from '../hooks/useSeo';
import { faqs } from '../data/faqs';
import { services } from '../data/services';
import { company, contact, seo } from '../config/site';
import { photos } from '../data/media';
import { Hero } from '../sections/Hero';
import { Services } from '../sections/Services';
import { Designs } from '../sections/Designs';
import { Portfolio } from '../sections/Portfolio';
import { Walkthroughs } from '../sections/Walkthroughs';
import { Process } from '../sections/Process';
import { FAQ } from '../sections/FAQ';
import { About } from '../sections/About';
import { Contact } from '../sections/Contact';

const baseUrl = company.siteUrl.replace(/\/$/, '');

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${baseUrl}/#website`,
  name: company.name,
  alternateName: company.alternateNames,
  url: `${baseUrl}/`,
};

// FAQ schema mirrors the visible FAQ section exactly.
const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
};

// Only emitted when seo.enableLocalBusinessSchema is true (i.e. after real business details are entered).
const businessSchema = {
  '@context': 'https://schema.org',
  '@type': 'HomeAndConstructionBusiness',
  '@id': `${baseUrl}/#business`,
  name: company.name,
  alternateName: company.alternateNames,
  url: `${baseUrl}/`,
  telephone: contact.phoneTel,
  email: contact.email,
  description: company.description,
  logo: new URL(company.logoImage, `${baseUrl}/`).href,
  image: [
    new URL(photos.livingDining.src, `${baseUrl}/`).href,
    new URL(photos.mediaWallLivingRoom.src, `${baseUrl}/`).href,
    new URL(company.logoImage, `${baseUrl}/`).href,
  ],
  founder: [
    { '@type': 'Person', name: 'Shailesh Gaurishankar Pal' },
    { '@type': 'Person', name: 'Dinesh Dalsingar Rajbhar' },
  ],
  address: { '@type': 'PostalAddress', ...contact.postalAddress },
  areaServed: [
    { '@type': 'Place', name: 'Malad East, Mumbai' },
    { '@type': 'City', name: 'Mumbai' },
    { '@type': 'State', name: 'Maharashtra' },
  ],
  hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contact.mapQuery)}`,
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Construction, Renovation & Interior Work Services',
    itemListElement: services.map((s) => ({
      '@type': 'Offer',
      itemOffered: {
        '@type': 'Service',
        name: s.title,
        description: s.short,
        url: `${baseUrl}/services/${s.id}`,
      },
    })),
  },
  contactPoint: contact.phones.map((phone) => ({
    '@type': 'ContactPoint',
    telephone: phone.tel,
    contactType: 'customer enquiries',
    areaServed: 'IN',
  })),
};

export default function HomePage() {
  useSeo({
    path: '/',
    image: photos.livingDining.src,
    jsonLd: seo.enableLocalBusinessSchema ? [websiteSchema, businessSchema, faqSchema] : [websiteSchema, faqSchema],
  });
  return (
    <>
      <Hero />
      <About />
      <Portfolio />
      <Walkthroughs />
      <Services />
      <Process />
      <Designs />
      <FAQ />
      <Contact />
    </>
  );
}
