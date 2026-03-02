import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Car,
  CheckCircle,
  Loader2,
  LogOut,
  MapPin,
} from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

const rideTypes = [
  {
    icon: "🏍️",
    name: "Bike",
    tagline: "Fastest & Cheapest",
    desc: "Zip through traffic",
    color: "from-orange-500/20 to-amber-500/10",
    border: "border-orange-500/30",
    badge: "Most Popular",
    route: "/book?type=bike",
  },
  {
    icon: "🛺",
    name: "Auto",
    tagline: "Budget Friendly",
    desc: "Comfortable & affordable",
    color: "from-yellow-500/20 to-amber-400/10",
    border: "border-yellow-500/30",
    badge: "Best Value",
    route: "/book?type=auto",
  },
  {
    icon: "🚕",
    name: "Cab",
    tagline: "Premium Comfort",
    desc: "AC sedan for all weather",
    color: "from-amber-400/20 to-orange-600/10",
    border: "border-amber-400/30",
    badge: "Premium",
    route: "/book?type=cab",
  },
];

const steps = [
  {
    icon: <MapPin className="w-6 h-6 text-primary" />,
    title: "Enter Location",
    desc: "Share your pickup & destination",
    num: "01",
  },
  {
    icon: <span className="text-2xl leading-none">🏍️</span>,
    title: "Choose Ride",
    desc: "Pick bike, auto, or cab",
    num: "02",
  },
  {
    icon: <CheckCircle className="w-6 h-6 text-primary" />,
    title: "Reach Destination",
    desc: "Sit back & enjoy the ride",
    num: "03",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12, delayChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" as const },
  },
};

