import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import Sidebar from './components/layout/Sidebar';
import Navbar from './components/layout/Navbar';
import AIAssistantModal from './components/modals/AIAssistantModal';
import GlobalSearchModal from './components/modals/GlobalSearchModal';
import FeedbackModal from './components/modals/FeedbackModal';
import ChangePasswordModal from './components/modals/ChangePasswordModal';
import ToastContainer from './components/common/ToastContainer';
import Loader from './components/common/Loader';
import AppRoutes from './routes/AppRoutes';
import { AuthProvider } from './contexts/AuthContext';
import { LanguageProvider } from './contexts/LanguageContext';
import useAuth from './hooks/useAuth';
import LoginView from './views/LoginView';
import { getDefaultRouteForRole, canAccessView } from './config/rbacConfig';

function MainAppContent() {
  const { user, userRole, isAuthenticated, isLoading } = useAuth();
  const [activeView, setActiveView] = useState(() => {
    const pathName = window.location.pathname ? window.location.pathname.replace(/^\//, '') : '';
    const savedActiveView = localStorage.getItem('sentinel_active_view');
    const storedUser = localStorage.getItem('sentinel_user');
    let parsedUser = null;
    if (storedUser) {
      try {
        parsedUser = JSON.parse(storedUser);
      } catch {
        // ignore JSON parse error
      }
    }

    // 1. Try URL path first if not empty / root
    if (pathName && pathName !== '/' && parsedUser && canAccessView(parsedUser, pathName)) {
      return pathName;
    }
    // 2. Try saved localStorage active view
    if (savedActiveView && parsedUser && canAccessView(parsedUser, savedActiveView)) {
      return savedActiveView;
    }
    // 3. Fallback to role default dashboard
    if (parsedUser?.role) {
      return getDefaultRouteForRole(parsedUser.role);
    }
    return '/investigator/dashboard';
  });

  // Sync browser URL bar and localStorage on every view change
  useEffect(() => {
    if (activeView) {
      localStorage.setItem('sentinel_active_view', activeView);
      const cleanPath = activeView.startsWith('/') ? activeView : `/${activeView}`;
      if (window.location.pathname !== cleanPath) {
        window.history.replaceState(null, '', cleanPath);
      }
    }
  }, [activeView]);

  // Handle browser Back / Forward buttons seamlessly without full reload
  useEffect(() => {
    const handlePopState = () => {
      const currentPath = window.location.pathname.replace(/^\//, '');
      if (currentPath && user && canAccessView(user, currentPath)) {
        setActiveView(currentPath);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [user]);

  // Validate activeView only if user clearance changes or route is strictly forbidden
  useEffect(() => {
    if (isAuthenticated && user) {
      if (!canAccessView(user, activeView)) {
        setActiveView(getDefaultRouteForRole(user.role));
      }
    }
  }, [isAuthenticated, user, userRole]);

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isAIAssistantOpen, setIsAIAssistantOpen] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  // Theme Mode State ('dark' | 'light')
  const [themeMode, setThemeMode] = useState(() => {
    return localStorage.getItem('sentinel_theme') || 'dark';
  });

  useEffect(() => {
    localStorage.setItem('sentinel_theme', themeMode);
    document.body.classList.remove('light-theme');
    if (themeMode === 'light') {
      document.body.classList.add('light-theme');
    }
  }, [themeMode]);

  const toggleTheme = (newMode) => {
    const target = newMode || (themeMode === 'dark' ? 'light' : 'dark');
    setThemeMode(target);
  };

  // Real-Time Socket.io WebSockets Listener
  useEffect(() => {
    if (!isAuthenticated) return;

    const socket = io('/', {
      transports: ['websocket', 'polling']
    });

    // Real-Time Socket.io WebSockets Listener
    socket.on('connect', () => {
      console.log('[WebSocket Client] Connected to SENTINELTRACE Real-Time Stream Engine');
    });

    socket.on('alert:critical', (data) => {
      triggerToast({
        id: data.id || Date.now(),
        type: 'critical',
        title: data.title || 'CRITICAL: High-Risk Transfer Flagged',
        message: data.message || 'Suspicious transaction detected in live block stream.',
        time: 'Just now'
      });
    });

    socket.on('inbox:new_item', (data) => {
      triggerToast({
        id: Date.now(),
        type: 'info',
        title: `Taskforce Inbox: ${data.type?.replace(/_/g, ' ') || 'New Notification'}`,
        message: data.message || 'You have received a new case invitation or update.',
        time: 'Just now'
      });
      window.dispatchEvent(new CustomEvent('sentinel-inbox-sync'));
    });

    socket.on('inbox:updated', () => {
      window.dispatchEvent(new CustomEvent('sentinel-inbox-sync'));
    });

    socket.on('case:team_updated', (data) => {
      triggerToast({
        id: Date.now(),
        type: 'success',
        title: 'Taskforce Membership Updated',
        message: data.user ? `${data.user.name} joined the case docket team.` : 'Case team structure updated.',
        time: 'Just now'
      });
      window.dispatchEvent(new CustomEvent('sentinel-case-sync'));
      window.dispatchEvent(new CustomEvent('sentinel-inbox-sync'));
    });

    socket.on('case:timeline_event', (data) => {
      window.dispatchEvent(new CustomEvent('sentinel-timeline-sync', { detail: data }));
      window.dispatchEvent(new CustomEvent('sentinel-case-sync'));
    });

    socket.on('case:discussion_message', (data) => {
      window.dispatchEvent(new CustomEvent('sentinel-discussion-sync', { detail: data }));
    });

    socket.on('evidence:reviewed', (data) => {
      triggerToast({
        id: Date.now(),
        type: data.status === 'VERIFIED' ? 'success' : 'critical',
        title: `Evidence ${data.status === 'VERIFIED' ? 'Approved' : 'Reviewed'}`,
        message: `Exhibit ${data.exhibitNumber || data.fileName || ''} reviewed with status ${data.status}.`,
        time: 'Just now'
      });
      window.dispatchEvent(new CustomEvent('sentinel-evidence-sync'));
      window.dispatchEvent(new CustomEvent('sentinel-case-sync'));
    });

    return () => {
      socket.disconnect();
    };
  }, [isAuthenticated]);

  useEffect(() => {
    const handleToggleSearch = () => setIsSearchModalOpen(prev => !prev);
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        setIsSearchModalOpen(prev => !prev);
      }
    };
    const handleCustomToast = (e) => {
      if (e.detail) triggerToast(e.detail);
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('toggle-search-modal', handleToggleSearch);
    window.addEventListener('sentinel-toast', handleCustomToast);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('toggle-search-modal', handleToggleSearch);
      window.removeEventListener('sentinel-toast', handleCustomToast);
    };
  }, []);

  const triggerToast = (toastObj) => {
    setToasts(prev => [toastObj, ...prev]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== toastObj.id));
    }, 5000);
  };

  const handleDismissToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // If initial session hydration is running, show full-screen loader
  if (isLoading) {
    return (
      <div className="min-h-screen w-full bg-[#0B0F17] flex items-center justify-center p-6">
        <Loader text="Verifying Cryptographic Session & Credentials..." />
      </div>
    );
  }

  // If unauthenticated, render LoginView
  if (!isAuthenticated) {
    return (
      <LoginView 
        onLoginSuccess={(targetRoute, loggedInUser) => {
          const destination = targetRoute || getDefaultRouteForRole(loggedInUser?.role || userRole);
          setActiveView(destination);
        }} 
      />
    );
  }

  return (
    <div className={`min-h-screen font-sans selection:bg-emerald-500 selection:text-black transition-colors duration-300 ${
      themeMode === 'light' ? 'bg-[#F5F7FA] text-slate-900' : 'bg-[#0B1220] text-slate-100'
    }`}>
      {/* Collapsible Sidebar Navigation */}
      <Sidebar
        activeView={activeView}
        setActiveView={setActiveView}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
      />

      {/* Top Fixed Header Navbar */}
      <Navbar
        onOpenSearchModal={() => setIsSearchModalOpen(true)}
        onOpenAIAssistant={() => setIsAIAssistantOpen(true)}
        onOpenChangePassword={() => setIsChangePasswordOpen(true)}
        onTriggerToast={triggerToast}
        isSidebarCollapsed={isSidebarCollapsed}
        themeMode={themeMode}
        onToggleTheme={toggleTheme}
        onNavigate={(view) => setActiveView(view)}
      />

      {/* Main View Area */}
      <main
        className={`pt-20 px-6 transition-all duration-300 ${
          isSidebarCollapsed ? 'ml-20' : 'ml-64'
        }`}
      >
        <AppRoutes
          activeView={activeView}
          setActiveView={setActiveView}
          themeMode={themeMode}
          toggleTheme={toggleTheme}
          onTriggerToast={triggerToast}
        />
      </main>

      {/* Slide-out AI Cyber Assistant Drawer */}
      <AIAssistantModal
        isOpen={isAIAssistantOpen}
        onClose={() => setIsAIAssistantOpen(false)}
        activeView={activeView}
      />

      {/* Universal Search Modal (Ctrl + K) */}
      <GlobalSearchModal
        isOpen={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        onNavigate={(view) => setActiveView(view)}
      />

      {/* Change Password Security Modal */}
      <ChangePasswordModal
        isOpen={isChangePasswordOpen}
        onClose={() => setIsChangePasswordOpen(false)}
        onTriggerToast={triggerToast}
      />

      {/* Global Floating Feedback Center Trigger & Drawer */}
      <FeedbackModal
        activeView={activeView}
        themeMode={themeMode}
        onTriggerToast={triggerToast}
      />

      {/* Live Animated Toast Container */}
      <ToastContainer
        toasts={toasts}
        onDismiss={handleDismissToast}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <MainAppContent />
      </LanguageProvider>
    </AuthProvider>
  );
}
