import { LayoutDashboard, AlertCircle, Settings, MessageSquare, LogOut, User } from "lucide-react";
import { NavLink } from "react-router-dom";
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
    <Sidebar collapsible="icon" className="border-r-2 border-foreground">
      <SidebarHeader className="border-b-2 border-foreground p-4 bg-background">
        {!collapsed && <ProjectSwitcher />}
      </SidebarHeader>
      <SidebarContent className="bg-background">
        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground px-4 py-2">
            {!collapsed && "Systems Console"}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="px-2">
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end
                      className={({ isActive }) =>
                        cn(
                          "flex items-center gap-3 px-3 py-2 text-sm font-bold uppercase tracking-tight transition-all",
                          isActive
                            ? "bg-foreground text-background"
                            : "hover:bg-muted"
                        )
                      }
                    >
                      <item.icon className="h-4 w-4" />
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
      <SidebarFooter className="border-t-2 border-foreground p-3 bg-card">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-3 w-full p-2 border-2 border-transparent hover:border-foreground transition-all group">
              <Avatar className="h-8 w-8 rounded-none border-2 border-foreground shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                <AvatarImage src={user?.avatar} alt={user?.name} />
                <AvatarFallback className="bg-foreground text-background rounded-none font-bold text-xs uppercase">
                  {getInitials(user?.name)}
                </AvatarFallback>
              </Avatar>
              {!collapsed && (
                <div className="flex-1 text-left overflow-hidden">
                  <p className="text-xs font-black text-foreground truncate uppercase tracking-tighter">{user?.name || "Access Denied"}</p>
                  <p className="text-[10px] font-medium text-muted-foreground truncate uppercase">{user?.email}</p>
                </div>
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 border-2 border-foreground rounded-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <DropdownMenuLabel className="font-black uppercase tracking-widest text-[10px]">Security Context</DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-foreground h-[2px]" />
            <DropdownMenuItem className="gap-2 font-bold text-xs uppercase rounded-none">
              <User className="h-4 w-4" />
              <span>{user?.email}</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-foreground h-[2px]" />
            <DropdownMenuItem onClick={logout} className="gap-2 text-destructive font-black text-xs uppercase rounded-none hover:bg-destructive hover:text-destructive-foreground">
              <LogOut className="h-4 w-4" />
              <span>Terminate Session</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

