import {
  LayoutDashboard,
  Users,
  UserPlus,
  FolderKanban,
  CheckSquare,
  FileText,
  Receipt,
  BarChart3,
  Bot,
  UserCog,
  Settings as SettingsIcon,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { NavLink } from "react-router-dom";
import { useState } from "react";

const navigation = [
  { name: "Dashboard", href: "/app", icon: LayoutDashboard },
  { name: "Clients", href: "/clients", icon: Users },
  { name: "Leads", href: "/leads", icon: UserPlus },
  { name: "Projects", href: "/projects", icon: FolderKanban },
  { name: "Tasks", href: "/tasks", icon: CheckSquare },
  { name: "Contracts", href: "/contracts", icon: FileText },
  { name: "Invoices", href: "/invoices", icon: Receipt },
  { name: "Reports", href: "/reports", icon: BarChart3 },
  { name: "Automation", href: "/flows", icon: Bot },
  { name: "Team", href: "/team", icon: UserCog },
  { name: "Settings", href: "/settings", icon: SettingsIcon },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const widthCls = collapsed ? "w-16" : "w-64";
  return (
    <div className={cn("flex h-full flex-col bg-sidebar border-r border-sidebar-border transition-all duration-200", widthCls)}>
      {/* Logo + Collapse toggle */}
      <div className="flex h-16 items-center px-3 border-b border-sidebar-border justify-between">
        <div className="flex items-center space-x-3 overflow-hidden">
          <div className="h-8 w-8 rounded-lg bg-sidebar-primary flex items-center justify-center flex-shrink-0">
            <LayoutDashboard className="h-5 w-5 text-sidebar-primary-foreground" />
          </div>
          {!collapsed && (
            <h1 className="text-lg font-semibold text-sidebar-foreground truncate">Studio Flow</h1>
          )}
        </div>
        <Button variant="ghost" size="icon" aria-label="Toggle sidebar" onClick={() => setCollapsed((c) => !c)}>
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </Button>
      </div>

      {/* Navigation */}
      <nav className={cn("flex-1 space-y-1 py-6", collapsed ? "px-2" : "px-4") }>
        {navigation.map((item) => (
          <NavLink
            key={item.name}
            to={item.href}
            className={({ isActive }) =>
              cn(
                "group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )
            }
          >
            {({ isActive }) => (
              <>
                <item.icon
                  className={cn(
                    "mr-3 h-5 w-5 flex-shrink-0",
                    isActive ? "text-sidebar-accent-foreground" : "text-sidebar-foreground"
                  )}
                />
                {!collapsed && <span className="truncate">{item.name}</span>}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}