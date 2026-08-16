import React, { useState, useEffect } from 'react';
import authService from '../services/authService';
import Loader from '../components/common/Loader';
import CreateUserModal from '../components/modals/CreateUserModal';
import { 
  Users, 
  UserPlus, 
  Trash2, 
  AlertTriangle, 
  RefreshCw,
  Search,
  KeyRound,
  ShieldCheck,
  Edit2,
  X,
  Laptop,
  LogOut
} from 'lucide-react';

export default function InvestigatorManagementView({ onTriggerToast }) {
  const [investigators, setInvestigators] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('users'); // 'users' | 'sessions'

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [deptFilter, setDeptFilter] = useState('ALL');

  // Modals State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [resetPwdUser, setResetPwdUser] = useState(null);
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [confirmAdminPassword, setConfirmAdminPassword] = useState('');

  const fetchDirectory = async () => {
    setLoading(true);
    setError(null);
    try {
      const [usersRes, sessionsRes] = await Promise.allSettled([
        authService.getInvestigators(),
        authService.getActiveSessions()
      ]);

      if (usersRes.status === 'fulfilled' && usersRes.value) {
        const raw = usersRes.value;
        const userList = Array.isArray(raw) 
          ? raw 
          : (raw.data || raw.users || []);
        setInvestigators(userList);
      }

      if (sessionsRes.status === 'fulfilled' && sessionsRes.value) {
        const rawSess = sessionsRes.value;
        const sessionList = Array.isArray(rawSess)
          ? rawSess
          : (rawSess.data || rawSess.sessions || []);
        setSessions(sessionList);
      }
    } catch (err) {
      console.warn('IAM Directory API error:', err.message);
      setError('Unable to fetch live identity roster. Displaying cached directory.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDirectory();
  }, []);

  const handleUserCreated = (newUser) => {
    if (!newUser) return;
    const userObj = newUser.data || newUser;
    setInvestigators(prev => {
      const filtered = prev.filter(u => u.id !== userObj.id && u.employeeId !== userObj.employeeId);
      return [userObj, ...filtered];
    });
    const toastObj = {
      id: Date.now(),
      type: 'success',
      title: 'User Provisioned Successfully',
      message: `Successfully registered ${userObj.name || userObj.fullName} with role ${userObj.role} [ID: ${userObj.employeeId} | Badge: ${userObj.badgeNumber}]`,
      time: 'Just now'
    };
    if (onTriggerToast) {
      onTriggerToast(toastObj);
    }
    window.dispatchEvent(new CustomEvent('sentinel-toast', { detail: toastObj }));
  };

  const handleToggleStatus = async (user) => {
    const nextStatus = (user.status || 'Active').toLowerCase() === 'active' ? 'Disabled' : 'Active';
    try {
      await authService.toggleUserStatus(user.id, nextStatus);
      setInvestigators(prev => prev.map(u => (u.id === user.id || u.employeeId === user.id) ? { ...u, status: nextStatus } : u));
      const toastObj = {
        id: Date.now(),
        type: nextStatus === 'Active' ? 'success' : 'warning',
        title: `Account Status ${nextStatus}`,
        message: `User ${user.name} is now ${nextStatus}.`,
        time: 'Just now'
      };
      if (onTriggerToast) onTriggerToast(toastObj);
      window.dispatchEvent(new CustomEvent('sentinel-toast', { detail: toastObj }));
    } catch (err) {
      alert(`Status toggle failed: ${err.message}`);
    }
  };

  const handleRoleChange = async (user, newRole) => {
    try {
      await authService.assignUserRole(user.id, newRole);
      setInvestigators(prev => prev.map(u => (u.id === user.id || u.employeeId === user.id) ? { ...u, role: newRole } : u));
      const toastObj = {
        id: Date.now(),
        type: 'info',
        title: 'Role Clearance Updated',
        message: `Assigned role ${newRole} to ${user.name}`,
        time: 'Just now'
      };
      if (onTriggerToast) onTriggerToast(toastObj);
      window.dispatchEvent(new CustomEvent('sentinel-toast', { detail: toastObj }));
    } catch (err) {
      alert(`Role change failed: ${err.message}`);
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingUser) return;
    try {
      await authService.updateInvestigator(editingUser.id, editingUser);
      setInvestigators(prev => prev.map(u => (u.id === editingUser.id || u.employeeId === editingUser.id) ? { ...u, ...editingUser } : u));
      setEditingUser(null);
      const toastObj = {
        id: Date.now(),
        type: 'success',
        title: 'User Profile Updated',
        message: `Saved changes for ${editingUser.name}`,
        time: 'Just now'
      };
      if (onTriggerToast) onTriggerToast(toastObj);
      window.dispatchEvent(new CustomEvent('sentinel-toast', { detail: toastObj }));
    } catch (err) {
      alert(`Update failed: ${err.message}`);
    }
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    if (!resetPwdUser) return;
    if (newAdminPassword.length < 8) {
      alert('Password must be at least 8 characters long.');
      return;
    }
    if (newAdminPassword !== confirmAdminPassword) {
      alert('Passwords do not match.');
      return;
    }
    try {
      await authService.adminResetPassword(resetPwdUser.id, newAdminPassword);
      const userName = resetPwdUser.name;
      setResetPwdUser(null);
      setNewAdminPassword('');
      setConfirmAdminPassword('');
      const toastObj = {
        id: Date.now(),
        type: 'success',
        title: 'Credentials Reset',
        message: `Administrative password reset executed for ${userName}.`,
        time: 'Just now'
      };
      if (onTriggerToast) onTriggerToast(toastObj);
      window.dispatchEvent(new CustomEvent('sentinel-toast', { detail: toastObj }));
    } catch (err) {
      alert(`Password reset failed: ${err.message}`);
    }
  };

  const handleDeleteUser = async (id, name) => {
    if (!window.confirm(`Are you sure you want to deactivate and remove ${name}?`)) return;
    try {
      await authService.deleteInvestigator(id);
      setInvestigators(prev => prev.filter(u => u.id !== id && u.employeeId !== id));
      const toastObj = {
        id: Date.now(),
        type: 'danger',
        title: 'Account Deactivated',
        message: `User record for ${name} removed.`,
        time: 'Just now'
      };
      if (onTriggerToast) {
        onTriggerToast(toastObj);
      }
      window.dispatchEvent(new CustomEvent('sentinel-toast', { detail: toastObj }));
    } catch (err) {
      alert(`Delete user failed: ${err.message || 'Server communication error'}`);
    }
  };

  const handleRevokeSession = async (sessionId, userName) => {
    try {
      await authService.revokeSession(sessionId);
      setSessions(prev => prev.filter(s => s.id !== sessionId));
      if (onTriggerToast) {
        onTriggerToast({
          id: Date.now(),
          type: 'warning',
          title: 'Session Revoked',
          message: `Forced logout and revoked session for ${userName}`,
          time: 'Just now'
        });
      }
    } catch {
      // Gracefully handle session revocation error
    }
  };

  // Distinct departments for filter
  const departmentsList = Array.from(new Set(investigators.map(i => i.department).filter(Boolean)));

  // Filtered Investigators
  const filteredInvestigators = investigators.filter(i => {
    const matchQuery = 
      i.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (i.employeeId && i.employeeId.toLowerCase().includes(searchQuery.toLowerCase())) ||
      i.role.toLowerCase().includes(searchQuery.toLowerCase());

    const matchRole = roleFilter === 'ALL' || i.role === roleFilter;
    const matchStatus = statusFilter === 'ALL' || (i.status || 'Active') === statusFilter;
    const matchDept = deptFilter === 'ALL' || i.department === deptFilter;

    return matchQuery && matchRole && matchStatus && matchDept;
  });

  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center p-12">
        <Loader text="Loading Enterprise Identity & Access Management (IAM) Directory..." />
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
            onClick={fetchDirectory}
            className="px-3 py-1 rounded-lg bg-amber-900 hover:bg-amber-800 text-white font-mono text-[11px] flex items-center gap-1 transition"
          >
            <RefreshCw className="w-3 h-3" /> Retry Sync
          </button>
        </div>
      )}

      {/* Header Banner */}
      <div className="glass-panel p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 uppercase tracking-widest font-bold mb-1">
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
            Zero Trust IAM & Role Governance
          </div>
          <h1 className="text-2xl font-bold text-white font-['Space_Grotesk'] leading-tight">
            User & Access Management Console
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Provision user credentials, enforce least-privilege role boundaries, reset passwords, and manage active agency sessions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-semibold transition flex items-center gap-2 shadow-lg shadow-emerald-950/50"
          >
            <UserPlus className="w-4 h-4" />
            Provision New User
          </button>
        </div>
      </div>

      {/* Tab Selectors: Users vs Active Sessions */}
      <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-2 ${
            activeTab === 'users'
              ? 'bg-slate-800 text-white border border-slate-700 shadow'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <Users className="w-4 h-4 text-cyan-400" />
          <span>User Directory ({investigators.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('sessions')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-2 ${
            activeTab === 'sessions'
              ? 'bg-slate-800 text-white border border-slate-700 shadow'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          <Laptop className="w-4 h-4 text-emerald-400" />
          <span>Active Sessions ({sessions.length})</span>
        </button>
      </div>

      {activeTab === 'users' && (
        <>
          {/* Search & Multi-Filter Controls */}
          <div className="glass-panel p-4 flex flex-col lg:flex-row items-center justify-between gap-4">
            <div className="relative w-full lg:w-96">
              <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Employee ID, name, email, or role..."
                className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto text-xs">
              {/* Role Filter */}
              <div className="flex items-center gap-1.5">
                <span className="text-slate-400 font-mono text-[11px]">Role:</span>
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
                >
                  <option value="ALL">All Roles</option>
                  <option value="ADMIN">ADMIN</option>
                  <option value="SENIOR_INVESTIGATOR">SENIOR_INVESTIGATOR</option>
                  <option value="JUNIOR_INVESTIGATOR">JUNIOR_INVESTIGATOR</option>
                  <option value="ANALYST">ANALYST</option>
                </select>
              </div>

              {/* Status Filter */}
              <div className="flex items-center gap-1.5">
                <span className="text-slate-400 font-mono text-[11px]">Status:</span>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="Active">Active</option>
                  <option value="Disabled">Disabled</option>
                </select>
              </div>

              {/* Department Filter */}
              <div className="flex items-center gap-1.5">
                <span className="text-slate-400 font-mono text-[11px]">Dept:</span>
                <select
                  value={deptFilter}
                  onChange={(e) => setDeptFilter(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono max-w-[160px] truncate"
                >
                  <option value="ALL">All Departments</option>
                  {departmentsList.map(dept => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>

              <button
                onClick={fetchDirectory}
                className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition"
                title="Refresh Directory"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* User Directory Table */}
          <div className="glass-panel p-6">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-mono uppercase text-[10px]">
                    <th className="pb-3">Employee ID</th>
                    <th className="pb-3">Badge No.</th>
                    <th className="pb-3">Identity & Email</th>
                    <th className="pb-3">Agency / Department</th>
                    <th className="pb-3">Assigned Role</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3">Registered</th>
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {filteredInvestigators.map((inv) => {
                    const isActive = (inv.status || 'Active') === 'Active';
                    const formattedDate = inv.createdAt ? new Date(inv.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Aug 14, 2026';
                    return (
                      <tr key={inv.id} className="hover:bg-slate-800/40 transition">
                        <td className="py-3.5 font-bold text-cyan-400">{inv.employeeId || 'ADM-001'}</td>
                        <td className="py-3.5 text-emerald-400">{inv.badgeNumber || 'INT-0001'}</td>
                        <td className="py-3.5">
                          <div className="flex items-center gap-2">
                            <img
                              src={inv.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=80&q=80'}
                              alt=""
                              className="w-7 h-7 rounded-lg object-cover border border-slate-700 shrink-0"
                            />
                            <div>
                              <span className="font-bold text-white block font-sans">{inv.name}</span>
                              <span className="text-[10px] text-slate-400">{inv.email}</span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 text-slate-300 font-sans">
                          <div>{inv.agency || 'INTERPOL'}</div>
                          <span className="text-[10px] text-slate-400 font-mono">{inv.department || 'Federal Cyber Command'}</span>
                        </td>
                        <td className="py-3.5">
                          <select
                            value={inv.role}
                            onChange={(e) => handleRoleChange(inv, e.target.value)}
                            className="bg-slate-950 border border-slate-800 text-[11px] font-bold text-blue-300 rounded-lg px-2 py-1 focus:outline-none focus:border-cyan-500 font-mono cursor-pointer"
                          >
                            <option value="ADMIN">ADMIN</option>
                            <option value="SENIOR_INVESTIGATOR">SENIOR_INVESTIGATOR</option>
                            <option value="JUNIOR_INVESTIGATOR">JUNIOR_INVESTIGATOR</option>
                            <option value="ANALYST">ANALYST</option>
                          </select>
                        </td>
                        <td className="py-3.5">
                          <button
                            onClick={() => handleToggleStatus(inv)}
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition flex items-center gap-1.5 ${
                              isActive
                                ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800 hover:bg-emerald-900'
                                : 'bg-red-950/80 text-red-300 border-red-800 hover:bg-red-900'
                            }`}
                            title="Click to toggle status"
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-400' : 'bg-red-400'}`}></span>
                            {inv.status || 'Active'}
                          </button>
                        </td>
                        <td className="py-3.5 text-slate-400 text-[11px] font-mono whitespace-nowrap">
                          {formattedDate}
                        </td>
                        <td className="py-3.5 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* Edit Button */}
                            <button
                              onClick={() => setEditingUser({ ...inv })}
                              className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition"
                              title="Edit User Record"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>

                            {/* Reset Password Button */}
                            <button
                              onClick={() => {
                                setResetPwdUser(inv);
                                setNewAdminPassword('');
                                setConfirmAdminPassword('');
                              }}
                              className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-amber-400 hover:bg-amber-950/50 hover:border-amber-700 transition"
                              title="Reset Password"
                            >
                              <KeyRound className="w-3.5 h-3.5" />
                            </button>

                            {/* Delete/Deactivate Button */}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteUser(inv.id, inv.name);
                              }}
                              className="p-1.5 rounded-lg bg-red-950/60 border border-red-900/60 text-red-400 hover:bg-red-900 transition"
                              title="Deactivate Account"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {activeTab === 'sessions' && (
        <div className="glass-panel p-6 space-y-4">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div>
              <h2 className="text-lg font-bold text-white font-['Space_Grotesk']">
                Active Authenticated Sessions
              </h2>
              <p className="text-xs text-slate-400">
                Inspect live cryptographic sessions, IP routes, and issue instantaneous forced revocations.
              </p>
            </div>
            <button
              onClick={fetchDirectory}
              className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white text-xs font-mono flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh Sessions
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-mono uppercase text-[10px]">
                  <th className="pb-3">Session ID</th>
                  <th className="pb-3">Investigator</th>
                  <th className="pb-3">Clearance Role</th>
                  <th className="pb-3">IP Route Gateway</th>
                  <th className="pb-3">Terminal / Device</th>
                  <th className="pb-3">Issued Time</th>
                  <th className="pb-3 text-right">Revocation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {sessions.map((sess) => (
                  <tr key={sess.id} className="hover:bg-slate-800/40 transition">
                    <td className="py-3.5 font-bold text-cyan-400">{sess.id}</td>
                    <td className="py-3.5 font-sans font-bold text-white">
                      {sess.userName}
                      <span className="text-[10px] text-slate-400 block font-mono">{sess.employeeId}</span>
                    </td>
                    <td className="py-3.5">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-950 text-blue-300 border border-blue-800">
                        {sess.role}
                      </span>
                    </td>
                    <td className="py-3.5 text-slate-300">{sess.ipAddress}</td>
                    <td className="py-3.5 text-slate-400 text-[11px]">{sess.device}</td>
                    <td className="py-3.5 text-slate-400 text-[11px]">
                      {new Date(sess.loginTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="py-3.5 text-right">
                      <button
                        onClick={() => handleRevokeSession(sess.id, sess.userName)}
                        className="px-2.5 py-1 rounded-lg bg-red-950/80 border border-red-800 text-red-300 hover:bg-red-900 text-xs font-semibold transition flex items-center gap-1 ml-auto"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Force Logout</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {editingUser && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#111827] border border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-white font-['Space_Grotesk'] flex items-center gap-2">
                <Edit2 className="w-4 h-4 text-cyan-400" />
                Edit User Identity: {editingUser.name}
              </h3>
              <button
                onClick={() => setEditingUser(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-mono">Full Name:</label>
                <input
                  type="text"
                  required
                  value={editingUser.name}
                  onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-mono">Official Email:</label>
                <input
                  type="email"
                  required
                  value={editingUser.email}
                  onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1 font-mono">Agency:</label>
                  <input
                    type="text"
                    value={editingUser.agency || ''}
                    onChange={(e) => setEditingUser({ ...editingUser, agency: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1 font-mono">Phone:</label>
                  <input
                    type="text"
                    value={editingUser.phone || ''}
                    onChange={(e) => setEditingUser({ ...editingUser, phone: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-mono">Department:</label>
                <input
                  type="text"
                  value={editingUser.department || ''}
                  onChange={(e) => setEditingUser({ ...editingUser, department: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-lg shadow-blue-900/40"
                >
                  Save Identity Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Admin Password Reset Modal */}
      {resetPwdUser && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#111827] border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-white font-['Space_Grotesk'] flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-amber-400" />
                Admin Force Password Reset
              </h3>
              <button
                onClick={() => setResetPwdUser(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-400">
              Issue a mandatory new password for <strong>{resetPwdUser.name}</strong> ({resetPwdUser.employeeId}).
            </p>

            <form onSubmit={handleResetPasswordSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1 font-mono">New Password:</label>
                <input
                  type="password"
                  required
                  value={newAdminPassword}
                  onChange={(e) => setNewAdminPassword(e.target.value)}
                  placeholder="Min 8 characters"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-mono">Confirm New Password:</label>
                <input
                  type="password"
                  required
                  value={confirmAdminPassword}
                  onChange={(e) => setConfirmAdminPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setResetPwdUser(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-700 hover:bg-amber-600 text-white text-xs font-semibold shadow-lg shadow-amber-900/40"
                >
                  Override Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Provision New User Modal */}
      <CreateUserModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onUserCreated={handleUserCreated}
        onTriggerToast={onTriggerToast}
      />
    </div>
  );
}
