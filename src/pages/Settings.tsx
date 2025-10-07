import { useState, useEffect } from "react";
import { User, Globe, Moon, Sun, Users, Download, Upload, Shield, Trash2, ChevronRight, LogOut, CreditCard as Edit } from "lucide-react";
import { Header } from "@/components/Layout/Header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import BottomNavigation from "@/components/Layout/BottomNavigation";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useUserProfile, useUpdateProfile } from "@/hooks/useDashboardStats";
import { useNavigate } from "react-router-dom";

export default function Settings() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, signOut } = useAuth();
  const { data: profile } = useUserProfile();
  const updateProfile = useUpdateProfile();
  
  const [darkMode, setDarkMode] = useState(profile?.theme === "dark");
  const [language, setLanguage] = useState(profile?.locale || "en");
  const [currency, setCurrency] = useState(profile?.base_currency || "EUR");
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editName, setEditName] = useState("");

  useEffect(() => {
    if (profile) {
      setDarkMode(profile.theme === "dark");
      setLanguage(profile.locale || "en");
      setCurrency(profile.base_currency || "EUR");
      setEditName(profile.name || "");
    }
  }, [profile]);

  const handleThemeChange = async (checked: boolean) => {
    setDarkMode(checked);
    document.documentElement.classList.toggle('dark', checked);
    await updateProfile.mutateAsync({ theme: checked ? "dark" : "light" });
  };

  const handleLanguageChange = async (value: string) => {
    setLanguage(value);
    await updateProfile.mutateAsync({ locale: value });
  };

  const handleCurrencyChange = async (value: string) => {
    setCurrency(value);
    await updateProfile.mutateAsync({ base_currency: value });
  };

  const handleExport = () => {
    toast({
      title: "Export Started",
      description: "Your data export will be ready shortly",
    });
  };

  const handleSaveProfile = async () => {
    try {
      await updateProfile.mutateAsync({
        name: editName
      });
      setEditDialogOpen(false);
    } catch (error) {
      // Error handling is done in the mutation
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      toast({
        title: "Signed out successfully",
        description: "You have been logged out of your account.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error signing out",
        description: "There was a problem signing you out. Please try again.",
      });
    }
  };

  const settingSections = [
    {
      title: "Profile",
      items: [
        {
          icon: User,
          label: "Personal Information",
          description: "Manage your account details",
          action: () => setEditDialogOpen(true),
        },
      ],
    },
    {
      title: "Preferences",
      items: [
        {
          icon: Globe,
          label: "Language",
          description: "Change app language",
          component: (
            <Select value={language} onValueChange={handleLanguageChange}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="pt">Português</SelectItem>
              </SelectContent>
            </Select>
          ),
        },
        {
          icon: darkMode ? Moon : Sun,
          label: "Dark Mode",
          description: "Toggle dark/light theme",
          component: (
            <Switch
              checked={darkMode}
              onCheckedChange={handleThemeChange}
            />
          ),
        },
        {
          icon: Globe,
          label: "Currency",
          description: "Default currency",
          component: (
            <Select value={currency} onValueChange={handleCurrencyChange}>
              <SelectTrigger className="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="EUR">EUR</SelectItem>
                <SelectItem value="GBP">GBP</SelectItem>
                <SelectItem value="USD">USD</SelectItem>
              </SelectContent>
            </Select>
          ),
        },
      ],
    },
    {
      title: "Groups & Collaboration",
      items: [
        {
          icon: Users,
          label: "Manage Groups",
          description: "View and manage your financial groups",
          action: () => navigate("/groups"),
        },
      ],
    },
    {
      title: "Data Management",
      items: [
        {
          icon: Upload,
          label: "Import Data",
          description: "Import transactions from Excel",
          action: () => {},
        },
        {
          icon: Download,
          label: "Export Data",
          description: "Download your financial data",
          action: handleExport,
        },
      ],
    },
    {
      title: "Account",
      items: [
        {
          icon: LogOut,
          label: "Sign Out",
          description: "Sign out of your account",
          action: handleSignOut,
        },
      ],
    },
    {
      title: "Security & Privacy",
      items: [
        {
          icon: Shield,
          label: "Privacy Settings",
          description: "Manage data privacy preferences",
          action: () => {},
        },
        {
          icon: Trash2,
          label: "Delete Account",
          description: "Permanently delete your account",
          action: () => {},
          dangerous: true,
        },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-background pb-20">
      <Header title="Settings" />

      {/* Settings Content */}
      <main className="max-w-md mx-auto p-4 space-y-6">
        {/* Profile Summary */}
        <Card className="p-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center">
              <User size={24} className="text-primary-foreground" />
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-semibold text-foreground">
                {profile?.name || user?.user_metadata?.full_name || 'User'}
              </h2>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
              <p className="text-xs text-muted-foreground mt-1">Member since {new Date(user?.created_at || '').toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setEditDialogOpen(true)}
            >
              <Edit size={16} />
            </Button>
          </div>
        </Card>

        {/* Settings Sections */}
        {settingSections.map((section, sectionIndex) => (
          <div key={sectionIndex} className="space-y-3">
            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
              {section.title}
            </h3>
            
            <Card>
              <div className="divide-y">
                {section.items.map((item, itemIndex) => {
                  const Icon = item.icon;
                  
                  return (
                    <div key={itemIndex} className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3 flex-1">
                          <div className={`p-2 rounded-lg ${
                            item.dangerous 
                              ? 'bg-destructive-light text-destructive' 
                              : 'bg-secondary text-secondary-foreground'
                          }`}>
                            <Icon size={16} />
                          </div>
                          <div className="flex-1">
                            <p className={`font-medium ${
                              item.dangerous ? 'text-destructive' : 'text-foreground'
                            }`}>
                              {item.label}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {item.description}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          {item.component && item.component}
                          {item.action && (
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={item.action}
                              className={item.dangerous ? "text-destructive hover:text-destructive" : ""}
                            >
                              <ChevronRight size={16} />
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
        ))}

        {/* App Info */}
        <div className="text-center pt-6 pb-4">
          <p className="text-sm text-muted-foreground">CashControl v1.0.0</p>
          <p className="text-xs text-muted-foreground mt-1">
            Made with ♥ for better financial control
          </p>
        </div>
      </main>

      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Personal Information</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Full Name</Label>
              <Input
                id="edit-name"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="Enter your full name"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSaveProfile}
              disabled={!editName || updateProfile.isPending}
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <BottomNavigation />
    </div>
  );
}