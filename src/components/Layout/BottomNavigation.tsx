import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Chrome as Home, CreditCard, Menu, Calculator, Settings, Package, Plus, TrendingUp, TrendingDown, Users, ReceiptText } from "lucide-react";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const mainNavigationItems = [
  {
    id: "home",
    label: "Home",
    href: "/",
    icon: Home,
  },
  {
    id: "accounts",
    label: "Accounts",
    href: "/accounts",
    icon: CreditCard,
  },
  {
    id: "menu",
    label: "Menu",
    href: "#",
    icon: Menu,
    isMenu: true,
  },
  {
    id: "assets",
    label: "Assets",
    href: "/assets",
    icon: Package,
  },
  {
    id: "settings",
    label: "Settings",
    href: "/settings",
    icon: Settings,
  },
];

const allPages = [
  {
    id: "home",
    label: "Home",
    href: "/",
    icon: Home,
  },
  {
    id: "accounts",
    label: "Accounts",
    href: "/accounts",
    icon: CreditCard,
  },
  {
    id: "add-transaction",
    label: "Add Transaction",
    href: "/add-transaction",
    icon: Plus,
  },
  {
    id: "transactions",
    label: "Transactions",
    href: "/transactions",
    icon: CreditCard,
  },
  {
    id: "recurring-income",
    label: "Recurring Income",
    href: "/recurring-income",
    icon: TrendingUp,
  },
  {
    id: "recurring-expenses",
    label: "Recurring Expenses",
    href: "/recurring-expenses",
    icon: TrendingDown,
  },
  {
    id: "loans",
    label: "Loans",
    href: "/loans",
    icon: Calculator,
  },
  {
    id: "debts",
    label: "Debts",
    href: "/debts",
    icon: ReceiptText,
  },
  {
    id: "assets",
    label: "Assets",
    href: "/assets",
    icon: Package,
  },
  {
    id: "groups",
    label: "Groups",
    href: "/groups",
    icon: Users,
  },
  {
    id: "settings",
    label: "Settings",
    href: "/settings",
    icon: Settings,
  },
];

export default function BottomNavigation() {
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-card border-t border-border z-50">
      <nav className="flex justify-around items-center px-2 py-3 max-w-md mx-auto">
        <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
          {mainNavigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.href;
            const isMenu = item.isMenu;

            if (isMenu) {
              return (
                <SheetTrigger key={item.id} asChild>
                  <button
                    className={cn(
                      "flex flex-col items-center gap-1 p-2 rounded-lg transition-colors",
                      "bg-primary text-primary-foreground shadow-md"
                    )}
                  >
                    <Icon
                      size={24}
                      className="transition-transform scale-110"
                    />
                    <span className="text-xs font-medium text-primary-foreground">
                      {item.label}
                    </span>
                  </button>
                </SheetTrigger>
              );
            }

            return (
              <Link
                key={item.id}
                to={item.href}
                className={cn(
                  "flex flex-col items-center gap-1 p-2 rounded-lg transition-colors",
                  isActive ?
                    "text-primary" :
                    "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon size={20} />
                <span className="text-xs font-medium">
                  {item.label}
                </span>
              </Link>
            );
          })}

          <SheetContent side="bottom" className="h-[80vh]">
            <SheetHeader>
              <SheetTitle>All Pages</SheetTitle>
            </SheetHeader>
            <div className="grid grid-cols-2 gap-3 mt-6">
              {allPages.map((page) => {
                const Icon = page.icon;
                const isActive = location.pathname === page.href;

                return (
                  <Link
                    key={page.id}
                    to={page.href}
                    onClick={() => setIsMenuOpen(false)}
                    className={cn(
                      "flex flex-col items-center gap-2 p-4 rounded-lg border transition-colors",
                      isActive
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-card hover:bg-accent border-border"
                    )}
                  >
                    <Icon size={24} />
                    <span className="text-sm font-medium text-center">
                      {page.label}
                    </span>
                  </Link>
                );
              })}
            </div>
          </SheetContent>
        </Sheet>
      </nav>
    </div>
  );
}