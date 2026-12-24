import type { Metadata } from "next";
import { FaqList } from "@/components/site/faq-list";
import { PageTitle } from "@/components/site/head";
import { Closing } from "@/components/site/sections";
import { FAQS } from "@/lib/content";

export const metadata: Metadata = { title: "FAQ", description: "Answers about getting started, your data, working with a team and plans.", alternates: { canonical: "/faq/" } };
const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQS.flatMap((g) => g.items).map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })) };
export default function Faq() {
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} /><PageTitle title="Questions, answered plainly" body="Including the awkward ones, such as where your data is and what does not work yet." /><div className="wrap pb-12"><FaqList /></div><Closing /></>);
}
