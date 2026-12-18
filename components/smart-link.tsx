import Link from "next/link";

/** A site page opens in place, anything else is a plain link. */
export function SmartLink({ href, ...props }: { href: string } & Omit<React.ComponentProps<"a">, "href">) {
  return href.startsWith("/") ? <Link href={href} {...props} /> : <a href={href || undefined} {...props} />;
}
