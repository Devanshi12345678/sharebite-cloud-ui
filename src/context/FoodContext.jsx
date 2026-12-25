import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const FoodContext = createContext();

export const FoodProvider = ({ children }) => {
  const { user, token } = useAuth();
  const [donations, setDonations] = useState([]);
  const [myDonations, setMyDonations] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [incomingRequests, setIncomingRequests] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({
    totalDonations: 0,
    availableDonations: 0,
    claimedDonations: 0,
    completedDonations: 0,
    totalUsers: 0,
    activeDonors: 0,
    activeNgos: 0,
  });
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      // 1. Fetch available donations
      const donationsData = await api.getDonations();
      setDonations(donationsData);

      // 2. Fetch authenticated role-specific datasets
      if (token && user) {
        // Notifications
        try {
          const notifs = await api.getNotifications();
          setNotifications(notifs);
        } catch (e) {
          console.warn('[FoodContext] Notifications fetch skipped:', e.message);
        }

        // Donor specific data
        if (user.role === 'donor') {
          try {
            const [mine, incoming] = await Promise.all([
              api.getMyDonations(),
              api.getDonorRequests(),
            ]);
            setMyDonations(mine);
            setIncomingRequests(incoming);
          } catch (e) {
            console.warn('[FoodContext] Donor data fetch note:', e.message);
          }
        }

        // NGO specific data
        if (user.role === 'ngo' || user.role === 'receiver') {
          try {
            const requests = await api.getMyRequests();
            setMyRequests(requests);
          } catch (e) {
            console.warn('[FoodContext] NGO data fetch note:', e.message);
          }
        }

        // Admin specific data
        if (user.role === 'admin') {
          try {
            const [adminStats, adminUsers, allDonations] = await Promise.all([
              api.getAdminStats(),
              api.getAdminUsers(),
              api.getAdminDonations(),
            ]);
            setStats(adminStats);
            setUsers(adminUsers);
            setDonations(allDonations);
          } catch (e) {
            console.warn('[FoodContext] Admin data fetch note:', e.message);
          }
        }
      }
    } catch (err) {
      console.error('[FoodContext] Error loading cloud food data:', err.message);
    } finally {
      setLoading(false);
    }
  }, [token, user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ==========================================
  // DONATION ACTIONS
  // ==========================================
  const addDonation = async (donationPayload) => {
    const res = await api.createDonation(donationPayload);
    const created = res.donation || res;
    setDonations((prev) => [created, ...prev]);
    setMyDonations((prev) => [created, ...prev]);
    return created;
  };

  const updateDonation = async (id, updatePayload) => {
    const res = await api.updateDonation(id, updatePayload);
    const updated = res.donation || res;
    setDonations((prev) => prev.map((d) => (d.donationId === id || d.id === id ? updated : d)));
    setMyDonations((prev) => prev.map((d) => (d.donationId === id || d.id === id ? updated : d)));
    return updated;
  };

  const deleteDonation = async (id) => {
    await api.deleteDonation(id);
    setDonations((prev) => prev.filter((d) => d.donationId !== id && d.id !== id));
    setMyDonations((prev) => prev.filter((d) => d.donationId !== id && d.id !== id));
  };

  // ==========================================
  // REQUEST ACTIONS
  // ==========================================
  const submitRequest = async (requestPayload) => {
    const res = await api.createRequest(requestPayload);
    const created = res.request || res;
    setMyRequests((prev) => [created, ...prev]);
    // Refresh to sync donation statuses
    fetchData();
    return created;
  };

  const acceptRequest = async (requestId) => {
    const res = await api.acceptRequest(requestId);
    const updated = res.request || res;
    setIncomingRequests((prev) =>
      prev.map((r) => (r.requestId === requestId || r.id === requestId ? updated : r))
    );
    fetchData();
    return updated;
  };

  const rejectRequest = async (requestId) => {
    const res = await api.rejectRequest(requestId);
    const updated = res.request || res;
    setIncomingRequests((prev) =>
      prev.map((r) => (r.requestId === requestId || r.id === requestId ? updated : r))
    );
    fetchData();
    return updated;
  };

  const updateRequestProgress = async (requestId, progressPayload) => {
    const res = await api.updateProgress(requestId, progressPayload);
    const updated = res.request || res;
    setMyRequests((prev) =>
      prev.map((r) => (r.requestId === requestId || r.id === requestId ? updated : r))
    );
    fetchData();
    return updated;
  };

  // ==========================================
  // NOTIFICATIONS
  // ==========================================
  const markNotificationRead = async (notificationId) => {
    await api.markNotificationRead(notificationId);
    setNotifications((prev) =>
      prev.map((n) => (n.notificationId === notificationId ? { ...n, isRead: true } : n))
    );
  };

  // ==========================================
  // ADMIN USER MANAGEMENT
  // ==========================================
  const toggleUserBan = async (userId, currentStatus) => {
    const res = await api.toggleBlacklist(userId, currentStatus);
    const updated = res.user || res;
    setUsers((prev) => prev.map((u) => (u.userId === userId || u.id === userId ? updated : u)));
    return updated;
  };

  const unreadNotificationsCount = notifications.filter((n) => !n.isRead).length;

  return (
    <FoodContext.Provider
      value={{
        donations,
        myDonations,
        myRequests,
        incomingRequests,
        notifications,
        unreadNotificationsCount,
        users,
        stats,
        loading,
        fetchData,
        addDonation,
        updateDonation,
        deleteDonation,
        submitRequest,
        acceptRequest,
        rejectRequest,
        updateRequestProgress,
        markNotificationRead,
        toggleUserBan,
      }}
    >
      {children}
    </FoodContext.Provider>
  );
};

export const useFood = () => {
  const context = useContext(FoodContext);
  if (!context) {
    throw new Error('useFood must be used within a FoodProvider');
  }
  return context;
};
