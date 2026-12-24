import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/site/contact-form";
import { PageTitle } from "@/components/site/head";

export const metadata: Metadata = { title: "Contact", description: "Write down a question about FlowSync, or find a quick answer in the FAQ.", alternates: { canonical: "/contact/" } };
const QUICK = [["How do I get my data out?", "/faq"], ["What is on each plan?", "/pricing"], ["Can I see every feature?", "/features"], ["Who made this?", "/about"]];
export default function Contact() {
  return (
    <>
      <PageTitle title="Ask us anything" body="The form works like the real thing, up to the point of sending. Your message is saved in this browser." />
      <div className="wrap grid gap-12 pb-28 lg:grid-cols-[1.5fr_1fr]"><div className="panel p-6 sm:p-9"><ContactForm /></div>
        <div><h2 className="heading text-2xl">Quick answers</h2><ul className="mt-5 divide-y border-y">{QUICK.map(([t, h]) => <li key={t}><Link href={h} className="block py-4 text-[17px] font-medium hover:underline">{t}</Link></li>)}</ul></div></div>
    </>
  );
}
