"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CalendarDays,
  ClipboardList,
  Hammer,
  Heart,
  LogIn,
  LogOut,
  Package,
  Plus,
  UserRound,
  Users,
} from "lucide-react";
import { cn } from "cn";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { toast } from "@/components/ui/toast";
import { signOut, useSession } from "@/lib/auth-client";

const NAV_LINKS = {
  admin: [
    {
      title: "All Users",
      url: "/dashBoard/admin/users",
      icon: Users,
    },
    {
      title: "All Equipment",
      url: "/dashBoard/admin/equipment",
      icon: Package,
    },
    {
      title: "All Rentals",
      url: "/dashBoard/admin/rentals",
      icon: CalendarDays,
    },
    {
      title: "My Profile",
      url: "/dashBoard/admin/profile",
      icon: UserRound,
    },
  ],

  owner: [
    {
      title: "Add Equipment",
      url: "/dashBoard/owner/add-equipment",
      icon: Plus,
    },
    {
      title: "My Equipment",
      url: "/dashBoard/owner/equipment",
      icon: Package,
    },
    {
      title: "My Equipment Rental",
      url: "/dashBoard/owner/rentals",
      icon: ClipboardList,
    },
    {
      title: "My Profile",
      url: "/dashBoard/owner/profile",
      icon: UserRound,
    },
  ],

  customar: [
    {
      title: "My Rentals",
      url: "/dashBoard/customar/rentals",
      icon: CalendarDays,
    },
    {
      title: "Favorites",
      url: "/dashBoard/customar/favorites",
      icon: Heart,
    },
    {
      title: "Profile",
      url: "/dashBoard/customar/profile",
      icon: UserRound,
    },
  ],
} as const;

type Role = keyof typeof NAV_LINKS;

const ROLES = Object.keys(NAV_LINKS) as Role[];

const ROLE_LABELS: Record<Role, string> = {
  admin: "Admin",
  owner: "Owner",
  customar: "Customer",
};

type DashboardUser = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
};

function isRole(value: unknown): value is Role {
  return typeof value === "string" && ROLES.includes(value as Role);
}

function isActivePath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function getInitials(name?: string | null, email?: string | null) {
  const source = name?.trim() || email?.trim();
  if (!source) return "RF";

  const parts = source.split(/\s+/).filter(Boolean);
  const first = parts[0];
  const last = parts[parts.length - 1] ?? first;

  return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
}

function BrandLink() {
  return (
    <Link
      href="/"
      aria-label="RentForge home"
      className="flex w-fit items-center gap-2.5 rounded-lg px-1 py-1 text-brand-navy transition-colors hover:text-brand-navy/80 focus-visible:ring-2 focus-visible:ring-brand-orange/60 focus-visible:ring-offset-2 focus-visible:outline-none group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-orange text-white shadow-sm">
        <Hammer className="size-5" strokeWidth={2.25} aria-hidden="true" />
      </span>
      <span className="text-lg font-extrabold tracking-tight group-data-[collapsible=icon]:hidden">
        Rent<span className="text-brand-orange">Forge</span>
      </span>
    </Link>
  );
}

function UserCard({ user, role }: { user: DashboardUser; role: Role | null }) {
  const name = user.name?.trim() || "RentForge member";
  const email = user.email?.trim() || "No email available";
  const initials = getInitials(user.name, user.email);

  return (
    <div
      className="flex items-center gap-3 rounded-xl border border-sidebar-border/70 bg-sidebar-accent/60 p-3 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:border-transparent group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:p-0"
      title={`${name} — ${email}`}
    >
      <Avatar size="lg" className="shrink-0 ring-2 ring-sidebar-border/60">
        {user.image ? (
          <AvatarImage src={user.image} alt={`${name} profile photo`} />
        ) : null}
        <AvatarFallback className="bg-brand-navy text-xs font-bold text-white">
          {initials}
        </AvatarFallback>
      </Avatar>

      <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
        <p className="truncate text-sm font-semibold text-sidebar-foreground">
          {name}
        </p>
        <p className="mt-0.5 line-clamp-2 break-all text-[0.7rem] leading-snug text-sidebar-foreground/60">
          {email}
        </p>
        {role ? (
          <Badge
            variant="outline"
            className="mt-1.5 h-5 border-brand-orange/30 bg-brand-orange/10 px-1.5 text-[0.65rem] font-semibold tracking-wide text-brand-orange uppercase"
          >
            {ROLE_LABELS[role]}
          </Badge>
        ) : null}
      </div>
    </div>
  );
}

