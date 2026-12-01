"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Hammer, Menu, X } from "lucide-react";
import { cn } from "cn";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import { useSession } from "@/lib/auth-client";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "All Equipment", href: "/equipment" },
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
] as const;

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange/60 focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy";

function isActivePath(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

const DASHBOARD_ROLES = ["admin", "owner", "customar"] as const;
type DashboardRole = (typeof DASHBOARD_ROLES)[number];

function isDashboardRole(role: unknown): role is DashboardRole {
  return (
    typeof role === "string" &&
    (DASHBOARD_ROLES as readonly string[]).includes(role)
  );
}

function Brand({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="RentForge home"
      className={cn("flex w-fit items-center gap-2.5 rounded-lg", focusRing)}
    >
      <span className="flex size-9 items-center justify-center rounded-lg bg-brand-orange text-white shadow-sm">
        <Hammer className="size-5" strokeWidth={2.25} aria-hidden="true" />
      </span>
      <span className="text-xl font-extrabold tracking-tight text-white">
        Rent<span className="text-brand-orange">Forge</span>
      </span>
    </Link>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMobile = () => setMobileOpen(false);

  const { data: session, isPending } = useSession();
  const role = session?.user?.role;
  const dashboardHref = isDashboardRole(role) ? `/dashBoard/${role}` : null;

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-brand-navy/90 text-white backdrop-blur supports-backdrop-filter:bg-brand-navy/80">
      <div className="mx-auto grid h-16 w-full max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Brand />

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {NAV_LINKS.map(({ label, href }) => {
            const active = isActivePath(pathname, href);

            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  focusRing,
                  active
                    ? "bg-white/5 text-brand-orange"
                    : "text-white/70 hover:bg-white/5 hover:text-white"
                )}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="col-start-3 flex items-center justify-end gap-2">
          <div className="hidden items-center gap-2 lg:flex">
            {!isPending &&
              (session?.user ? (
                dashboardHref && (
                  <Link
                    href={dashboardHref}
                    className={cn(
                      buttonVariants(),
                      "h-10 gap-1.5 bg-brand-orange px-4 text-white hover:bg-brand-orange/90",
                      focusRing
                    )}
                  >
                    Dashboard
                  </Link>
                )
              ) : (
                <>
                  <Link
                    href="/login"
                    className={cn(
                      buttonVariants({ variant: "ghost" }),
                      "h-10 px-4 text-white/80 hover:bg-white/10 hover:text-white",
                      focusRing
                    )}
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    className={cn(
                      buttonVariants(),
                      "h-10 gap-1.5 bg-brand-orange px-4 text-white hover:bg-brand-orange/90",
                      focusRing
                    )}
                  >
                    Register
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </>
              ))}
          </div>

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Open navigation menu"
                  className={cn(
                    "size-10 text-white hover:bg-white/10 hover:text-white lg:hidden",
                    focusRing
                  )}
                />
              }
            >
              <Menu className="size-5" aria-hidden="true" />
            </SheetTrigger>

            <SheetContent
              side="right"
              showCloseButton={false}
              className="bg-brand-navy text-white"
            >
              <SheetHeader className="flex-row items-center justify-between gap-4 p-5">
                <SheetTitle className="sr-only">Navigation menu</SheetTitle>
                <Brand onClick={closeMobile} />
                <SheetClose
                  render={
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Close navigation menu"
                      className={cn(
                        "text-white/70 hover:bg-white/10 hover:text-white",
                        focusRing
                      )}
                    />
                  }
                >
                  <X className="size-4" aria-hidden="true" />
                </SheetClose>
              </SheetHeader>

              <nav
                aria-label="Mobile navigation"
                className="flex flex-col gap-1 px-3 pb-4"
              >
                {NAV_LINKS.map(({ label, href }) => {
                  const active = isActivePath(pathname, href);

                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={closeMobile}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "rounded-lg px-3 py-3 text-base font-medium transition-colors",
                        focusRing,
                        active
                          ? "bg-white/10 text-brand-orange"
                          : "text-white/80 hover:bg-white/10 hover:text-white"
                      )}
                    >
                      {label}
                    </Link>
                  );
                })}
              </nav>

            {!isPending && session?.user && dashboardHref && (
              <SheetFooter className="gap-2 border-t border-white/10 p-5">
                <Link
                  href={dashboardHref}
                  onClick={closeMobile}
                  className={cn(
                    buttonVariants(),
                    "h-10 w-full gap-1.5 bg-brand-orange text-white hover:bg-brand-orange/90",
                    focusRing
                  )}
                >
                  Dashboard
                </Link>
              </SheetFooter>
            )}

            {!isPending && !session?.user && (
              <SheetFooter className="gap-2 border-t border-white/10 p-5">
                <Link
                  href="/login"
                  onClick={closeMobile}
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    "h-10 w-full border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white",
                    focusRing
                  )}
                >
                  Login
                </Link>

                <Link
                  href="/register"
                  onClick={closeMobile}
                  className={cn(
                    buttonVariants(),
                    "h-10 w-full gap-1.5 bg-brand-orange text-white hover:bg-brand-orange/90",
                    focusRing
                  )}
                >
                  Register
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </SheetFooter>
            )}
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
