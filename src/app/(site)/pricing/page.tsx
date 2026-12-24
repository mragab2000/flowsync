import type { Metadata } from "next";
import { PageTitle } from "@/components/site/head";
import { Accordion, Closing, CompareTable, PlanCards } from "@/components/site/sections";
import { FAQS } from "@/lib/content";

export const metadata: Metadata = { title: "Pricing", description: "Compare the Free, Pro and Business plans side by side, with monthly and yearly prices.", alternates: { canonical: "/pricing/" } };
export default function Pricing() {
  return (
    <>
      <PageTitle title="Pay for people, not for guests" body="Three plans and one price per person. Clients and contractors join as guests for free on Pro and Business." />
      <div className="wrap pb-20"><PlanCards headingLevel="h2" /></div>
      <section className="wrap pb-24"><h2 className="heading mb-8 text-[34px] sm:text-[46px]">Every detail, side by side</h2><CompareTable /></section>
      <section className="border-t bg-surface py-20 sm:py-28"><div className="wrap grid gap-10 lg:grid-cols-[1fr_1.6fr]"><h2 className="heading text-[34px] sm:text-[46px]">About plans</h2><Accordion items={FAQS[3].items} /></div></section>
      <Closing title="Start on Free today" />
    </>
  );
}
