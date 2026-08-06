import React, { useState } from 'react';
import Sidebar from '../components/layout/Sidebar';
import Navbar from '../components/layout/Navbar';
import AIAssistantModal from '../components/modals/AIAssistantModal';
import GlobalSearchModal from '../components/modals/GlobalSearchModal';
import FeedbackModal from '../components/modals/FeedbackModal';
import ToastContainer from '../components/common/ToastContainer';

export default function DashboardLayout({ children, activeView, setActiveView, themeMode, toggleTheme }) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isAIAssistantOpen, setIsAIAssistantOpen] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  const triggerToast = (toastObj) => {
    setToasts(prev => [toastObj, ...prev]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== toastObj.id));
    }, 5000);
  };

  const handleDismissToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  return (
    <div className={`min-h-screen font-sans selection:bg-emerald-500 selection:text-black transition-colors duration-300 ${
      themeMode === 'light' ? 'bg-[#E9EEF5] text-slate-900' : 'bg-[#0B0F17] text-slate-100'
    }`}>
      {/* Collapsible Sidebar */}
      <Sidebar
        activeView={activeView}
        setActiveView={setActiveView}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
      />

      {/* Top Fixed Navbar */}
      <Navbar
        onOpenSearchModal={() => setIsSearchModalOpen(true)}
        onOpenAIAssistant={() => setIsAIAssistantOpen(true)}
        onTriggerToast={triggerToast}
        isSidebarCollapsed={isSidebarCollapsed}
        themeMode={themeMode}
        onToggleTheme={toggleTheme}
      />

      {/* Main Content Area */}
      <main
        className={`pt-24 px-8 pb-12 transition-all duration-300 ${
          isSidebarCollapsed ? 'ml-20' : 'ml-64'
        }`}
      >
        {children}
      </main>

      {/* Modals & Drawers */}
      <AIAssistantModal
        isOpen={isAIAssistantOpen}
        onClose={() => setIsAIAssistantOpen(false)}
      />

      <GlobalSearchModal
        isOpen={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        onNavigate={(view) => setActiveView(view)}
      />

      <FeedbackModal
        activeView={activeView}
        themeMode={themeMode}
        onTriggerToast={triggerToast}
      />

      <ToastContainer
        toasts={toasts}
        onDismiss={handleDismissToast}
      />
    </div>
  );
}
