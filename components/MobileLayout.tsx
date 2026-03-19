import { type ReactNode } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { HeaderNotifications } from "@/components/HeaderNotifications";
import { Button } from "@/components/ui/button";
import {
  BarChart3,
  Zap,
  AlertTriangle,
  Building2,
  Droplets,
  FileText,
  Settings,
  CheckCircle,
  Map,
  ArrowRightLeft,
  LogOut,
  User,
  Menu,
  Moon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { OfflineBanner } from "./OfflineBanner";
import { useOfflineSync } from "../hooks/useOfflineSync";

interface MobileLayoutProps {
  children: ReactNode;
}

const menuItems = [
  { path: "/dashboard", icon: BarChart3, label: "Dashboard" },
  { path: "/installations", icon: Building2, label: "Installations" },
  { path: "/releves/hydrauliques", icon: Droplets, label: "Relevés Hydrauliques" },
  { path: "/releves/energie", icon: Zap, label: "Relevés Énergie" },
  { path: "/releves/gep", icon: Settings, label: "Relevés GEP" },
  { path: "/releves/pertes", icon: AlertTriangle, label: "Pertes Techniques" },
  { path: "/releves/debit-nuit", icon: Moon, label: "Débit de Nuit" },
  { path: "/transactions-internes", icon: ArrowRightLeft, label: "Transactions" },
  { path: "/cloture", icon: CheckCircle, label: "Clôture" },
  { path: "/carte", icon: Map, label: "Cartographie" },
  { path: "/rapports", icon: FileText, label: "Rapports" },
];

const bottomTabs = [
  { path: "/dashboard", icon: BarChart3, label: "Accueil" },
  { path: "/installations", icon: Building2, label: "Infra" },
  { path: "/releves/hydrauliques", icon: Droplets, label: "Relevés" },
  { path: "/cloture", icon: CheckCircle, label: "Clôture" },
];

const MobileLayout = ({ children }: MobileLayoutProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { isOnline, pendingCount, conflicts, isSyncing, syncAll, resolveConflict, discardItem } = useOfflineSync();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Mobile Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur">
        <div className="flex h-16 items-center justify-between px-4 lg:px-8">
          <div className="flex items-center gap-2">
            <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="shrink-0">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72 p-0">
                <div className="p-4 border-b">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Droplets className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h1 className="text-lg font-bold text-foreground">GHAITH</h1>
                      <p className="text-xs text-muted-foreground">Centre</p>
                    </div>
                  </div>
                </div>
                <div className="pt-safe-top">
                  <nav className="flex flex-col gap-1 p-3">
                    {menuItems.map((item) => {
                      const Icon = item.icon;
                      const isActive = location.pathname === item.path;
                      return (
                        <Button
                          key={item.path}
                          variant={isActive ? "secondary" : "ghost"}
                          className={cn(
                            "justify-start gap-3",
                            isActive && "bg-primary/10 text-primary hover:bg-primary/20"
                          )}
                          onClick={() => {
                            navigate(item.path);
                            setDrawerOpen(false);
                          }}
                        >
                          <Icon className="w-4 h-4" />
                          {item.label}
                        </Button>
                      );
                    })}
                  </nav>
                  <div className="mt-auto border-t p-3 space-y-1">
                    <Button
                      variant="ghost"
                      className="justify-start gap-3 w-full"
                      onClick={() => {
                        navigate("/profile");
                        setDrawerOpen(false);
                      }}
                    >
                      <User className="w-4 h-4" />
                      Mon Profil
                    </Button>
                    <Button
                      variant="ghost"
                      className="justify-start gap-3 w-full text-destructive hover:text-destructive"
                      onClick={handleLogout}
                    >
                      <LogOut className="w-4 h-4" />
                      Déconnexion
                    </Button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>

            <div>
              <h1 className="text-base font-bold text-foreground">GHAITH</h1>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {user && (
              <>
                <HeaderNotifications />
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => navigate("/profile")}
                >
                  <User className="w-4 h-4" />
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full pb-24 pt-6 overflow-auto">
        <OfflineBanner
          isOnline={isOnline}
          pendingCount={pendingCount}
          isSyncing={isSyncing}
          conflicts={conflicts}
          onSync={syncAll}
          onResolveConflict={resolveConflict}
          onDiscard={discardItem}
        />
        {children}
      </main>

      {/* Bottom Tab Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 safe-area-bottom">
        <div className="flex items-center justify-around h-16">
          {bottomTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = location.pathname === tab.path ||
              (tab.path === "/releves/hydrauliques" && location.pathname.startsWith("/releves"));
            return (
              <button
                key={tab.path}
                onClick={() => navigate(tab.path)}
                className={cn(
                  "flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-colors min-w-[64px]",
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-medium">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

export default MobileLayout;
