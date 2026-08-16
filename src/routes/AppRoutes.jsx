import React, { lazy, Suspense } from 'react';
import Loader from '../components/common/Loader';
import UnauthorizedView from '../components/common/UnauthorizedView';
import useAuth from '../hooks/useAuth';
import { canAccessView, normalizeRole, ROLES } from '../config/rbacConfig';

const DashboardPage = lazy(() => import('../pages/Dashboard'));
const DashboardSystemAdmin = lazy(() => import('../pages/Dashboard/DashboardSystemAdmin'));
const BlockchainExplorerPage = lazy(() => import('../pages/BlockchainExplorer'));
const WalletInvestigationPage = lazy(() => import('../pages/WalletInvestigation'));
const TransactionExplorerPage = lazy(() => import('../pages/TransactionExplorer'));
const GraphAnalysisPage = lazy(() => import('../pages/GraphAnalysis'));
const RiskScoringPage = lazy(() => import('../pages/RiskScoring'));
const AIDetectionPage = lazy(() => import('../pages/AIDetection'));
const NetworkMonitorPage = lazy(() => import('../pages/NetworkMonitor'));
const TimelinePage = lazy(() => import('../pages/Timeline'));
const CasesPage = lazy(() => import('../pages/Cases'));
const EvidenceVaultPage = lazy(() => import('../pages/EvidenceVault'));
const AuditLogsPage = lazy(() => import('../pages/AuditLogs'));
const InvestigatorProfilePage = lazy(() => import('../pages/InvestigatorProfile'));
const InvestigatorAnalyticsPage = lazy(() => import('../pages/InvestigatorAnalytics'));
const ReportsPage = lazy(() => import('../pages/Reports'));
const SettingsPage = lazy(() => import('../pages/Settings'));
const FeedbackView = lazy(() => import('../views/FeedbackView'));
const InvestigatorManagementView = lazy(() => import('../views/InvestigatorManagementView'));
const InboxPage = lazy(() => import('../pages/Inbox'));

export default function AppRoutes({ activeView, setActiveView, themeMode, toggleTheme, onTriggerToast }) {
  const { user, userRole } = useAuth();
  const currentRole = normalizeRole(userRole || user?.role);

  // Zero Trust Route Guard: Check permission before mounting view
  const isAuthorized = canAccessView(user, activeView);

  if (!isAuthorized) {
    return (
      <UnauthorizedView
        onNavigate={(view) => setActiveView(view)}
        attemptedResource={activeView}
      />
    );
  }

  const cleanView = String(activeView || '').trim().replace(/^\//, '');

  const renderView = () => {
    switch (cleanView) {
      case 'admin/dashboard':
      case 'admin-dashboard':
        return <DashboardSystemAdmin onNavigate={(view) => setActiveView(view)} />;

      case 'investigator/dashboard':
      case 'investigator-dashboard':
      case 'field/dashboard':
      case 'field-dashboard':
      case 'analytics/dashboard':
      case 'analytics-dashboard':
      case 'dashboard':
        if (currentRole === ROLES.ADMIN) {
          return <DashboardSystemAdmin onNavigate={(view) => setActiveView(view)} />;
        }
        return <DashboardPage onNavigate={(view) => setActiveView(view)} roleView={cleanView} />;

      case 'inbox':
        return <InboxPage onNavigate={(view) => setActiveView(view)} />;
      case 'explorer':
        return <BlockchainExplorerPage />;
      case 'wallet':
        return <WalletInvestigationPage />;
      case 'transaction':
        return <TransactionExplorerPage />;
      case 'graph':
        return <GraphAnalysisPage />;
      case 'risk':
        return <RiskScoringPage />;
      case 'ai':
        return <AIDetectionPage />;
      case 'monitor':
        return <NetworkMonitorPage />;
      case 'timeline':
        return <TimelinePage />;
      case 'cases':
        return <CasesPage />;
      case 'evidence':
        return <EvidenceVaultPage />;
      case 'audit':
        return <AuditLogsPage />;
      case 'profile':
        return <InvestigatorProfilePage />;
      case 'analytics':
        return <InvestigatorAnalyticsPage />;
      case 'reports':
        return <ReportsPage />;
      case 'settings':
        return <SettingsPage themeMode={themeMode} onToggleTheme={toggleTheme} />;
      case 'management':
        return <InvestigatorManagementView onTriggerToast={onTriggerToast} />;
      case 'feedback':
        return <FeedbackView />;
      default:
        return <DashboardPage onNavigate={(view) => setActiveView(view)} />;
    }
  };

  return (
    <Suspense fallback={
      <div className="min-h-[400px] flex items-center justify-center p-12">
        <Loader text="Loading Encrypted Module Chunks..." />
      </div>
    }>
      {renderView()}
    </Suspense>
  );
}
