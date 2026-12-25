import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useFood } from '../../context/FoodContext';
import { Shield, Sparkles, LogOut, User as UserIcon, Bell, Check, Clock } from 'lucide-react';

const NavLink = ({ to, children, onClick }) => {
  const location = useLocation();
  const isActive = location.pathname === to;
  return (
    <Link to={to} className={`sb-link${isActive ? ' active' : ''}`} onClick={onClick}>
      {children}
    </Link>
  );
};

export default function Navbar() {
  const { user, role, isAdmin, logout } = useAuth();
  const { notifications, unreadNotificationsCount, markNotificationRead } = useFood();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const notifRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close notifications on click outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  const getUserInitials = () => {
    if (!user) return '';
    if (user.avatar) return user.avatar;
    const name = user.name || user.email || '';
    return name.slice(0, 2).toUpperCase();
  };

  const navLinks = [
    { to: '/about', label: 'About' },
    { to: '/how-it-works', label: 'How it works' },
    { to: '/faq', label: 'FAQ' },
    { to: '/contact', label: 'Contact' },
  ];

  return (
    <>
      <nav className={`sb-nav${scrolled ? ' scrolled' : ''}`}>
        <div className="sb-nav-inner">
          <Link to="/" className="sb-logo" onClick={closeMenu}>
            <div className="sb-logo-icon">🍲</div>
            <span className="sb-logo-text">Share<span>Bite</span></span>
          </Link>

          <div className="sb-links">
            {navLinks.map(({ to, label }) => (
              <NavLink key={to} to={to}>{label}</NavLink>
            ))}
          </div>

          <div className="sb-actions">
            {/* Notification Bell (for authenticated users) */}
            {user && (
              <div className="relative" ref={notifRef}>
                <button
                  onClick={() => setShowNotifications((prev) => !prev)}
                  className="relative p-2 rounded-xl text-gray-700 hover:text-emerald-800 hover:bg-emerald-50 transition border border-transparent hover:border-emerald-200"
                  title="Notifications"
                >
                  <Bell className="w-5 h-5 text-gray-600 hover:text-emerald-700" />
                  {unreadNotificationsCount > 0 && (
                    <span className="absolute top-1 right-1 bg-red-500 text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center animate-pulse">
                      {unreadNotificationsCount}
                    </span>
                  )}
                </button>

                {/* Notifications Dropdown Drawer */}
                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 md:w-96 bg-white rounded-2xl shadow-2xl border border-gray-200 py-3 z-50 overflow-hidden">
                    <div className="px-4 py-2 border-b border-gray-100 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Bell className="w-4 h-4 text-emerald-700" />
                        <h4 className="font-bold text-sm text-gray-800">Notifications</h4>
                      </div>
                      <span className="text-[11px] font-semibold text-gray-500">
                        {unreadNotificationsCount} unread
                      </span>
                    </div>

                    <div className="max-h-72 overflow-y-auto divide-y divide-gray-50">
                      {notifications.length === 0 ? (
                        <div className="p-6 text-center text-gray-400 text-xs">
                          <p>No notifications yet</p>
                          <p className="text-[10px] text-gray-300 mt-1">Updates on requests & donations appear here</p>
                        </div>
                      ) : (
                        notifications.map((notif) => (
                          <div
                            key={notif.notificationId}
                            onClick={() => markNotificationRead(notif.notificationId)}
                            className={`p-3.5 transition cursor-pointer hover:bg-gray-50 flex items-start gap-3 ${
                              !notif.isRead ? 'bg-emerald-50/40' : ''
                            }`}
                          >
                            <div className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0 bg-emerald-500" />
                            <div className="flex-1 text-left">
                              <p className="text-xs font-bold text-gray-800">{notif.title}</p>
                              <p className="text-[11px] text-gray-600 mt-0.5 leading-snug">{notif.message}</p>
                              <span className="text-[10px] text-gray-400 mt-1 flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            {!notif.isRead && (
                              <span className="text-[10px] text-emerald-700 font-bold bg-emerald-100 px-1.5 py-0.5 rounded">
                                New
                              </span>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Admin Panel Dropdown */}
            {isAdmin && (
              <div className="sb-admin-dropdown">
                <button className="sb-admin-dropbtn">
                  <span className="sb-admin-dot" /> Admin Panel ▾
                </button>
                <div className="sb-admin-dropdown-content">
                  <Link to="/admin" className="sb-admin-dropdown-link">📊 Live Activity & Stats</Link>
                  <Link to="/users" className="sb-admin-dropdown-link">👥 Manage Users</Link>
                </div>
              </div>
            )}

            {user ? (
              <>
                {role === 'donor' && (
                  <Link to="/donor" className="sb-dashboard-btn">
                    <span className="sb-role-badge donor">Donor</span>
                    Dashboard
                  </Link>
                )}
                {(role === 'ngo' || role === 'receiver') && (
                  <Link to="/receiver" className="sb-dashboard-btn">
                    <span className="sb-role-badge receiver">NGO</span>
                    Directory
                  </Link>
                )}
                <Link to="/profile" className="sb-profile-btn" title={user.email}>
                  <div className="sb-avatar">{getUserInitials()}</div>
                  <span className="font-medium text-xs md:text-sm">{user.name?.split(' ')[0] || 'Profile'}</span>
                </Link>
                <button className="sb-logout-btn" onClick={() => { logout(); closeMenu(); }}>
                  <LogOut className="w-3.5 h-3.5" /> Sign out
                </button>
              </>
            ) : (
              <Link to="/login" className="sb-login-btn">
                Sign in →
              </Link>
            )}
          </div>

          <button
            className={`sb-hamburger${menuOpen ? ' open' : ''}`}
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            <span /><span /><span />
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <div className={`sb-mobile-menu${menuOpen ? ' open' : ''}`}>
        <div className="sb-mobile-nav-links">
          {navLinks.map(({ to, label }) => (
            <Link key={to} to={to} className="sb-mobile-link" onClick={closeMenu}>
              {label}
            </Link>
          ))}
        </div>

        {isAdmin && (
          <div className="sb-mobile-section admin-card">
            <p className="sb-mobile-section-label">🛡️ Platform Admin</p>
            <Link to="/admin" className="sb-mobile-admin-link" onClick={closeMenu}>📊 Live Activity & Stats</Link>
            <Link to="/users" className="sb-mobile-admin-link" onClick={closeMenu}>👥 Manage Users</Link>
          </div>
        )}

        <div className="sb-mobile-actions">
          {user ? (
            <>
              {role === 'donor' && (
                <Link to="/donor" className="sb-mobile-dashboard-link donor" onClick={closeMenu}>
                  🍲 Donor Dashboard
                </Link>
              )}
              {(role === 'ngo' || role === 'receiver') && (
                <Link to="/receiver" className="sb-mobile-dashboard-link receiver" onClick={closeMenu}>
                  🤲 NGO Directory
                </Link>
              )}
              <Link to="/profile" className="sb-mobile-profile-link" onClick={closeMenu}>
                👤 My Profile ({user.name})
              </Link>
              <button className="sb-mobile-logout" onClick={() => { logout(); closeMenu(); }}>
                Sign out
              </button>
            </>
          ) : (
            <Link to="/login" className="sb-mobile-login" onClick={closeMenu}>
              Sign in →
            </Link>
          )}
        </div>
      </div>
    </>
  );
}
