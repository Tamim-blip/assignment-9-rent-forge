"use client"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { useSession } from "@/lib/auth-client";


import {
  Users,
  Package,
  CalendarDays,
  UserRound,
  Plus,
  ClipboardList,
  Heart,
} from "lucide-react";
import Link from "next/link";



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

export function DashboardSideBar() {

    const {data : session} = useSession()
    const role = session?.user?.role
    const navLinks = role && role in NAV_LINKS
      ? NAV_LINKS[role as keyof typeof NAV_LINKS]
      : []
  return (
    <Sidebar>
      <SidebarHeader />
      <SidebarContent>
        <SidebarGroup />
        <SidebarMenu>
  {navLinks.map((project, index) => (
    <SidebarMenuItem key={index}>
      <SidebarMenuButton render={<Link href={project.url} />}>
        <project.icon />
        <span>{project.title}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  ))}
</SidebarMenu>
        <SidebarGroup />
      </SidebarContent>
      <SidebarFooter />
    </Sidebar>
  )
}