export default function HomePage() {
  const { identity, login, clear, isLoggingIn, isInitializing } =
    useInternetIdentity();
  const isLoggedIn = !!identity;

  return (
    <div className="min-h-screen bg-background pb-nav">
      {/* Header */}
      <header className="sticky top-0 z-40 flex items-center justify-between px-5 py-3 glass-card border-b border-border">
        <div className="flex items-center gap-2">
          <span className="text-2xl">⚡</span>
          <span className="font-display font-extrabold text-xl text-gradient-orange">
            RapidoRide
          </span>
        </div>
        {isInitializing ? (
          <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
        ) : isLoggedIn ? (
          <button
            type="button"
            onClick={clear}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <LogOut size={16} />
            Logout
          </button>
        ) : (
          <Button
            size="sm"
            onClick={login}
            disabled={isLoggingIn}
            className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold rounded-xl glow-primary"
          >
            {isLoggingIn ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              "Login"
            )}
          </Button>
        )}
      </header>

      {/* Hero */}
      <motion.section
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative px-5 pt-8 pb-6 overflow-hidden"
      >
        {/* Background glow blob */}
        <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-48 h-48 rounded-full bg-accent/5 blur-2xl pointer-events-none" />

        <motion.div variants={itemVariants} className="relative z-10">
          <div className="inline-flex items-center gap-2 bg-primary/15 text-primary text-xs font-bold px-3 py-1 rounded-full mb-4 border border-primary/20">
            <span>⚡</span> India's Fastest Ride Booking
          </div>
          <h1 className="font-display text-4xl font-extrabold leading-tight mb-3">
            Your Ride, <span className="text-gradient-orange">Your Way</span>
          </h1>
          <p className="text-muted-foreground text-base leading-relaxed mb-6">
            Book a bike, auto, or cab in seconds. Fast, affordable, and reliable
            rides across the city.
          </p>

          {isLoggedIn ? (
            <Link to="/book">
              <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-bold text-base h-13 rounded-2xl glow-primary flex items-center justify-center gap-2">
                Book a Ride <ArrowRight size={18} />
              </Button>
            </Link>
          ) : (
            <Button
              onClick={login}
              disabled={isLoggingIn}
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-bold text-base h-13 rounded-2xl glow-primary flex items-center justify-center gap-2"
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" /> Logging in...
                </>
              ) : (
                <>
                  Get Started <ArrowRight size={18} />
                </>
              )}
            </Button>
          )}
        </motion.div>

        {/* Hero Image */}
        <motion.div
          variants={itemVariants}
          className="mt-6 relative rounded-2xl overflow-hidden"
        >
          <img
            src="/assets/generated/hero-ride.dim_800x400.png"
            alt="RapidoRide — city rides"
            className="w-full h-44 object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent" />
          {/* Floating stats */}
          <div className="absolute bottom-3 left-3 right-3 flex gap-2">
            {[
              { label: "Rides/day", value: "2M+" },
              { label: "Cities", value: "100+" },
              { label: "Drivers", value: "500K+" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="flex-1 glass-card rounded-xl px-2 py-1.5 text-center"
              >
                <div className="font-display font-extrabold text-primary text-sm">
                  {stat.value}
                </div>
                <div className="text-muted-foreground text-[9px] font-semibold uppercase tracking-wider">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </motion.section>

      {/* Ride Types */}
      <motion.section
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-50px" }}
        className="px-5 py-6"
      >
        <motion.h2
          variants={itemVariants}
          className="font-display font-extrabold text-xl mb-4"
        >
          Choose Your Ride
        </motion.h2>
        <div className="space-y-3">
          {rideTypes.map((ride) => (
            <motion.div key={ride.name} variants={itemVariants}>
              <Link to={isLoggedIn ? "/book" : "/"}>
                <motion.div
                  whileTap={{ scale: 0.97 }}
                  whileHover={{ scale: 1.01 }}
                  onClick={!isLoggedIn ? login : undefined}
                  className={`relative flex items-center gap-4 p-4 rounded-2xl border ${ride.border} bg-gradient-to-r ${ride.color} cursor-pointer transition-all duration-200`}
                >
                  <div className="text-4xl">{ride.icon}</div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="font-display font-extrabold text-lg text-foreground">
                        {ride.name}
                      </span>
                      <span className="text-[10px] font-bold bg-primary/20 text-primary px-2 py-0.5 rounded-full border border-primary/20">
                        {ride.badge}
                      </span>
                    </div>
                    <p className="text-muted-foreground text-sm">
                      {ride.tagline}
                    </p>
                    <p className="text-muted-foreground/60 text-xs mt-0.5">
                      {ride.desc}
                    </p>
                  </div>
                  <ArrowRight size={18} className="text-muted-foreground" />
                </motion.div>
              </Link>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* How It Works */}
      <motion.section
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-50px" }}
        className="px-5 py-6"
      >
        <motion.h2
          variants={itemVariants}
          className="font-display font-extrabold text-xl mb-2"
        >
          How It Works
        </motion.h2>
        <motion.p
          variants={itemVariants}
          className="text-muted-foreground text-sm mb-5"
        >
          Get your ride in 3 simple steps
        </motion.p>
        <div className="space-y-4">
          {steps.map((step, index) => (
            <motion.div
              key={step.num}
              variants={itemVariants}
              className="flex items-start gap-4"
            >
              <div className="flex flex-col items-center">
                <div className="w-11 h-11 rounded-2xl bg-card border border-border flex items-center justify-center shrink-0">
                  {step.icon}
                </div>
                {index < steps.length - 1 && (
                  <div className="w-px h-6 bg-gradient-to-b from-border to-transparent mt-2" />
                )}
              </div>
              <div className="pt-1.5">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="font-display font-extrabold text-foreground">
                    {step.title}
                  </span>
                  <span className="text-[10px] font-bold text-muted-foreground/50">
                    {step.num}
                  </span>
                </div>
                <p className="text-muted-foreground text-sm">{step.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Footer */}
      <footer className="px-5 py-6 text-center border-t border-border mt-4">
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
      </footer>
    </div>
  );
}
