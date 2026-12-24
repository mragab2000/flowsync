import type { Metadata } from "next";
import { BlogList } from "@/components/site/blog-list";
import { PageTitle } from "@/components/site/head";

export const metadata: Metadata = { title: "Blog", description: "Short, practical articles about planning, teamwork and designing tools for both.", alternates: { canonical: "/blog/" } };
export default function Blog() { return <><PageTitle title="Notes from the line" body="Short articles about planning, teamwork and the design decisions behind FlowSync." /><div className="wrap pb-28"><BlogList /></div></>; }
