import Link from "next/link";

type AuthSwitchLinkProps = {
  prompt: string;
  linkText: string;
  href: string;
};

export function AuthSwitchLink({
  prompt,
  linkText,
  href,
}: AuthSwitchLinkProps) {
  return (
    <p className="text-center text-sm text-muted-foreground">
      {prompt}{" "}
      <Link
        href={href}
        className="rounded-sm font-semibold text-brand-orange underline-offset-4 transition-colors hover:text-brand-orange/80 hover:underline focus-visible:ring-2 focus-visible:ring-brand-orange/60 focus-visible:ring-offset-2 focus-visible:outline-none"
      >
        {linkText}
      </Link>
    </p>
  );
}
