const host = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : process.env.URL || "http://localhost:3000");
export const SITE = {
  base: process.env.NEXT_PUBLIC_BASE_PATH || "",
  url: host.replace(/\/$/, ""),
  description: "FlowSync draws each project as a line with stops, so your team can see what is moving, what is stuck and what comes next.",
};
