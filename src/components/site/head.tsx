export function PageTitle({ title, body }: { title: string; body: string }) {
  return <div className="wrap pt-16 pb-12 sm:pt-24 sm:pb-16"><h1 className="display max-w-[15ch] text-[clamp(44px,7vw,92px)]">{title}</h1><p className="mt-6 max-w-[38rem] text-lg leading-relaxed text-muted sm:text-xl">{body}</p></div>;
}
