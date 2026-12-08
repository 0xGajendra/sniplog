import { LayoutDashboard, AlertCircle, Settings, MessageSquare, LogOut, User } from "lucide-react";
import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";
import { ProjectSwitcher } from "./ProjectSwitcher";
import { useAuth } from "@/contexts/AuthContext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const items = [
  { title: "Overview", url: "/dashboard", icon: LayoutDashboard },
  { title: "Reports", url: "/reports", icon: AlertCircle },
  { title: "Integrations", url: "/integrations", icon: MessageSquare },
  { title: "Settings", url: "/settings", icon: Settings },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const { user, logout } = useAuth();

  const getInitials = (name) => {
    if (!name) return "U";
    return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
  };

  return (
    <Sidebar collapsible="icon" className="border-r border-border bg-background transition-colors duration-200">
      <SidebarHeader className="border-b border-border p-6 bg-background">
        {!collapsed && <ProjectSwitcher />}
      </SidebarHeader>
      <SidebarContent className="bg-background">
        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground px-6 py-4">
            {!collapsed && "Systems Console"}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="px-3 gap-1">
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end
                      className={({ isActive }) =>
                        cn(
                          "flex items-center gap-3 px-4 py-2.5 text-sm font-bold rounded-xl transition-all duration-300",
                          isActive
                            ? "bg-primary/10 text-primary shadow-sm shadow-primary/5"
                            : "text-muted-foreground hover:bg-accent hover:text-foreground"
                        )
                      }
                    >
                      <item.icon className={cn("h-4 w-4", collapsed ? "mx-auto" : "")} />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      
      {/* User Footer */}
      <SidebarFooter className="border-t border-border p-4 bg-background">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-3 w-full p-2 rounded-2xl hover:bg-accent transition-all group border border-transparent hover:border-border">
              <Avatar className="h-9 w-9 border border-border shadow-sm">
                <AvatarImage src={user?.avatar} alt={user?.name} className="object-cover" />
                <AvatarFallback className="bg-primary/10 text-primary font-bold text-xs uppercase">
                  {getInitials(user?.name)}
                </AvatarFallback>
              </Avatar>
              {!collapsed && (
                <div className="flex-1 text-left overflow-hidden">
                  <p className="text-sm font-bold text-foreground truncate tracking-tight">{user?.name || "Guest"}</p>
                  <p className="text-[10px] font-medium text-muted-foreground truncate uppercase tracking-wider">{user?.email}</p>
                </div>
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64 border border-border rounded-2xl shadow-xl shadow-foreground/5 p-2 bg-card">
            <DropdownMenuLabel className="font-bold text-[10px] uppercase tracking-widest text-muted-foreground px-3 py-2">Security Context</DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-border my-1" />
            <DropdownMenuItem className="gap-3 font-bold text-sm text-foreground rounded-xl px-3 py-2.5 hover:bg-accent focus:bg-accent transition-colors">
              <User className="h-4 w-4" />
              <span className="truncate">{user?.email}</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-border my-1" />
            <DropdownMenuItem onClick={logout} className="gap-3 text-red-500 font-bold text-sm rounded-xl px-3 py-2.5 hover:bg-red-500/10 focus:bg-red-500/10 transition-colors cursor-pointer">
              <LogOut className="h-4 w-4" />
              <span>Terminate Session</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