function UserCardSkeleton() {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-sidebar-border/70 bg-sidebar-accent/60 p-3 group-data-[collapsible=icon]:hidden">
      <Skeleton className="size-10 shrink-0 rounded-full" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-3 w-32" />
      </div>
    </div>
  );
}

function GuestCard() {
  return (
    <div className="rounded-xl border border-dashed border-sidebar-border bg-sidebar-accent/40 p-3 group-data-[collapsible=icon]:hidden">
      <p className="text-sm font-semibold text-sidebar-foreground">
        Not signed in
      </p>
      <p className="mt-1 text-xs leading-relaxed text-sidebar-foreground/60">
        Sign in to manage your rentals and equipment.
      </p>
    </div>
  );
}

export function DashboardSideBar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [isSigningOut, setIsSigningOut] = useState(false);
  // Guards against a second click landing before the state update renders.
//   const signingOutRef = useRef(false);

  const role = isRole(session?.user?.role) ? session.user.role : null;
  const navLinks = role ? NAV_LINKS[role] : [];

  const handleSignOut = async () => {
    // if (signingOutRef.current) return;

    // signingOutRef.current = true;
    setIsSigningOut(true);

    const { error } = await signOut();

    if (error) {
      toast.add({
        type: "error",
        title: "Sign out failed",
        description:
          error.message || "We couldn't sign you out. Please try again.",
        priority: "high",
      });
    //   signingOutRef.current = false;
      setIsSigningOut(false);
      return;
    }

    toast.add({
      type: "success",
      title: "Signed out",
      description: "You've been signed out successfully.",
      timeout: 3000,
    });
     
    router.refresh();
    router.push("/login");
    
  };

  return (
    <Sidebar collapsible="icon" className="border-sidebar-border/70">
      <SidebarHeader className="gap-3 border-b border-sidebar-border/70 px-3 py-4 group-data-[collapsible=icon]:px-1">
        <BrandLink />

        {isPending ? (
          <UserCardSkeleton />
        ) : session?.user ? (
          <UserCard user={session.user} role={role} />
        ) : (
          <GuestCard />
        )}
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navLinks.map((item) => {
                const Icon = item.icon;
                const active = isActivePath(pathname, item.url);

                return (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton
                      isActive={active}
                      tooltip={item.title}
                      render={
                        <Link
                          href={item.url}
                          aria-current={active ? "page" : undefined}
                        />
                      }
                      className={cn(
                        "h-9 gap-3 rounded-lg px-2.5",
                        "data-active:bg-brand-orange/10 data-active:font-semibold data-active:text-brand-orange",
                        "data-active:hover:bg-brand-orange/15 data-active:hover:text-brand-orange"
                      )}
                    >
                      <Icon className="size-4" aria-hidden="true" />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border/70 p-2">
        {!isPending && (
          <SidebarMenu>
            {session?.user ? (
              <SidebarMenuItem>
                <SidebarMenuButton
                  tooltip="Sign out"
                  onClick={handleSignOut}
                  aria-disabled={isSigningOut}
                  aria-label={isSigningOut ? "Signing out" : "Sign out"}
                  className="h-9 gap-3 px-2.5 text-destructive hover:bg-destructive/10 hover:text-destructive aria-disabled:pointer-events-none aria-disabled:opacity-60"
                >
                  <LogOut className="size-4" aria-hidden="true" />
                  <span>{isSigningOut ? "Signing out…" : "Sign out"}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ) : (
              <SidebarMenuItem>
                <SidebarMenuButton
                  tooltip="Sign in"
                  render={<Link href="/login" aria-label="Sign in" />}
                  className="h-9 gap-3 px-2.5"
                >
                  <LogIn className="size-4" aria-hidden="true" />
                  <span>Sign in</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )}
          </SidebarMenu>
        )}
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
