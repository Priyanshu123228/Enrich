import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Scissors,
  Phone,
  MessageCircle,
  Menu,
  X,
  Calendar,
  User,
  LogOut,
  Shield,
  Users,
  CalendarCheck,
  ChevronDown,
  LayoutDashboard,
  Sparkles,
  MessageSquare,
  UserCheck,
  Tag,
  Camera,
  Gift,
  Star,
  Share2,
  ExternalLink
} from 'lucide-react';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const userDropdownRef = useRef(null);
  const location = useLocation();

  // Automatically close dropdown on route change
  useEffect(() => {
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  // Close dropdown when clicking anywhere outside or pressing Escape
  useEffect(() => {
    if (!userDropdownOpen) return;

    const handleClickOutside = (event) => {
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target)) {
        setUserDropdownOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setUserDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [userDropdownOpen]);

  const { user, isAuthenticated, logout } = useAuth();

  const handleNavClick = (path) => {
    setMobileMenuOpen(false);
    const targetPath = typeof path === 'string' ? path : '';
    if (!targetPath.includes('#')) {
      try {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      } catch {
        window.scrollTo(0, 0);
      }
    }
  };
  const navigate = useNavigate();

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Services', path: '/services' },
    { name: 'Bridal', path: '/bridal' },
    { name: 'Cosmetics', path: '/cosmetics' },
    { name: 'Gallery', path: '/gallery' },
    { name: 'About', path: '/about' },
    { name: 'Contact', path: '/contact' }
  ];

  const adminMenuLinks = [
    { name: 'Admin Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'Appointments Manager', path: '/admin/appointments', icon: CalendarCheck },
    { name: 'Cosmetics Inventory', path: '/admin/products', icon: Sparkles },
    { name: 'Customer Inquiries', path: '/admin/inquiries', icon: MessageSquare },
    { name: 'Customers Roster', path: '/admin/customers', icon: UserCheck },
    { name: 'Services Menu', path: '/admin/services', icon: Scissors },
    { name: 'Service Categories', path: '/admin/categories', icon: Tag },
    { name: 'Media Gallery', path: '/admin/gallery', icon: Camera },
    { name: 'Reviews Moderation', path: '/admin/reviews', icon: Star },
    { name: 'Social Channels', path: '/admin/social-media', icon: Share2 }
  ];

  const handleLogout = () => {
    logout();
    setUserDropdownOpen(false);
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 bg-[#F8F4ED]/95 backdrop-blur-md border-b border-[#C6A76A]/25 transition-all duration-300">

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 md:h-[72px] items-center gap-2">
          
          {/* Logo Brand */}
          <div className="flex-shrink-0 flex items-center">
            <Link to="/" className="flex items-center space-x-2.5 group cursor-pointer" onClick={handleNavClick}>
              <div className="w-9 h-9 md:w-10 md:h-10 rounded-xl md:rounded-2xl bg-[#900C3F] text-white flex items-center justify-center shadow-sm shadow-[#900C3F]/20 group-hover:scale-105 transition-transform duration-300 shrink-0">
                <Scissors className="w-4.5 h-4.5 md:w-5 md:h-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-serif text-lg sm:text-xl font-bold tracking-tight text-[#1C1917] group-hover:text-[#900C3F] transition-colors leading-tight">
                  Enrich
                </span>
                <span className="text-[11px] tracking-wide text-stone-600 font-medium -mt-0.5 whitespace-nowrap">
                  Beauty &amp; Cosmetics · Sikar
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex lg:space-x-0.5 xl:space-x-1 items-center">
            {navLinks.map((link) => (
              <NavLink
                key={link.name}
                to={link.path}
                onClick={() => handleNavClick(link.path)}
                className={({ isActive }) =>
                  `px-2.5 xl:px-3.5 py-2 rounded-full text-xs font-semibold tracking-wide transition-all duration-200 whitespace-nowrap ${
                    isActive
                      ? 'bg-[#900C3F]/10 text-[#900C3F] font-bold border border-[#900C3F]/25 shadow-2xs'
                      : 'text-[#1C1917]/75 hover:text-[#900C3F] hover:bg-white/70'
                  }`
                }
              >
                {link.name}
              </NavLink>
            ))}
          </div>

          {/* Right Action CTA & User Menu */}
          <div className="hidden lg:flex items-center gap-2 xl:gap-3 shrink-0">
            {isAuthenticated ? (
              <div className="relative" ref={userDropdownRef}>
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center space-x-2 px-3.5 py-2 rounded-full border border-stone-200 bg-white hover:bg-stone-50 text-stone-800 text-xs font-semibold transition-all shadow-2xs cursor-pointer"
                >
                  <div className="w-6 h-6 rounded-full bg-rose-100 text-rose-800 flex items-center justify-center text-xs font-bold">
                    {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <span className="max-w-[110px] truncate">{user?.name || 'Account'}</span>
                  {user?.role === 'admin' && (
                    <span className="text-xs text-stone-500 font-medium ml-0.5">
                      (Admin)
                    </span>
                  )}
                  <ChevronDown className="w-3.5 h-3.5 text-stone-400" />
                </button>

                {/* Dropdown Menu */}
                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-72 max-h-[85vh] overflow-y-auto bg-white rounded-2xl shadow-xl border border-stone-200 p-2 space-y-1 animate-in fade-in slide-in-from-top-2 duration-150 z-50">
                    {/* User Header */}
                    <div className="px-3.5 py-2.5 border-b border-stone-100">
                      <p className="text-xs font-bold text-stone-900 truncate">{user?.name}</p>
                      <p className="text-xs text-stone-500 truncate">{user?.email}</p>
                      {user?.role === 'admin' && (
                        <span className="inline-block mt-1 px-2 py-0.5 rounded text-xs font-bold bg-rose-100 text-rose-800">
                          Verified Administrator
                        </span>
                      )}
                    </div>

                    {/* Customer Personal Links */}
                    <div className="py-1">
                      <Link
                        to="/dashboard"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center px-3.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 hover:text-stone-900 rounded-xl transition-colors"
                      >
                        <Calendar className="w-4 h-4 mr-2.5 text-stone-400" />
                        Customer Dashboard
                      </Link>

                      <Link
                        to="/dashboard?tab=upcoming"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center px-3.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 hover:text-stone-900 rounded-xl transition-colors"
                      >
                        <CalendarCheck className="w-4 h-4 mr-2.5 text-stone-400" />
                        My Appointments
                      </Link>

                      <Link
                        to="/dashboard?tab=favorites"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center px-3.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 hover:text-stone-900 rounded-xl transition-colors"
                      >
                        <Scissors className="w-4 h-4 mr-2.5 text-stone-400" />
                        Saved Favorites
                      </Link>

                      <Link
                        to="/dashboard?tab=profile"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center px-3.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 hover:text-stone-900 rounded-xl transition-colors"
                      >
                        <User className="w-4 h-4 mr-2.5 text-stone-400" />
                        Profile & Account
                      </Link>
                    </div>

                    {/* Complete Admin Console Suite */}
                    {user?.role === 'admin' && (
                      <div className="border-t border-stone-100 my-1 pt-2">
                        <div className="px-3.5 py-1 text-xs font-bold text-rose-800 uppercase tracking-wider flex items-center justify-between">
                          <span className="flex items-center gap-1.5">
                            <Shield className="w-3.5 h-3.5 text-rose-600" />
                            Admin Console
                          </span>
                          <Link
                            to="/admin"
                            onClick={() => setUserDropdownOpen(false)}
                            className="text-xs font-bold text-stone-600 hover:text-stone-900 hover:underline flex items-center gap-0.5"
                          >
                            Full Suite →
                          </Link>
                        </div>

                        <div className="space-y-0.5 mt-1">
                          {adminMenuLinks.map((item) => {
                            const IconComponent = item.icon;
                            return (
                              <Link
                                key={item.path}
                                to={item.path}
                                onClick={() => setUserDropdownOpen(false)}
                                className="flex items-center px-3.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 hover:text-stone-900 rounded-xl transition-colors"
                              >
                                <IconComponent className="w-3.5 h-3.5 mr-2.5 text-stone-500 shrink-0" />
                                <span className="truncate">{item.name}</span>
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="border-t border-stone-100 mt-1 pt-1">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center px-3.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                      >
                        <LogOut className="w-4 h-4 mr-2" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center px-4 py-2.5 rounded-full text-xs font-bold text-stone-700 hover:text-rose-800 hover:bg-stone-50 border border-stone-200/80 transition-all shadow-2xs"
              >
                <User className="w-4 h-4 mr-1.5 text-rose-700" />
                Sign In
              </Link>
            )}

            <a
              href="https://wa.me/919667900313?text=Hi%20Enrich%20Salon,%20I%20would%20like%20to%20book%20an%20appointment."
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-3.5 xl:px-5 py-2.5 rounded-xl whitespace-nowrap shadow-sm inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 transition-colors cursor-pointer"
              title="Book Appointment on WhatsApp"
            >
              <MessageCircle className="w-4 h-4 fill-current shrink-0" />
              <span>Book on WhatsApp</span>
            </a>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex lg:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#1C1917] hover:text-[#900C3F] hover:bg-white/80 focus:outline-none transition-colors cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#F8F4ED] border-b border-[#C6A76A]/30 px-4 pt-3 pb-6 space-y-4 shadow-lg animate-in slide-in-from-top-2 max-h-[80vh] overflow-y-auto">
          <div className="flex flex-col space-y-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.name}
                to={link.path}
                onClick={() => handleNavClick(link.path)}
                className={({ isActive }) =>
                  `min-h-[44px] flex items-center px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#900C3F]/10 text-[#900C3F] font-bold border border-[#900C3F]/25'
                      : 'text-[#1C1917]/80 hover:bg-white hover:text-[#900C3F]'
                  }`
                }
              >
                {link.name}
              </NavLink>
            ))}
          </div>

          <div className="pt-4 border-t border-stone-100 flex flex-col space-y-2.5">
            {isAuthenticated ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={handleNavClick}
                  className="w-full text-center py-3 px-4 rounded-2xl bg-rose-50 text-rose-800 font-bold text-xs"
                >
                  Customer Dashboard
                </Link>

                <Link
                  to="/dashboard?tab=upcoming"
                  onClick={handleNavClick}
                  className="w-full text-center py-2.5 px-4 rounded-2xl border border-stone-200 text-stone-700 font-semibold hover:bg-stone-50 text-xs"
                >
                  My Appointments
                </Link>

                <Link
                  to="/dashboard?tab=favorites"
                  onClick={handleNavClick}
                  className="w-full text-center py-2.5 px-4 rounded-2xl border border-stone-200 text-stone-700 font-semibold hover:bg-stone-50 text-xs"
                >
                  Saved Favorites
                </Link>

                <Link
                  to="/dashboard?tab=profile"
                  onClick={handleNavClick}
                  className="w-full text-center py-2.5 px-4 rounded-2xl border border-stone-300 text-stone-700 font-semibold hover:bg-stone-50 text-xs"
                >
                  Profile Settings ({user?.name})
                </Link>

                {user?.role === 'admin' && (
                  <div className="pt-3 border-t border-stone-200 space-y-2">
                    <div className="px-2 text-xs font-bold uppercase tracking-wider text-rose-800 flex items-center gap-1">
                      <Shield className="w-3.5 h-3.5" />
                      Admin Management Console
                    </div>
                    <div className="grid grid-cols-1 gap-1.5">
                      {adminMenuLinks.map((item) => {
                        const IconComponent = item.icon;
                        return (
                          <Link
                            key={item.path}
                            to={item.path}
                            onClick={handleNavClick}
                            className="flex items-center px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold"
                          >
                            <IconComponent className="w-3.5 h-3.5 mr-2 text-stone-600" />
                            {item.name}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}

                <button
                  onClick={() => {
                    handleLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-center py-3 px-4 rounded-2xl bg-stone-100 text-rose-700 font-bold hover:bg-rose-50 text-xs cursor-pointer"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={handleNavClick}
                className="w-full text-center py-3 px-4 rounded-2xl border border-stone-300 text-stone-800 font-bold text-xs"
              >
                Sign In / Register
              </Link>
            )}

            <div className="grid grid-cols-2 gap-2 pt-1">
              <a
                href="https://wa.me/919667900313?text=Namaste%20Enrich%20Salon!%20Mujhe%20appointment%20book%20karna%20hai."
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleNavClick}
                className="w-full inline-flex items-center justify-center gap-1.5 py-3 px-3 rounded-2xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-900/15"
              >
                <MessageCircle className="w-4 h-4 fill-current shrink-0" />
                <span className="truncate">WhatsApp</span>
              </a>

              <a
                href="tel:+919667900313"
                onClick={handleNavClick}
                className="w-full inline-flex items-center justify-center gap-1.5 py-3 px-3 rounded-2xl text-xs font-bold text-white bg-stone-900 hover:bg-stone-800 shadow-md"
              >
                <Phone className="w-4 h-4 text-rose-300 shrink-0" />
                <span className="truncate">Call Salon</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
