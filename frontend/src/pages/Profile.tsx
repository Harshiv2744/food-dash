import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { authApi } from "@/services/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Edit3,
  Save,
  X,
  Lock,
  Eye,
  EyeOff,
  Shield,
  CheckCircle2,
} from "lucide-react";

const roleBadgeStyles: Record<string, string> = {
  CUSTOMER: "bg-primary/10 text-primary border-primary/20",
  RESTAURANT_OWNER: "bg-secondary/20 text-secondary-foreground border-secondary/30",
  DELIVERY_PARTNER: "bg-accent text-accent-foreground border-accent-foreground/20",
  ADMIN: "bg-destructive/10 text-destructive border-destructive/20",
};

const Profile = () => {
  const { user, updateAuth } = useAuth();
  const { toast } = useToast();

  // Personal info editing
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    address: user?.address || "123 Main Street, City",
  });

  // Password section
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });
  const [passwords, setPasswords] = useState({
    current: "",
    new: "",
    confirm: "",
  });
  const [passwordErrors, setPasswordErrors] = useState<string[]>([]);

  const handleSave = async () => {
    if (!form.phone.trim()) {
      toast({ title: "Validation error", description: "Phone is required.", variant: "destructive" });
      return;
    }
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      toast({ title: "Validation error", description: "Enter a valid email address.", variant: "destructive" });
      return;
    }
    try {
      const data = await authApi.updateProfile({ name: form.name, phone: form.phone, address: form.address, email: form.email });
      updateAuth(data.token, data.user, data.refreshToken);
      setIsEditing(false);
      toast({ title: "Profile updated", description: "Your personal information has been saved." });
    } catch (e: any) {
      toast({ title: "Update failed", description: e.message, variant: "destructive" });
    }
  };

  const handleCancel = () => {
    setForm({
      name: user?.name || "",
      email: user?.email || "",
      phone: user?.phone || "",
      address: user?.address || "123 Main Street, City",
    });
    setIsEditing(false);
  };

  const validatePassword = (pw: string) => {
    const errors: string[] = [];
    if (pw.length < 8) errors.push("At least 8 characters");
    if (!/[A-Z]/.test(pw)) errors.push("One uppercase letter");
    if (!/[0-9]/.test(pw)) errors.push("One number");
    if (!/[^A-Za-z0-9]/.test(pw)) errors.push("One special character");
    return errors;
  };

  const handleChangePassword = () => {
    if (!passwords.current) {
      toast({ title: "Error", description: "Enter your current password.", variant: "destructive" });
      return;
    }
    const errors = validatePassword(passwords.new);
    if (errors.length) {
      setPasswordErrors(errors);
      return;
    }
    if (passwords.new !== passwords.confirm) {
      toast({ title: "Error", description: "Passwords do not match.", variant: "destructive" });
      return;
    }
    setPasswords({ current: "", new: "", confirm: "" });
    setPasswordErrors([]);
    toast({ title: "Password changed", description: "Your password has been updated successfully." });
  };

  const initials = user?.name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "U";

  const roleLabel = user?.role?.replace(/_/g, " ") || "Customer";

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-background">
      <div className="container max-w-3xl py-8 md:py-12 space-y-6">
        {/* ── Profile Header ── */}
        <Card className="card-premium overflow-hidden animate-slide-up">
          <div className="h-24 bg-gradient-to-r from-primary/80 to-secondary/60" />
          <CardContent className="relative pb-6 pt-0 -mt-12 flex flex-col sm:flex-row items-center sm:items-end gap-4 sm:gap-6">
            <Avatar className="h-24 w-24 border-4 border-card shadow-lg text-2xl font-bold">
              <AvatarFallback className="bg-primary text-primary-foreground text-2xl font-bold">
                {initials}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 text-center sm:text-left space-y-1 pt-2">
              <h1 className="text-2xl font-bold tracking-tight">{user?.name}</h1>
              <p className="text-muted-foreground text-sm flex items-center justify-center sm:justify-start gap-1.5">
                <Mail className="h-3.5 w-3.5" /> {user?.email}
              </p>
              <p className="text-muted-foreground text-sm flex items-center justify-center sm:justify-start gap-1.5">
                <Phone className="h-3.5 w-3.5" /> {user?.phone}
              </p>
            </div>

            <Badge
              className={`${roleBadgeStyles[user?.role || "CUSTOMER"]} border text-xs font-semibold px-3 py-1`}
              variant="outline"
            >
              {roleLabel}
            </Badge>
          </CardContent>
        </Card>

        {/* ── Personal Information ── */}
        <Card className="card-premium animate-slide-up stagger-1">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <User className="h-5 w-5 text-primary" /> Personal Information
              </CardTitle>
              <CardDescription>Manage your personal details</CardDescription>
            </div>
            {!isEditing && (
              <Button variant="outline" size="sm" onClick={() => setIsEditing(true)} className="gap-1.5">
                <Edit3 className="h-3.5 w-3.5" /> Edit
              </Button>
            )}
          </CardHeader>

          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {([
                { key: "name", label: "Full Name", icon: User },
                { key: "email", label: "Email", icon: Mail },
                { key: "phone", label: "Phone", icon: Phone },
                { key: "address", label: "Address", icon: MapPin },
              ] as const).map(({ key, label, icon: Icon }) => (
                <div key={key} className="space-y-2 group">
                  <Label className="text-xs text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                    <Icon className="h-3.5 w-3.5" /> {label}
                  </Label>
                  {isEditing && key !== "name" ? (
                    <Input
                      value={form[key]}
                      onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                      className="transition-shadow focus:shadow-[0_0_0_3px_hsl(var(--ring)/0.15)]"
                    />
                  ) : (
                    <p className="text-sm font-medium py-2 px-3 rounded-lg bg-muted/50 group-hover:bg-muted transition-colors">
                      {form[key] || "—"}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {isEditing && (
              <div className="flex justify-end gap-2 mt-6 animate-fade-in">
                <Button variant="outline" size="sm" onClick={handleCancel} className="gap-1.5">
                  <X className="h-3.5 w-3.5" /> Cancel
                </Button>
                <Button size="sm" onClick={handleSave} className="gradient-btn gap-1.5 shadow-none hover:scale-100">
                  <Save className="h-3.5 w-3.5" /> Save Changes
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* ── Security ── */}
        {/*<Card className="card-premium animate-slide-up stagger-2">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" /> Security
            </CardTitle>
            <CardDescription>Change your password</CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            {(["current", "new", "confirm"] as const).map((field) => {
              const labels: Record<string, string> = {
                current: "Current Password",
                new: "New Password",
                confirm: "Confirm Password",
              };
              return (
                <div key={field} className="space-y-2">
                  <Label className="text-xs text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                    <Lock className="h-3.5 w-3.5" /> {labels[field]}
                  </Label>
                  <div className="relative">
                    <Input
                      type={showPasswords[field] ? "text" : "password"}
                      value={passwords[field]}
                      onChange={(e) => {
                        setPasswords((p) => ({ ...p, [field]: e.target.value }));
                        if (field === "new") setPasswordErrors(validatePassword(e.target.value));
                      }}
                      placeholder={labels[field]}
                      className="pr-10 transition-shadow focus:shadow-[0_0_0_3px_hsl(var(--ring)/0.15)]"
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                      onClick={() => setShowPasswords((s) => ({ ...s, [field]: !s[field] }))}
                    >
                      {showPasswords[field] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              );
            })}

            
            {passwords.new && (
              <div className="grid grid-cols-2 gap-1.5 animate-fade-in">
                {["At least 8 characters", "One uppercase letter", "One number", "One special character"].map(
                  (rule) => (
                    <span
                      key={rule}
                      className={`text-xs flex items-center gap-1 ${
                        passwordErrors.includes(rule) ? "text-destructive" : "text-green-600"
                      }`}
                    >
                      <CheckCircle2 className="h-3 w-3" /> {rule}
                    </span>
                  ),
                )}
              </div>
            )}

            <Button onClick={handleChangePassword} className="gradient-btn shadow-none hover:scale-100 gap-1.5 w-full sm:w-auto">
              <Lock className="h-4 w-4" /> Update Password
            </Button>
          </CardContent>
        </Card> */}
      </div>
    </main>
  );
};

export default Profile;
