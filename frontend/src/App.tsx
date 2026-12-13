// import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
// import { Navbar } from "./components/Navbar";
// import { AuthProvider } from "./context/AuthContext";
// import { AuthPage } from "./pages/AuthPage";
// import { CreateEventPage } from "./pages/CreateEventPage";
// import { EventDetailPage } from "./pages/EventDetailPage";
// import { EventsCatalogPage } from "./pages/EventsCatalogPage";
// import { LandingPage } from "./pages/LandingPage";
// import { MyBookingsPage } from "./pages/MyBookingsPage";

// export function App() {
//   return (
//     <AuthProvider>
//       <BrowserRouter>
//         <div className="min-h-screen bg-cream text-espresso">
//           <Navbar />
//           <Routes>
//             <Route path="/" element={<LandingPage />} />
//             <Route path="/events" element={<EventsCatalogPage />} />
//             <Route path="/events/:id" element={<EventDetailPage />} />
//             <Route path="/bookings/me" element={<MyBookingsPage />} />
//             <Route path="/login" element={<AuthPage initialMode="login" />} />
//             <Route
//               path="/register"
//               element={<AuthPage initialMode="register" />}
//             />
//             <Route path="/admin/events/new" element={<CreateEventPage />} />
//             <Route path="*" element={<Navigate to="/" replace />} />
//           </Routes>
//         </div>
//       </BrowserRouter>
//     </AuthProvider>
//   );
// }

// export default App;

import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Navbar } from "./components/Navbar";
import { AuthProvider } from "./context/AuthContext";
import { AdminBookingsPage } from "./pages/AdminBookingsPage";
import { AdminDashboardPage } from "./pages/AdminDashboardPage";
import { AuthPage } from "./pages/AuthPage";
import { CreateEventPage } from "./pages/CreateEventPage";
import { EventDetailPage } from "./pages/EventDetailPage";
import { EventsCatalogPage } from "./pages/EventsCatalogPage";
import { LandingPage } from "./pages/LandingPage";
import { MyBookingsPage } from "./pages/MyBookingsPage";

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-cream text-espresso">
          <Navbar />
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/events" element={<EventsCatalogPage />} />
            <Route path="/events/:id" element={<EventDetailPage />} />
            <Route path="/bookings/me" element={<MyBookingsPage />} />
            <Route path="/login" element={<AuthPage initialMode="login" />} />
            <Route
              path="/register"
              element={<AuthPage initialMode="register" />}
            />
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
            <Route path="/admin/bookings" element={<AdminBookingsPage />} />
            <Route path="/admin/events/new" element={<CreateEventPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;