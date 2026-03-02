import { Button } from "@/components/ui/button";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import {
  Car,
  CheckCircle2,
  ChevronLeft,
  Clock,
  IndianRupee,
  Loader2,
  MapPin,
  Navigation,
  Star,
  XCircle,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  BookingStatus,
  useCancelBooking,
  useGetBooking,
} from "../hooks/useQueries";

const statusSteps = [
  {
    key: BookingStatus.searching,
    label: "Searching",
    icon: "🔍",
    desc: "Finding nearby drivers...",
  },
  {
    key: BookingStatus.driverAssigned,
    label: "Driver Assigned",
    icon: "👤",
    desc: "Driver is on the way",
  },
  {
    key: BookingStatus.onTheWay,
    label: "On the Way",
    icon: "🏎️",
    desc: "Driver heading to you",
  },
  {
    key: BookingStatus.arrived,
    label: "Arrived",
    icon: "📍",
    desc: "Driver has arrived!",
  },
  {
    key: BookingStatus.completed,
    label: "Completed",
    icon: "✅",
    desc: "Ride completed!",
  },
];

const statusOrder = [
  BookingStatus.searching,
  BookingStatus.driverAssigned,
  BookingStatus.onTheWay,
  BookingStatus.arrived,
  BookingStatus.completed,
];

function getStatusIndex(status: BookingStatus): number {
  return statusOrder.indexOf(status);
}

const rideTypeEmoji: Record<string, string> = {
  bike: "🏍️",
  auto: "🛺",
  cab: "🚕",
};

const statusColorMap: Partial<Record<BookingStatus, string>> = {
  [BookingStatus.searching]: "text-yellow-400",
  [BookingStatus.driverAssigned]: "text-blue-400",
  [BookingStatus.onTheWay]: "text-primary",
  [BookingStatus.arrived]: "text-primary",
  [BookingStatus.completed]: "text-green-400",
  [BookingStatus.cancelled]: "text-destructive",
};

