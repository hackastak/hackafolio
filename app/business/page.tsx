import type { Metadata } from "next"
import { About } from "@/components/business/about"
import { Audiences } from "@/components/business/audiences"
import { BusinessFooter } from "@/components/business/business-footer"
import { BusinessHeader } from "@/components/business/business-header"
import { BusinessHero } from "@/components/business/business-hero"
import { BUSINESS_EMAIL, PAGE_NAME, SUBHEAD, TAGLINE } from "@/components/business/content"
import { Examples } from "@/components/business/examples"
import { Faq } from "@/components/business/faq"
import { HowItWorks } from "@/components/business/how-it-works"

const URL = "https://hackastak.com/business"
const DESCRIPTION = `${TAGLINE} AI coaching for business owners, parents, and busy professionals in Arlington, TN, the Memphis area, and online.`

export const metadata: Metadata = {
  title: `${PAGE_NAME} | Practical AI help in Arlington & Memphis`,
  description: DESCRIPTION,
  alternates: { canonical: "/business" },
  openGraph: {
    title: PAGE_NAME,
    description: DESCRIPTION,
    url: URL,
    siteName: "Hackastak",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_NAME,
    description: TAGLINE,
    creator: "@hackastak",
  },
}

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "@id": `${URL}#service`,
  name: PAGE_NAME,
  url: URL,
  description: SUBHEAD,
  slogan: TAGLINE,
  email: BUSINESS_EMAIL,
  image: `${URL}/opengraph-image`,
  logo: "https://hackastak.com/logos/hackastak-green.png",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Arlington",
    addressRegion: "TN",
    addressCountry: "US",
  },
  sameAs: ["https://x.com/hackastak", "https://github.com/hackastak"],
  areaServed: [
    { "@type": "City", name: "Arlington, Tennessee" },
    { "@type": "City", name: "Memphis, Tennessee" },
  ],
  founder: {
    "@type": "Person",
    name: "Hunter Wiginton",
    url: "https://hackastak.com",
  },
}

export default function BusinessPage() {
  return (
    <>
      <script
        type="application/ld+json"
        // Static object, but escape `<` anyway so the JSON can never close the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to main content
      </a>
      <BusinessHeader />
      <main id="main-content" tabIndex={-1} className="min-h-screen bg-background focus:outline-none">
        <BusinessHero />
        <Audiences />
        <Examples />
        <HowItWorks />
        <About />
        <Faq />
      </main>
      <BusinessFooter />
    </>
  )
}
