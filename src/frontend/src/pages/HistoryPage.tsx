import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import { ArrowRight, IndianRupee, Loader2, MapPin } from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { BookingStatus, useRideHistory } from "../hooks/useQueries";

const rideTypeEmoji: Record<string, string> = {
  bike: "🏍️",
  auto: "🛺",
  cab: "🚕",
};

const statusStyles: Partial<
  Record<BookingStatus, { bg: string; text: string; label: string }>
> = {
  [BookingStatus.completed]: {
    bg: "bg-green-500/15",
    text: "text-green-400",
    label: "Completed",
  },
  [BookingStatus.cancelled]: {
    bg: "bg-destructive/15",
    text: "text-destructive",
    label: "Cancelled",
  },
  [BookingStatus.searching]: {
    bg: "bg-yellow-500/15",
    text: "text-yellow-400",
    label: "Searching",
  },
  [BookingStatus.driverAssigned]: {
    bg: "bg-blue-500/15",
    text: "text-blue-400",
    label: "Driver Assigned",
  },
  [BookingStatus.onTheWay]: {
    bg: "bg-primary/15",
    text: "text-primary",
    label: "On the Way",
  },
  [BookingStatus.arrived]: {
    bg: "bg-primary/15",
    text: "text-primary",
    label: "Arrived",
  },
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: "easeOut" as const },
  },
};

export default function HistoryPage() {
  const { identity, login, isLoggingIn } = useInternetIdentity();
  const { data: rides, isLoading } = useRideHistory();

  if (!identity) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 gap-6 pb-nav">
        <div className="text-5xl">🔐</div>
        <h2 className="font-display text-2xl font-extrabold text-center">
          Login to View History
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

  return (
    <div className="min-h-screen pb-nav">
      {/* Header */}
      <header className="sticky top-0 z-40 px-5 py-4 glass-card border-b border-border">
        <h1 className="font-display font-extrabold text-xl">My Rides</h1>
        <p className="text-muted-foreground text-xs mt-0.5">
          Your complete ride history
        </p>
      </header>

      <div className="px-5 py-5">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-card rounded-2xl border border-border p-4 space-y-3"
              >
                <Skeleton className="h-4 w-24 bg-muted" />
                <Skeleton className="h-3 w-full bg-muted" />
                <Skeleton className="h-3 w-3/4 bg-muted" />
              </div>
            ))}
          </div>
        ) : !rides || rides.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-20 gap-4"
          >
            <div className="text-6xl">🛣️</div>
            <h3 className="font-display font-extrabold text-xl text-center">
              No Rides Yet
            </h3>
            <p className="text-muted-foreground text-sm text-center max-w-xs">
              Book your first ride and it will appear here
            </p>
            <Link to="/book">
              <Button className="bg-primary text-primary-foreground font-bold rounded-2xl px-6 glow-primary">
                Book a Ride <ArrowRight size={16} className="ml-2" />
              </Button>
            </Link>
          </motion.div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-3"
          >
            {[...rides].reverse().map((ride) => {
              const style = statusStyles[ride.status] ?? {
                bg: "bg-muted/20",
                text: "text-muted-foreground",
                label: ride.status,
              };
              const date = new Date(Number(ride.timestamp) / 1_000_000);
              const isActive =
                ride.status !== BookingStatus.completed &&
                ride.status !== BookingStatus.cancelled;

              return (
                <motion.div
                  key={ride.bookingId.toString()}
                  variants={itemVariants}
                >
                  <Link
                    to="/track/$bookingId"
                    params={{ bookingId: ride.bookingId.toString() }}
                  >
                    <motion.div
                      whileTap={{ scale: 0.98 }}
                      className="bg-card rounded-2xl border border-border p-4 hover:border-primary/30 transition-all duration-200"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">
                            {rideTypeEmoji[ride.rideType] ?? "🚗"}
                          </span>
                          <div>
                            <p className="font-display font-extrabold text-foreground capitalize">
                              {ride.rideType}
                            </p>
                            <p className="text-muted-foreground text-xs">
                              {Number.isNaN(date.getTime())
                                ? "Recent"
                                : date.toLocaleDateString("en-IN", {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  })}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <span
                            className={`text-xs font-bold px-2 py-0.5 rounded-full ${style.bg} ${style.text}`}
                          >
                            {style.label}
                          </span>
                          <div className="flex items-center gap-0.5 text-primary font-display font-extrabold text-sm">
                            <IndianRupee size={12} />
                            {Math.round(ride.estimatedFare)}
                          </div>
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-xs">
                          <div className="w-2 h-2 rounded-full bg-primary shrink-0" />
                          <span className="text-foreground/80 truncate">
                            {ride.pickupLocation}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <div className="w-2 h-2 rounded-sm bg-destructive shrink-0" />
                          <span className="text-foreground/80 truncate">
                            {ride.dropLocation}
                          </span>
                        </div>
                      </div>
                      {isActive && (
                        <div className="mt-3 pt-3 border-t border-border flex items-center justify-between">
                          <span className="text-xs font-semibold text-primary">
                            Tap to track
                          </span>
                          <ArrowRight size={14} className="text-primary" />
                        </div>
                      )}
                    </motion.div>
                  </Link>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>
    </div>
  );
}
