import { Bell, Search, Settings, User, Sun, Moon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLocation, Link, matchPath, useNavigate } from "react-router-dom";
import { useTheme } from "next-themes";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useNotifications } from "@/hooks/use-notifications";

export function Header() {
  const location = useLocation();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const { unreadCount } = useNotifications();

  const title = (() => {
    const { pathname } = location;
    if (matchPath({ path: "/", end: true }, pathname)) return "Dashboard";
    if (matchPath({ path: "/clients", end: true }, pathname)) return "Clients";
    if (matchPath({ path: "/clients/:id", end: true }, pathname)) return "Client Details";
    if (matchPath({ path: "/projects", end: true }, pathname)) return "Projects";
    if (matchPath({ path: "/projects/:id", end: true }, pathname)) return "Project Details";
    if (matchPath({ path: "/invoices", end: true }, pathname)) return "Invoices";
    if (matchPath({ path: "/invoices/create", end: true }, pathname)) return "Create Invoice";
    if (matchPath({ path: "/invoices/builder", end: true }, pathname)) return "Invoice Builder";
    if (matchPath({ path: "/assets", end: true }, pathname)) return "Assets";
    if (matchPath({ path: "/settings", end: true }, pathname)) return "Settings";
    return "Studio Flow";
  })();

  return (
    <header className="flex h-16 items-center justify-between border-b border-border bg-background px-6">
      {/* Page Title */}
      <div className="flex items-center space-x-4">
        <h1 className="text-heading">{title}</h1>
      </div>

      {/* Search */}
      <div className="flex-1 max-w-md mx-8">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search projects, clients, invoices..."
            className="pl-10 bg-input border-border"
          />
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center space-x-4">
        {/* Theme Toggle */}
        <Button
          variant="ghost"
          size="sm"
          aria-label="Toggle theme"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        >
          {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </Button>
        {/* Notifications */}
        <Button
          variant="ghost"
          size="sm"
          className="relative"
          onClick={() => navigate("/notifications")}
          aria-label="Open notifications"
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge className="absolute -right-1 -top-1 h-5 min-w-[20px] rounded-full px-1 p-0 text-[10px] bg-chart-1 text-white flex items-center justify-center">
              {unreadCount}
            </Badge>
          )}
        </Button>

        {/* Settings */}
        <Button asChild variant="ghost" size="sm">
          <Link to="/settings">
            <Settings className="h-5 w-5" />
          </Link>
        </Button>

        {/* Profile */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-8 w-8 rounded-full">
              <Avatar className="h-8 w-8">
                <AvatarImage src="/placeholder.svg" alt="Profile" />
                <AvatarFallback>SF</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end" forceMount>
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">Sarah Design Studio</p>
                <p className="text-xs leading-none text-muted-foreground">
                  sarah@studio.com
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <User className="mr-2 h-4 w-4" />
              <span>Profile</span>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Settings className="mr-2 h-4 w-4" />
              <span>Settings</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <span>Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}