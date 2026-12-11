import { cacheLife, cacheTag } from "next/cache";
import { getSiteData, siteUrl, SITE_TAG } from "@/lib/data";
import Navbar from "@/components/site/Navbar";
import Hero from "@/components/site/Hero";
import About from "@/components/site/About";
import Services from "@/components/site/Services";
import Why from "@/components/site/Why";
import Team from "@/components/site/Team";
import Portfolio from "@/components/site/Portfolio";
import Pricing from "@/components/site/Pricing";
import Gallery from "@/components/site/Gallery";
import Contact from "@/components/site/Contact";
import Footer from "@/components/site/Footer";
import FloatingWhatsApp from "@/components/site/FloatingWhatsApp";
import Effects from "@/components/site/Effects";
import Loader from "@/components/site/Loader";
import { Container, Eyebrow, Section, SectionHeading } from "@/components/site/ui";

export default async function Home() {
  "use cache";
  cacheTag(SITE_TAG);
  cacheLife("days");

  const data = await getSiteData();
  const c = data.content;
  const serviceNames = data.services.map((s) => s.title);
  const url = siteUrl();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: "VYRO MEDIA",
    slogan: "Strategy. Creativity. Growth.",
    description: c.seo_description,
    url,
    logo: `${url}/brand/vyro-logo.jpg`,
    image: `${url}/brand/vyro-logo.jpg`,
    areaServed: "IN",
    ...(c.location ? { address: { "@type": "PostalAddress", addressLocality: c.location } } : {}),
    ...(c.contact_email ? { email: c.contact_email } : {}),
    ...(c.contact_phone ? { telephone: c.contact_phone } : {}),
    sameAs: [c.instagram_url, c.facebook_url, c.linkedin_url, c.youtube_url, c.x_url].filter(Boolean),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Digital marketing services",
      itemListElement: data.services.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.title } })),
    },
  };

  return (
    <div className="grain relative">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-white">
        Skip to content
      </a>
      <Loader />
      <Effects />
      <Navbar />
      <main id="main">
        <Hero c={c} serviceNames={serviceNames} />
        <About c={c} />
        <Services services={data.services} c={c} />
        <Why points={data.why} />
        <Team team={data.team} />
        <Portfolio items={data.portfolio} c={c} />
        <Pricing packages={data.packages} c={c} />
        <Section id="gallery" aria-label="Media gallery" className="border-t border-line">
          <Container>
            <div className="grid gap-8 md:grid-cols-[1.4fr_1fr] md:items-end">
              <div>
                <Eyebrow index="07">Media gallery</Eyebrow>
                <SectionHeading before="Behind the" accent="scenes." className="mt-6" />
              </div>
              <p className="reveal text-lg leading-relaxed text-muted">
                Shoots, reels, campaigns and the moments in between.
              </p>
            </div>
            <Gallery items={data.gallery} />
          </Container>
        </Section>
        <Section id="contact" aria-label="Contact" className="border-t border-line overflow-hidden">
          <div className="glow-blob right-[-15%] top-[10%] h-[600px] w-[600px] opacity-50" aria-hidden="true" />
          <Container className="relative">
            <Contact c={c} services={serviceNames} />
          </Container>
        </Section>
      </main>
      <Footer c={c} services={serviceNames} />
      <FloatingWhatsApp number={c.whatsapp_number} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </div>
  );
}
