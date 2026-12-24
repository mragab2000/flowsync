import { SiteFooter, SiteHeader } from "@/components/site/chrome";
import { ButtonLink } from "@/components/ui";

export default function NotFound() {
  return (<><SiteHeader /><main className="wrap grid min-h-[62vh] content-center py-24"><svg aria-hidden viewBox="0 0 520 60" className="mb-10 w-full max-w-lg"><path d="M8 30H330" stroke="var(--l2)" strokeWidth="13" strokeLinecap="round" /><path d="M366 30h120" stroke="var(--l2)" strokeWidth="13" strokeLinecap="round" strokeDasharray="1 24" opacity=".5" /><g fill="var(--bg)" stroke="var(--l2)" strokeWidth="8"><circle cx="90" cy="30" r="15" /><circle cx="330" cy="30" r="15" /></g></svg><h1 className="display text-[clamp(44px,7vw,88px)]">The line ends here</h1><p className="mt-5 text-lg text-muted">This page does not exist, or it has moved.</p><div className="mt-8 flex flex-wrap gap-3"><ButtonLink href="/" variant="primary" size="lg">Go to the homepage</ButtonLink><ButtonLink href="/app" size="lg">Open the app</ButtonLink></div></main><SiteFooter /></>);
}
