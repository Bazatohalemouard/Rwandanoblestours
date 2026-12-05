import { lazy, Suspense } from "react";
import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { HomePage } from "./pages/HomePage";
import { LocationsPage } from "./pages/LocationsPage";
import { TripsPage } from "./pages/TripsPage";
import { AboutPage } from "./pages/AboutPage";
import { ContactPage } from "./pages/ContactPage";
import { TripDetailsPage } from "./pages/TripDetailsPage";
import ServicesPage from "./pages/ServicesPage";
import ServiceDetailPage from "./pages/ServiceDetailPage";
import TrackBookingPage from "./pages/TrackBookingPage";
import PhotoCreditsPage from "./pages/PhotoCreditsPage";
import PageTracking from "./utils/PageTracking";
import { trackEvent } from "./utils/analytics";
import { AdminAuthProvider } from "./admin/AuthContext";
import { AdminGate } from "./admin/AdminGate";
import { ErrorBoundary } from "./components/ErrorBoundary";

const AdminLayout = lazy(() => import("./admin/AdminLayout"));
const AdminLoginPage = lazy(() => import("./admin/pages/LoginPage"));
const AdminForgotPasswordPage = lazy(() => import("./admin/pages/ForgotPasswordPage"));
const AdminResetPasswordPage = lazy(() => import("./admin/pages/ResetPasswordPage"));
const AdminDashboardPage = lazy(() => import("./admin/pages/DashboardPage"));
const AdminListingsPage = lazy(() => import("./admin/pages/ListingsPage"));
const AdminBookingsPage = lazy(() => import("./admin/pages/BookingsPage"));
const AdminMessagesPage = lazy(() => import("./admin/pages/MessagesPage"));
const AdminSettingsPage = lazy(() => import("./admin/pages/SettingsPage"));

function AdminFallback() {
  return (
    <div className="grid min-h-screen place-items-center bg-[#FAF7F2]">
      <span className="h-9 w-9 animate-spin rounded-full border-2 border-[#EDE8DF] border-t-[#C8922A]" />
    </div>
  );
}

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const isAdmin = location.pathname.startsWith("/admin");

  const setPage = (page, payload = null, section = null) => {
    const routes = {
      home: "/",
      locations: "/locations",
      trips: "/trips",
      about: "/about",
      contact: "/contact",
      services: "/services",
      track: "/track",
    };

    trackEvent(
      "Navigation",
      `Clicked ${routes[page]} Link`,
      section ?? ""
    );

    if (payload) {
      navigate(routes[page], { state: { payload } });
    } else {
      navigate(routes[page]);
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Derive activePage from current URL for Navbar highlighting
  const getActivePage = () => {
    const path = location.pathname;
    if (path === "/") return "home";
    if (path.startsWith("/trips/")) return "trip-detail";
    if (path.startsWith("/services")) return "services";
    return path.replace("/", "") || "home";
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,700;0,900;1,700&family=Telma:wght@700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #FAF7F2; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes bounce {
          0%, 100% { transform: translateX(-50%) translateY(0); }
          50% { transform: translateX(-50%) translateY(8px); }
        }
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: flex !important; }
          .hide-on-small { display: none !important; }
        }
        @media (min-width: 769px) {
          .mobile-menu-btn { display: none !important; }
        }
      `}</style>

      {!isAdmin ? <Navbar activePage={getActivePage()} setPage={setPage} /> : null}
      <main>
        {!isAdmin ? <PageTracking /> : null}
        <AdminAuthProvider>
          <ErrorBoundary>
            <Suspense fallback={<AdminFallback />}>
              <Routes>
                <Route path="/" element={<HomePage setPage={setPage} />} />
                <Route path="/locations" element={<LocationsPage setPage={setPage} />} />
                <Route path="/trips" element={<TripsPage setPage={setPage} />} />
                <Route path="/trips/:tripId" element={<TripDetailsPage setPage={setPage} />} />
                <Route path="/about" element={<AboutPage setPage={setPage} />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/services" element={<ServicesPage setPage={setPage} />} />
                <Route path="/services/:slug" element={<ServiceDetailPage />} />
                <Route path="/track" element={<TrackBookingPage />} />
                <Route path="/credits" element={<PhotoCreditsPage />} />

                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route path="/admin/forgot-password" element={<AdminForgotPasswordPage />} />
                <Route path="/admin/reset-password" element={<AdminResetPasswordPage />} />
                <Route
                  path="/admin"
                  element={
                    <AdminGate>
                      <AdminLayout />
                    </AdminGate>
                  }
                >
                  <Route index element={<AdminDashboardPage />} />
                  <Route path="listings" element={<AdminListingsPage />} />
                  <Route path="bookings" element={<AdminBookingsPage />} />
                  <Route path="messages" element={<AdminMessagesPage />} />
                  <Route path="settings" element={<AdminSettingsPage />} />
                </Route>

                <Route path="*" element={<HomePage setPage={setPage} />} />
              </Routes>
            </Suspense>
          </ErrorBoundary>
        </AdminAuthProvider>
      </main>
      {!isAdmin ? <Footer setPage={setPage} /> : null}
    </>
  );
}
