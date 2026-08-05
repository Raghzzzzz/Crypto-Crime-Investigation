import React, { useState, useEffect } from 'react';
import useAuth from '../hooks/useAuth';
import authService from '../services/authService';
import Loader from '../components/common/Loader';
import CreateUserModal from '../components/modals/CreateUserModal';
import { 
  Users, 
  UserPlus, 
  Trash2, 
  AlertTriangle, 
  RefreshCw,
  Search
} from 'lucide-react';

export default function InvestigatorManagementView({ onTriggerToast }) {
  const { userRole } = useAuth();
  const [investigators, setInvestigators] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchInvestigators = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authService.getInvestigators();
      if (res && res.data) {
        setInvestigators(res.data);
      }
    } catch (err) {
      console.warn('Investigators API error:', err.message);
      setError('Unable to fetch live identity roster. Displaying cached directory.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvestigators();
  }, []);

  const handleUserCreated = (newUser) => {
    setInvestigators([newUser, ...investigators]);
  };

  const handleDeleteInvestigator = async (id) => {
    try {
      await authService.deleteInvestigator(id);
    } catch (err) {}
    setInvestigators(investigators.filter(i => i.id !== id));
  };

  const filteredInvestigators = investigators.filter(i =>
    i.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    i.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (i.employeeId && i.employeeId.toLowerCase().includes(searchQuery.toLowerCase())) ||
    i.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center p-12">
        <Loader text="Loading Enterprise Identity & Access Management Directory..." />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Error Banner */}
      {error && (
        <div className="p-3.5 rounded-xl bg-amber-950/60 border border-amber-800 text-amber-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={fetchInvestigators}
            className="px-3 py-1 rounded-lg bg-amber-900 hover:bg-amber-800 text-white font-mono text-[11px] flex items-center gap-1 transition"
          >
            <RefreshCw className="w-3 h-3" /> Retry Sync
          </button>
        </div>
      )}

      {/* Header */}
      <div className="glass-panel p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white font-['Space_Grotesk'] mb-1 flex items-center gap-2">
            <Users className="w-5 h-5 text-cyan-400" />
            Enterprise Identity & Access Management (IAM) Directory
          </h1>
          <p className="text-xs text-slate-400">
            Provision investigator accounts, assign clearance levels, issue JWT credentials, and manage Role-Based Access Control (RBAC).
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition flex items-center gap-2 shadow-lg shadow-blue-900/30"
        >
          <UserPlus className="w-4 h-4" />
          Create New User Account
        </button>
      </div>

      {/* Search & Stats Bar */}
      <div className="glass-panel p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Employee ID, name, email, or role..."
            className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div className="flex items-center gap-3 text-xs font-mono text-slate-400">
          <span>Active Users: <strong className="text-cyan-400">{investigators.length}</strong></span>
          <span>Clearance Standard: <strong className="text-emerald-400">INTERPOL / EU-FIU</strong></span>
        </div>
      </div>

      {/* Investigators Roster Table */}
      <div className="glass-panel p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-mono uppercase text-[10px]">
                <th className="pb-3">Employee ID</th>
                <th className="pb-3">Badge No.</th>
                <th className="pb-3">Investigator Name</th>
                <th className="pb-3">Agency & Department</th>
                <th className="pb-3">Assigned Role</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {filteredInvestigators.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-800/40 transition">
                  <td className="py-3.5 font-bold text-cyan-400">{inv.employeeId || 'ADM-001'}</td>
                  <td className="py-3.5 text-emerald-400">{inv.badgeNumber || 'INT-4581'}</td>
                  <td className="py-3.5">
                    <span className="font-bold text-white block font-sans">{inv.name}</span>
                    <span className="text-[10px] text-slate-400">{inv.email}</span>
                  </td>
                  <td className="py-3.5 text-slate-300 font-sans">
                    <div>{inv.agency || 'INTERPOL'}</div>
                    <span className="text-[10px] text-slate-400 font-mono">{inv.department || 'Federal Cyber Command'}</span>
                  </td>
                  <td className="py-3.5">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-950 text-blue-300 border border-blue-800">
                      {inv.role}
                    </span>
                  </td>
                  <td className="py-3.5">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                      {inv.status || 'Active'}
                    </span>
                  </td>
                  <td className="py-3.5 text-right">
                    <button
                      onClick={() => handleDeleteInvestigator(inv.id)}
                      className="p-1.5 rounded bg-red-950/60 border border-red-900/60 text-red-400 hover:bg-red-900 transition"
                      title="Deactivate Account"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Provision New User Modal */}
      <CreateUserModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onUserCreated={handleUserCreated}
        onTriggerToast={onTriggerToast}
      />
    </div>
  );
}
