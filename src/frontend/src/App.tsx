import { Toaster } from "@/components/ui/sonner";
import {
  Link,
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
  useNavigate,
} from "@tanstack/react-router";
import { Clock, Home, PlusCircle, User } from "lucide-react";
import BottomNav from "./components/BottomNav";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import BookPage from "./pages/BookPage";
import HistoryPage from "./pages/HistoryPage";
import HomePage from "./pages/HomePage";
import ProfilePage from "./pages/ProfilePage";
import TrackPage from "./pages/TrackPage";

// ─── Root Layout ─────────────────────────────────────────────────────────────

function RootLayout() {
  const { identity } = useInternetIdentity();

  return (
    <div className="min-h-screen bg-background font-body">
      <Outlet />
      {identity && <BottomNav />}
      <Toaster position="top-center" richColors />
    </div>
  );
}

// ─── Route Tree ──────────────────────────────────────────────────────────────

const rootRoute = createRootRoute({ component: RootLayout });

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
});

const bookRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/book",
  component: BookPage,
});

const trackRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/track/$bookingId",
  component: TrackPage,
});

const historyRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/history",
  component: HistoryPage,
});

const profileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/profile",
  component: ProfilePage,
});

const routeTree = rootRoute.addChildren([
  homeRoute,
  bookRoute,
  trackRoute,
  historyRoute,
  profileRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
