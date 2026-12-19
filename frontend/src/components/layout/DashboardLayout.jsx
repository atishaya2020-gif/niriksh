import React, { useCallback, useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import GlobalSearchModal from './GlobalSearchModal';
import NotificationsDrawer from './NotificationsDrawer';
import CrossStateModal from './CrossStateModal';
import authService from '../../services/authService';
import notificationService from '../../services/notificationService';

export const DashboardLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [currentUser, setCurrentUser] = useState(() => authService.getCurrentUser());
  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [crossStateOpen, setCrossStateOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notificationsError, setNotificationsError] = useState('');

  // The backend is the source of truth for who is signed in and their role.
  useEffect(() => {
    authService
      .refreshCurrentUser()
      .then(setCurrentUser)
      .catch(() => {
        /* 401 is handled globally by the API client (redirects to /login) */
      });
  }, []);

  const loadNotifications = useCallback(async () => {
    try {
      setNotifications(await notificationService.getNotifications());
      setNotificationsError('');
    } catch (error) {
      setNotificationsError(error.message || 'Unable to load notifications.');
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const unreadCount = notifications.filter((item) => !item.read).length;

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-zinc-100 flex flex-col font-sans">
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} userRole={currentUser?.role} />

      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${
          collapsed ? 'ml-20' : 'ml-[300px]'
        }`}
      >
        <Navbar
          currentUser={currentUser}
          unreadCount={unreadCount}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenNotifications={() => setNotificationsOpen(true)}
          onOpenCrossState={() => setCrossStateOpen(true)}
        />

        <main className="flex-1 px-4 py-6 sm:px-8 lg:px-10 lg:py-10 overflow-y-auto">
          <Outlet context={{ currentUser }} />
        </main>
      </div>

      <GlobalSearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
      <NotificationsDrawer
        isOpen={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        notifications={notifications}
        error={notificationsError}
        onMarkAllRead={() => setNotifications((items) => items.map((item) => ({ ...item, read: true })))}
      />
      <CrossStateModal
        isOpen={crossStateOpen}
        onClose={() => setCrossStateOpen(false)}
        currentState={currentUser?.state}
      />
    </div>
  );
};

export default DashboardLayout;
