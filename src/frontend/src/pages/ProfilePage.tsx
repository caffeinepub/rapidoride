import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Car,
  Check,
  Loader2,
  LogOut,
  Pencil,
  Shield,
  User,
  Wallet,
  X,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useSaveUserProfile, useUserProfile } from "../hooks/useQueries";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.1 },
  },
};
const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: "easeOut" as const },
  },
};

export default function ProfilePage() {
  const { identity, login, clear, isLoggingIn } = useInternetIdentity();
  const { data: profile, isLoading } = useUserProfile();
  const saveProfile = useSaveUserProfile();

  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");

  useEffect(() => {
    if (profile?.name) setEditName(profile.name);
  }, [profile?.name]);

  if (!identity) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 gap-6 pb-nav">
        <div className="text-5xl">🔐</div>
        <h2 className="font-display text-2xl font-extrabold text-center">
          Login to View Profile
        </h2>
        <Button
          onClick={login}
          disabled={isLoggingIn}
          className="bg-primary text-primary-foreground font-bold rounded-2xl h-12 px-8 glow-primary"
        >
          {isLoggingIn ? <Loader2 className="w-5 h-5 animate-spin" /> : "Login"}
        </Button>
      </div>
    );
  }

  const handleSave = async () => {
    if (!editName.trim() || !profile) return;
    try {
      await saveProfile.mutateAsync({
        name: editName.trim(),
        rideCount: profile.rideCount,
        walletBalance: profile.walletBalance,
      });
      toast.success("Profile updated!");
      setIsEditing(false);
    } catch {
      toast.error("Failed to update profile");
    }
  };

  const principal = identity.getPrincipal().toString();
  const shortPrincipal = `${principal.slice(0, 10)}...${principal.slice(-6)}`;

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="min-h-screen pb-nav"
    >
      {/* Header */}
      <header className="sticky top-0 z-40 px-5 py-4 glass-card border-b border-border">
        <h1 className="font-display font-extrabold text-xl">Profile</h1>
        <p className="text-muted-foreground text-xs mt-0.5">
          Manage your account
        </p>
      </header>

      <div className="px-5 py-5 space-y-5">
        {/* Avatar + Name */}
        <motion.div variants={itemVariants}>
          <div className="bg-card rounded-2xl border border-border p-5">
            <div className="flex items-center gap-4 mb-4">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="w-16 h-16 rounded-2xl bg-primary/20 border border-primary/30 flex items-center justify-center text-3xl glow-primary"
              >
                👤
              </motion.div>
              <div className="flex-1 min-w-0">
                {isLoading ? (
                  <>
                    <Skeleton className="h-5 w-32 bg-muted mb-2" />
                    <Skeleton className="h-3 w-48 bg-muted" />
                  </>
                ) : (
                  <>
                    {isEditing ? (
                      <div className="space-y-2">
                        <Input
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="h-9 bg-background border-primary/30 text-sm font-bold rounded-xl"
                          onKeyDown={(e) => {
                            if (e.key === "Enter") void handleSave();
                            if (e.key === "Escape") setIsEditing(false);
                          }}
                          autoFocus
                        />
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={handleSave}
                            disabled={saveProfile.isPending}
                            className="h-7 rounded-lg bg-primary text-primary-foreground text-xs font-bold px-3"
                          >
                            {saveProfile.isPending ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <>
                                <Check size={12} className="mr-1" />
                                Save
                              </>
                            )}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setIsEditing(false);
                              setEditName(profile?.name ?? "");
                            }}
                            className="h-7 rounded-lg text-xs border-border px-3"
                          >
                            <X size={12} className="mr-1" />
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center gap-2">
                          <p className="font-display font-extrabold text-lg text-foreground truncate">
                            {profile?.name ?? "Anonymous"}
                          </p>
                          <button
                            type="button"
                            onClick={() => setIsEditing(true)}
                            className="text-muted-foreground hover:text-primary transition-colors"
                          >
                            <Pencil size={14} />
                          </button>
                        </div>
                        <p className="text-muted-foreground text-xs font-mono truncate">
                          {shortPrincipal}
                        </p>
                      </>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div variants={itemVariants}>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-card rounded-2xl border border-border p-4">
              <div className="flex items-center gap-2 mb-2">
                <Wallet size={16} className="text-primary" />
                <span className="text-muted-foreground text-xs font-semibold uppercase tracking-wider">
                  Wallet
                </span>
              </div>
              {isLoading ? (
                <Skeleton className="h-6 w-20 bg-muted" />
              ) : (
                <p className="font-display font-extrabold text-xl text-foreground">
                  ₹{(profile?.walletBalance ?? 0).toFixed(0)}
                </p>
              )}
              <p className="text-muted-foreground text-xs mt-0.5">
                Available balance
              </p>
            </div>
            <div className="bg-card rounded-2xl border border-border p-4">
              <div className="flex items-center gap-2 mb-2">
                <Car size={16} className="text-primary" />
                <span className="text-muted-foreground text-xs font-semibold uppercase tracking-wider">
                  Rides
                </span>
              </div>
              {isLoading ? (
                <Skeleton className="h-6 w-12 bg-muted" />
              ) : (
                <p className="font-display font-extrabold text-xl text-foreground">
                  {profile?.rideCount?.toString() ?? "0"}
                </p>
              )}
              <p className="text-muted-foreground text-xs mt-0.5">
                Total completed
              </p>
            </div>
          </div>
        </motion.div>

        {/* Security Info */}
        <motion.div variants={itemVariants}>
          <div className="bg-card rounded-2xl border border-border p-4">
            <div className="flex items-center gap-2 mb-3">
              <Shield size={16} className="text-primary" />
              <span className="font-display font-extrabold text-sm">
                Secure Login
              </span>
            </div>
            <p className="text-muted-foreground text-xs leading-relaxed">
              Your account is secured with Internet Identity — a
              privacy-preserving, passwordless authentication system on the
              Internet Computer.
            </p>
          </div>
        </motion.div>

        {/* Logout */}
        <motion.div variants={itemVariants}>
          <Button
            onClick={clear}
            variant="outline"
            className="w-full h-12 rounded-2xl font-bold border-destructive/30 text-destructive hover:bg-destructive/10"
          >
            <LogOut size={18} className="mr-2" />
            Logout
          </Button>
        </motion.div>

        {/* Footer */}
        <motion.div variants={itemVariants} className="text-center pt-2">
          <p className="text-muted-foreground text-xs">
            © {new Date().getFullYear()}. Built with ❤️ using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline font-semibold"
            >
              caffeine.ai
            </a>
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
}
