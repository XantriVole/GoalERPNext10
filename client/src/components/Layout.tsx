import { useState } from "react";
import { useLocation, Link } from "wouter";
import { Building2, LayoutDashboard, Package, ShoppingCart, Truck, FileText, Warehouse, Users, Shield, ChevronDown, ClipboardList, UserCheck, Calendar } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
} from "@/components/ui/sidebar";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import Header from "./Header";

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { t } = useLanguage();
  const [isHROpen, setIsHROpen] = useState(false);

  const menuItems = [
    {
      title: t("nav.dashboard"),
      url: "/",
      icon: LayoutDashboard,
    },
    {
      title: t("nav.projects"),
      url: "/projects",
      icon: Building2,
    },
    {
      title: t("nav.inventory"),
      url: "/inventory",
      icon: Warehouse,
    },
    {
      title: t("nav.purchasing"),
      url: "/purchasing",
      icon: ShoppingCart,
    },
    {
      title: t("nav.concrete"),
      url: "/concrete",
      icon: Package,
    },
    {
      title: t("nav.fleet"),
      url: "/fleet",
      icon: Truck,
    },
    {
      title: t("nav.reports"),
      url: "/reports",
      icon: FileText,
    },
    {
      title: "User Management",
      url: "/users",
      icon: Shield,
    },
  ];

  const hrSubMenuItems = [
    {
      title: "Tableau de Bord RH",
      url: "/hr",
      icon: Users,
    },
    {
      title: "Pointage Dashboard",
      url: "/hr/pointage",
      icon: LayoutDashboard,
    },
    {
      title: "Saisie Pointage",
      url: "/hr/pointage/entry",
      icon: ClipboardList,
    },
    {
      title: "Liste des Travailleurs",
      url: "/hr/pointage/workers",
      icon: UserCheck,
    },
    {
      title: "Rapport Mensuel",
      url: "/hr/pointage/monthly-report",
      icon: Calendar,
    },
  ];

  const sidebarStyle = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  } as React.CSSProperties;

  return (
    <SidebarProvider style={sidebarStyle}>
      <div className="flex h-screen w-full">
        <Sidebar>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel className="text-lg font-semibold px-4 py-4">
                <Building2 className="h-5 w-5 inline-block me-2" />
                {t("dashboard.title")}
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {menuItems.map((item) => (
                    <SidebarMenuItem key={item.url}>
                      <SidebarMenuButton
                        asChild
                        isActive={location === item.url}
                        data-testid={`nav-${item.url.slice(1) || 'dashboard'}`}
                      >
                        <Link href={item.url} className="flex items-center gap-3">
                          <item.icon className="h-4 w-4" />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                  
                  {/* RH Dropdown Menu */}
                  <Collapsible open={isHROpen} onOpenChange={setIsHROpen} className="group/collapsible">
                    <SidebarMenuItem>
                      <CollapsibleTrigger asChild>
                        <SidebarMenuButton 
                          tooltip="RH"
                          isActive={location.startsWith('/hr')}
                        >
                          <Users className="h-4 w-4" />
                          <span>{t("nav.hr")}</span>
                          <ChevronDown className="ml-auto h-4 w-4 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-180" />
                        </SidebarMenuButton>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <SidebarMenuSub>
                          {hrSubMenuItems.map((subItem) => (
                            <SidebarMenuSubItem key={subItem.url}>
                              <SidebarMenuSubButton
                                asChild
                                isActive={location === subItem.url}
                              >
                                <Link href={subItem.url} className="flex items-center gap-3">
                                  <subItem.icon className="h-4 w-4" />
                                  <span>{subItem.title}</span>
                                </Link>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          ))}
                        </SidebarMenuSub>
                      </CollapsibleContent>
                    </SidebarMenuItem>
                  </Collapsible>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>

        <div className="flex flex-col flex-1 overflow-hidden">
          <Header />
          <main className="flex-1 overflow-auto bg-background p-6">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
