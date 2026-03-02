import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNavigate } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ChevronLeft,
  IndianRupee,
  Loader2,
  MapPin,
  Navigation,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useCreateBooking,
  useCreateUserProfile,
  useEstimateFare,
  useUserProfile,
} from "../hooks/useQueries";
import { RideType } from "../hooks/useQueries";

const rideOptions = [
  {
    type: RideType.bike,
    icon: "🏍️",
    name: "Bike",
    subtitle: "2 mins away",
    tagline: "Fastest",
    multiplier: 1,
  },
  {
    type: RideType.auto,
    icon: "🛺",
    name: "Auto",
    subtitle: "4 mins away",
    tagline: "Affordable",
    multiplier: 1.5,
  },
  {
    type: RideType.cab,
    icon: "🚕",
    name: "Cab",
    subtitle: "6 mins away",
    tagline: "Premium",
    multiplier: 2.2,
  },
];

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: "easeOut" as const },
  },
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

export default function BookPage() {
  const navigate = useNavigate();
  const { identity, login, isLoggingIn } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading } = useUserProfile();

  const [profileName, setProfileName] = useState("");
  const [pickup, setPickup] = useState("");
  const [drop, setDrop] = useState("");
  const [selectedRide, setSelectedRide] = useState<RideType>(RideType.bike);
  const [_estimatedFare, setEstimatedFare] = useState<number | null>(null);
  const [fares, setFares] = useState<Record<string, number>>({});

  const createProfile = useCreateUserProfile();
  const estimateFare = useEstimateFare();
  const createBooking = useCreateBooking();

  if (!identity) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 gap-6">
        <div className="text-5xl">🔐</div>
        <h2 className="font-display text-2xl font-extrabold text-center">
          Login to Book a Ride
        </h2>
        <p className="text-muted-foreground text-center text-sm">
          Securely log in with Internet Identity to book rides.
        </p>
        <Button
          onClick={login}
          disabled={isLoggingIn}
          className="w-full max-w-xs bg-primary text-primary-foreground font-bold rounded-2xl h-12 glow-primary"
        >
          {isLoggingIn ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            "Login to Continue"
          )}
        </Button>
      </div>
    );
  }

  if (profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Show profile creation form if no profile
  if (!userProfile) {
    return (
      <div className="min-h-screen flex flex-col p-6 pb-nav">
        <Link
          to="/"
          className="flex items-center gap-2 text-muted-foreground mb-8 w-fit"
        >
          <ChevronLeft size={20} />
          <span className="text-sm font-semibold">Back</span>
        </Link>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex-1 flex flex-col justify-center gap-6"
        >
          <div className="text-center">
            <div className="text-6xl mb-4">👋</div>
            <h2 className="font-display text-3xl font-extrabold mb-2">
              Welcome!
            </h2>
            <p className="text-muted-foreground text-sm">
              Let's set up your profile to get started
            </p>
          </div>
          <div className="space-y-3">
            <Label htmlFor="name" className="text-sm font-semibold">
              Your Name
            </Label>
            <Input
              id="name"
              placeholder="Enter your full name"
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
              className="h-12 rounded-xl bg-card border-border text-base"
              onKeyDown={(e) => {
                if (e.key === "Enter" && profileName.trim()) {
                  createProfile.mutate(profileName.trim(), {
                    onSuccess: () => toast.success("Profile created!"),
                    onError: () => toast.error("Failed to create profile"),
                  });
                }
              }}
            />
            <Button
              onClick={() =>
                createProfile.mutate(profileName.trim(), {
                  onSuccess: () => toast.success("Profile created! 🎉"),
                  onError: () => toast.error("Failed to create profile"),
                })
              }
              disabled={!profileName.trim() || createProfile.isPending}
              className="w-full bg-primary text-primary-foreground font-bold h-12 rounded-2xl glow-primary"
            >
              {createProfile.isPending ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  Get Started <ArrowRight size={18} />
                </>
              )}
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  const handleGetEstimate = async () => {
    if (!pickup.trim() || !drop.trim()) {
      toast.error("Enter pickup and drop locations");
      return;
    }
    try {
      const [bikeF, autoF, cabF] = await Promise.all([
        estimateFare.mutateAsync({
          rideType: RideType.bike,
          pickupLocation: pickup,
          dropLocation: drop,
        }),
        estimateFare.mutateAsync({
          rideType: RideType.auto,
          pickupLocation: pickup,
          dropLocation: drop,
        }),
        estimateFare.mutateAsync({
          rideType: RideType.cab,
          pickupLocation: pickup,
          dropLocation: drop,
        }),
      ]);
      const newFares = {
        [RideType.bike]: bikeF,
        [RideType.auto]: autoF,
        [RideType.cab]: cabF,
      };
      setFares(newFares);
      setEstimatedFare(newFares[selectedRide]);
      toast.success("Fare estimated!");
    } catch {
      toast.error("Failed to estimate fare");
    }
  };

  const handleBook = async () => {
    if (!pickup.trim() || !drop.trim()) {
      toast.error("Enter pickup and drop locations");
      return;
    }
    try {
      const bookingId = await createBooking.mutateAsync({
        pickupLocation: pickup,
        dropLocation: drop,
        rideType: selectedRide,
      });
      toast.success("Ride booked! 🚀");
      void navigate({
        to: "/track/$bookingId",
        params: { bookingId: bookingId.toString() },
      });
    } catch {
      toast.error("Failed to book ride");
    }
  };

  const currentFare = fares[selectedRide];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="min-h-screen pb-nav"
    >
      {/* Header */}
      <header className="sticky top-0 z-40 flex items-center gap-3 px-5 py-3 glass-card border-b border-border">
        <Link
          to="/"
          className="text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronLeft size={22} />
        </Link>
        <div>
          <h1 className="font-display font-extrabold text-lg leading-tight">
            Book a Ride
          </h1>
          <p className="text-muted-foreground text-xs">
            Hey {userProfile.name} 👋
          </p>
        </div>
      </header>

      <div className="px-5 py-5 space-y-5">
        {/* Location Inputs */}
        <motion.div
          variants={itemVariants}
          className="bg-card rounded-2xl border border-border overflow-hidden"
        >
          <div className="p-4 space-y-1">
            <div className="flex items-center gap-3 py-2">
              <div className="w-3 h-3 rounded-full bg-primary shrink-0" />
              <Input
                placeholder="Pickup location"
                value={pickup}
                onChange={(e) => setPickup(e.target.value)}
                className="border-0 bg-transparent p-0 h-auto text-base font-medium focus-visible:ring-0 placeholder:text-muted-foreground/50"
              />
            </div>
            <div className="flex items-center gap-3 pl-1">
              <div className="w-1 h-1 rounded-full bg-muted-foreground/30 ml-1" />
            </div>
            <div className="flex items-center gap-3 py-2">
              <div className="w-3 h-3 rounded-sm bg-destructive shrink-0" />
              <Input
                placeholder="Drop location"
                value={drop}
                onChange={(e) => setDrop(e.target.value)}
                className="border-0 bg-transparent p-0 h-auto text-base font-medium focus-visible:ring-0 placeholder:text-muted-foreground/50"
              />
            </div>
          </div>
        </motion.div>

        {/* Ride Type Selector */}
        <motion.div variants={itemVariants}>
          <h2 className="font-display font-extrabold text-sm text-muted-foreground uppercase tracking-wider mb-3">
            Select Ride Type
          </h2>
          <div className="space-y-2">
            {rideOptions.map((option) => {
              const isSelected = selectedRide === option.type;
              const fare = fares[option.type];
              return (
                <motion.button
                  key={option.type}
                  onClick={() => {
                    setSelectedRide(option.type);
                    if (fare) setEstimatedFare(fare);
                  }}
                  whileTap={{ scale: 0.97 }}
                  className={`w-full flex items-center gap-4 p-3.5 rounded-2xl border transition-all duration-200 ${
                    isSelected
                      ? "border-primary bg-primary/10 glow-primary"
                      : "border-border bg-card hover:border-primary/40"
                  }`}
                >
                  <div className="text-3xl">{option.icon}</div>
                  <div className="flex-1 text-left">
                    <div className="flex items-center gap-2">
                      <span className="font-display font-extrabold text-foreground">
                        {option.name}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                          isSelected
                            ? "bg-primary/20 text-primary"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {option.tagline}
                      </span>
                    </div>
                    <p className="text-muted-foreground text-xs">
                      {option.subtitle}
                    </p>
                  </div>
                  {fare !== undefined ? (
                    <div className="flex items-center gap-0.5 font-display font-extrabold text-primary">
                      <IndianRupee size={14} />
                      <span>{Math.round(fare)}</span>
                    </div>
                  ) : (
                    isSelected && <Zap size={16} className="text-primary" />
                  )}
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        {/* Fare Display */}
        <AnimatePresence>
          {currentFare !== undefined && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-primary/10 border border-primary/20 rounded-2xl p-4 flex items-center justify-between"
            >
              <div>
                <p className="text-muted-foreground text-xs font-semibold uppercase tracking-wider">
                  Estimated Fare
                </p>
                <div className="flex items-center gap-1 mt-1">
                  <IndianRupee size={18} className="text-primary" />
                  <span className="font-display font-extrabold text-2xl text-primary">
                    {Math.round(currentFare)}
                  </span>
                </div>
              </div>
              <div className="text-3xl">
                {rideOptions.find((r) => r.type === selectedRide)?.icon}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Action Buttons */}
        <motion.div variants={itemVariants} className="space-y-3">
          <Button
            onClick={handleGetEstimate}
            disabled={estimateFare.isPending || !pickup || !drop}
            variant="outline"
            className="w-full h-12 rounded-2xl font-bold border-primary/30 text-primary hover:bg-primary/10"
          >
            {estimateFare.isPending ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <Navigation size={18} className="mr-2" /> Get Estimate
              </>
            )}
          </Button>
          <Button
            onClick={handleBook}
            disabled={createBooking.isPending || !pickup || !drop}
            className="w-full h-12 rounded-2xl font-bold bg-primary text-primary-foreground hover:bg-primary/90 glow-primary"
          >
            {createBooking.isPending ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                Book Now <ArrowRight size={18} className="ml-2" />
              </>
            )}
          </Button>
        </motion.div>
      </div>
    </motion.div>
  );
}
