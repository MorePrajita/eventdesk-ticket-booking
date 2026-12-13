// import { Link, NavLink, useNavigate } from "react-router-dom";
// import { Ticket } from "lucide-react";
// import { useAuth } from "../context/AuthContext";

// export function Navbar() {
//   const { user, logout } = useAuth();
//   const navigate = useNavigate();

//   const handleLogout = () => {
//     logout();
//     navigate("/");
//   };

//   const navLinkClass = ({ isActive }: { isActive: boolean }) =>
//     `text-sm font-medium pb-1 transition-colors ${
//       isActive
//         ? "text-espresso border-b-2 border-espresso"
//         : "text-espresso/80 hover:text-espresso"
//     }`;

//   return (
//     <header className="w-full bg-cream border-b border-espresso/10">
//       <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
//         <Link to="/" className="flex items-center gap-2.5 text-espresso">
//           <span className="w-8 h-8 rounded-lg bg-espresso text-cream flex items-center justify-center">
//             <Ticket className="w-4 h-4" />
//           </span>
//           <span className="text-lg font-bold tracking-tight">EventDesk</span>
//         </Link>

//         <nav className="flex items-center gap-6">
//           <NavLink to="/events" className={navLinkClass}>
//             Events
//           </NavLink>

//           {!user && (
//             <>
//               <NavLink to="/login" className={navLinkClass}>
//                 Sign In
//               </NavLink>
//               <Link
//                 to="/register"
//                 className="px-4 py-2 rounded-lg bg-terracotta text-cream text-sm font-medium hover:opacity-95 transition-opacity"
//               >
//                 Get Started
//               </Link>
//             </>
//           )}

//           {user?.role === "USER" && (
//             <>
//               <NavLink to="/bookings/me" className={navLinkClass}>
//                 My Bookings
//               </NavLink>
//               <button
//                 type="button"
//                 onClick={handleLogout}
//                 className="text-sm font-medium text-espresso/80 hover:text-espresso cursor-pointer"
//               >
//                 Logout
//               </button>
//             </>
//           )}

//           {user?.role === "ADMIN" && (
//             <>
//               <NavLink to="/bookings/me" className={navLinkClass}>
//                 My Bookings
//               </NavLink>
//               <Link
//                 to="/admin/events/new"
//                 className="px-3.5 py-1.5 rounded-lg bg-terracotta text-cream text-sm font-medium hover:opacity-95 transition-opacity"
//               >
//                 + Create Event
//               </Link>
//               <button
//                 type="button"
//                 onClick={handleLogout}
//                 className="text-sm font-medium text-espresso/80 hover:text-espresso cursor-pointer"
//               >
//                 Logout
//               </button>
//             </>
//           )}
//         </nav>
//       </div>
//     </header>
//   );
// }

import { Link, NavLink, useNavigate } from "react-router-dom";
import { Ticket } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium pb-1 transition-colors ${
      isActive
        ? "text-espresso border-b-2 border-espresso"
        : "text-espresso/80 hover:text-espresso"
    }`;

  return (
    <header className="w-full bg-cream border-b border-espresso/10">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 text-espresso">
          <span className="w-8 h-8 rounded-lg bg-espresso text-cream flex items-center justify-center">
            <Ticket className="w-4 h-4" />
          </span>
          <span className="text-lg font-bold tracking-tight">EventDesk</span>
        </Link>

        <nav className="flex items-center gap-6">
          <NavLink to="/events" className={navLinkClass}>
            Events
          </NavLink>

          {!user && (
            <>
              <NavLink to="/login" className={navLinkClass}>
                Sign In
              </NavLink>
              <Link
                to="/register"
                className="px-4 py-2 rounded-lg bg-terracotta text-cream text-sm font-medium hover:opacity-95 transition-opacity"
              >
                Get Started
              </Link>
            </>
          )}

          {user?.role === "USER" && (
            <>
              <NavLink to="/bookings/me" className={navLinkClass}>
                My Bookings
              </NavLink>
              <button
                type="button"
                onClick={handleLogout}
                className="text-sm font-medium text-espresso/80 hover:text-espresso cursor-pointer"
              >
                Logout
              </button>
            </>
          )}

          {user?.role === "ADMIN" && (
            <>
              <NavLink to="/bookings/me" className={navLinkClass}>
                My Bookings
              </NavLink>
              <NavLink to="/admin/dashboard" className={navLinkClass}>
                Dashboard
              </NavLink>
              <NavLink to="/admin/bookings" className={navLinkClass}>
                All Bookings
              </NavLink>
              <Link
                to="/admin/events/new"
                className="px-3.5 py-1.5 rounded-lg bg-terracotta text-cream text-sm font-medium hover:opacity-95 transition-opacity"
              >
                + Create Event
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="text-sm font-medium text-espresso/80 hover:text-espresso cursor-pointer"
              >
                Logout
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}