export default function TrackPage() {
  const { bookingId } = useParams({ from: "/track/$bookingId" });
  const navigate = useNavigate();
  const { identity, login, isLoggingIn } = useInternetIdentity();

  const bookingIdBigInt = BigInt(bookingId ?? "0");
  const { data: booking, isLoading } = useGetBooking(
    identity ? bookingIdBigInt : null,
  );
  const cancelBooking = useCancelBooking();

  if (!identity) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 gap-6">
        <div className="text-5xl">🔐</div>
        <h2 className="font-display text-2xl font-extrabold text-center">
          Login to Track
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

  if (isLoading || !booking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{
              repeat: Number.POSITIVE_INFINITY,
              duration: 1.5,
              ease: "linear",
            }}
          >
            <Loader2 className="w-10 h-10 text-primary" />
          </motion.div>
          <p className="text-muted-foreground text-sm font-semibold">
            Fetching your ride...
          </p>
        </div>
      </div>
    );
  }

  const currentStatusIdx =
    booking.status !== BookingStatus.cancelled
      ? getStatusIndex(booking.status)
      : -1;

  const canCancel =
    booking.status === BookingStatus.searching ||
    booking.status === BookingStatus.driverAssigned;

  const handleCancel = async () => {
    try {
      await cancelBooking.mutateAsync(booking.bookingId);
      toast.success("Ride cancelled");
      void navigate({ to: "/history" });
    } catch {
      toast.error("Failed to cancel ride");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen pb-nav"
    >
      {/* Header */}
      <header className="sticky top-0 z-40 flex items-center gap-3 px-5 py-3 glass-card border-b border-border">
        <Link
          to="/history"
          className="text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronLeft size={22} />
        </Link>
        <div className="flex-1">
          <h1 className="font-display font-extrabold text-lg">Tracking Ride</h1>
          <p className="text-muted-foreground text-xs">ID #{bookingId}</p>
        </div>
        <div className="flex items-center gap-1.5 text-sm font-bold">
          <span className="text-xl">
            {rideTypeEmoji[booking.rideType] ?? "🚗"}
          </span>
        </div>
      </header>

      <div className="px-5 py-5 space-y-5">
        {/* Status Banner */}
        <AnimatePresence mode="wait">
          <motion.div
            key={booking.status}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className={`rounded-2xl p-4 border ${
              booking.status === BookingStatus.cancelled
                ? "bg-destructive/10 border-destructive/30"
                : booking.status === BookingStatus.completed
                  ? "bg-green-500/10 border-green-500/30"
                  : "bg-primary/10 border-primary/20"
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-3xl">
                {booking.status === BookingStatus.cancelled
                  ? "❌"
                  : (statusSteps.find((s) => s.key === booking.status)?.icon ??
                    "🚗")}
              </span>
              <div>
                <p
                  className={`font-display font-extrabold text-lg ${statusColorMap[booking.status] ?? "text-foreground"}`}
                >
                  {booking.status === BookingStatus.cancelled
                    ? "Cancelled"
                    : (statusSteps.find((s) => s.key === booking.status)
                        ?.label ?? booking.status)}
                </p>
                <p className="text-muted-foreground text-xs">
                  {booking.status === BookingStatus.cancelled
                    ? "Your ride was cancelled"
                    : statusSteps.find((s) => s.key === booking.status)?.desc}
                </p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Progress Steps */}
        {booking.status !== BookingStatus.cancelled && (
          <div className="bg-card rounded-2xl border border-border p-4">
            <h2 className="font-display font-extrabold text-sm text-muted-foreground uppercase tracking-wider mb-4">
              Ride Progress
            </h2>
            <div className="space-y-3">
              {statusSteps.map((step, index) => {
                const isCompleted = index <= currentStatusIdx;
                const isCurrent = index === currentStatusIdx;
                return (
                  <div key={step.key} className="flex items-center gap-3">
                    <div className="flex flex-col items-center">
                      <motion.div
                        animate={isCurrent ? { scale: [1, 1.1, 1] } : {}}
                        transition={{
                          repeat: Number.POSITIVE_INFINITY,
                          duration: 2,
                        }}
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm transition-all duration-500 ${
                          isCompleted
                            ? isCurrent
                              ? "bg-primary text-primary-foreground glow-primary"
                              : "bg-primary/30 text-primary"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {isCompleted && !isCurrent ? (
                          <CheckCircle2 size={16} />
                        ) : (
                          step.icon
                        )}
                      </motion.div>
                      {index < statusSteps.length - 1 && (
                        <div
                          className={`w-px h-4 mt-1 transition-all duration-500 ${isCompleted ? "bg-primary/50" : "bg-border"}`}
                        />
                      )}
                    </div>
                    <div
                      className={`pb-1 transition-all duration-300 ${isCurrent ? "opacity-100" : isCompleted ? "opacity-70" : "opacity-30"}`}
                    >
                      <p
                        className={`text-sm font-bold ${isCurrent ? "text-primary" : "text-foreground"}`}
                      >
                        {step.label}
                      </p>
                      {isCurrent && (
                        <p className="text-muted-foreground text-xs">
                          {step.desc}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Trip Details */}
        <div className="bg-card rounded-2xl border border-border p-4 space-y-3">
          <h2 className="font-display font-extrabold text-sm text-muted-foreground uppercase tracking-wider">
            Trip Details
          </h2>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-3 h-3 rounded-full bg-primary mt-1 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground font-semibold">
                  PICKUP
                </p>
                <p className="text-foreground font-semibold text-sm">
                  {booking.pickupLocation}
                </p>
              </div>
            </div>
            <div className="w-px h-3 bg-border ml-1.5" />
            <div className="flex items-start gap-3">
              <div className="w-3 h-3 rounded-sm bg-destructive mt-1 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground font-semibold">
                  DROP
                </p>
                <p className="text-foreground font-semibold text-sm">
                  {booking.dropLocation}
                </p>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-border">
            <div className="flex items-center gap-1 text-muted-foreground text-xs">
              <IndianRupee size={12} />
              <span className="font-semibold">Est. Fare</span>
            </div>
            <div className="flex items-center gap-0.5 font-display font-extrabold text-primary">
              <IndianRupee size={14} />
              <span>{Math.round(booking.estimatedFare)}</span>
            </div>
          </div>
        </div>

        {/* Driver Info */}
        <AnimatePresence>
          {booking.driver && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card rounded-2xl border border-primary/20 p-4"
            >
              <h2 className="font-display font-extrabold text-sm text-muted-foreground uppercase tracking-wider mb-3">
                Your Driver
              </h2>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center text-2xl">
                  👨‍✈️
                </div>
                <div className="flex-1">
                  <p className="font-display font-extrabold text-foreground">
                    {booking.driver.name}
                  </p>
                  <div className="flex items-center gap-1 text-sm">
                    <Star
                      size={12}
                      className="fill-yellow-400 text-yellow-400"
                    />
                    <span className="font-bold text-yellow-400">
                      {booking.driver.rating.toFixed(1)}
                    </span>
                    <span className="text-muted-foreground">•</span>
                    <span className="text-muted-foreground text-xs">
                      {booking.driver.vehicleNumber}
                    </span>
                  </div>
                </div>
                <div className="text-3xl">
                  {rideTypeEmoji[booking.driver.vehicleType] ?? "🚗"}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Cancel Button */}
        {canCancel && (
          <Button
            variant="outline"
            onClick={handleCancel}
            disabled={cancelBooking.isPending}
            className="w-full h-12 rounded-2xl font-bold border-destructive/40 text-destructive hover:bg-destructive/10"
          >
            {cancelBooking.isPending ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <XCircle size={18} className="mr-2" /> Cancel Ride
              </>
            )}
          </Button>
        )}

        {/* Book Another */}
        {(booking.status === BookingStatus.completed ||
          booking.status === BookingStatus.cancelled) && (
          <Link to="/book">
            <Button className="w-full h-12 rounded-2xl font-bold bg-primary text-primary-foreground glow-primary">
              Book Another Ride
            </Button>
          </Link>
        )}
      </div>
    </motion.div>
  );
}
