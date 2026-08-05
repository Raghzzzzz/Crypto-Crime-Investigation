import React, { useState, useEffect } from 'react';
import useAuth from '../../hooks/useAuth';
import authService from '../../services/authService';
import { 
  UserPlus, 
  X, 
  ShieldCheck, 
  Lock, 
  Mail, 
  User, 
  Building, 
  Globe, 
  Phone, 
  CheckCircle2, 
  AlertTriangle,
  Upload,
  Eye,
  EyeOff
} from 'lucide-react';

export default function CreateUserModal({ isOpen, onClose, onUserCreated, onTriggerToast }) {
  const { user, userRole } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [badgeNumber, setBadgeNumber] = useState('');
  const [department, setDepartment] = useState('Federal Cyber Command');
  const [agency, setAgency] = useState('INTERPOL');
  const [country, setCountry] = useState('USA');
  const [role, setRole] = useState('Investigator');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState('Active');
  const [profilePhoto, setProfilePhoto] = useState('');

  const [loading, setLoading] = useState(false);
  const [inlineError, setInlineError] = useState('');

  // Auto-generate IDs when modal opens or role changes
  useEffect(() => {
    if (isOpen) {
      const generatedEmp = authService.generateEmployeeId(role);
      const generatedBadge = authService.generateBadgeNumber();
      setEmployeeId(generatedEmp);
      setBadgeNumber(generatedBadge);
      setInlineError('');
    }
  }, [isOpen, role]);

  if (!isOpen) return null;

  const isAdmin = userRole === 'ADMIN' || userRole === 'System Administrator';

  const handleRoleChange = (newRole) => {
    setRole(newRole);
    setEmployeeId(authService.generateEmployeeId(newRole));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePhoto(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setInlineError('');

    if (!isAdmin) {
      const msg = 'You do not have permission to create users.';
      setInlineError(msg);
      if (onTriggerToast) {
        onTriggerToast({
          id: Date.now(),
          type: 'critical',
          title: '✖ Access Denied',
          message: msg,
          time: 'Just now'
        });
      }
      return;
    }

    setLoading(true);

    try {
      const newUser = await authService.createUser({
        name: fullName,
        email,
        phone,
        employeeId,
        badgeNumber,
        department,
        agency,
        country,
        role,
        password,
        confirmPassword,
        status,
        profilePhoto
      }, user);

      setLoading(false);

      if (onTriggerToast) {
        onTriggerToast({
          id: Date.now(),
          type: 'success',
          title: '✓ User Created Successfully',
          message: `Investigator account ${newUser.name} (${newUser.employeeId}) is ready for login.`,
          time: 'Just now'
        });
      }

      if (onUserCreated) onUserCreated(newUser);

      // Reset form
      setFullName('');
      setEmail('');
      setPhone('');
      setPassword('');
      setConfirmPassword('');
      onClose();
    } catch (err) {
      setLoading(false);
      const errMsg = err.message || 'Failed to create user account.';
      setInlineError(errMsg);
      if (onTriggerToast) {
        onTriggerToast({
          id: Date.now(),
          type: 'critical',
          title: '✖ User Creation Failed',
          message: errMsg,
          time: 'Just now'
        });
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-[#0F172A] border border-cyan-500/40 rounded-2xl shadow-2xl overflow-hidden text-xs max-h-[90vh] flex flex-col font-sans">
        
        {/* Modal Header */}
        <div className="p-4 border-b border-slate-800 bg-slate-900/90 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-blue-600/20 border border-blue-500/40 text-cyan-400">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white font-['Space_Grotesk'] leading-none">
                Create New Investigator Account
              </h3>
              <p className="text-[11px] text-slate-400 mt-1">
                Provision new user credentials, auto-generate badge & role permissions.
              </p>
            </div>
          </div>

          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
          {/* Permission Warning Banner if not Admin */}
          {!isAdmin && (
            <div className="p-3 rounded-xl bg-red-950/80 border border-red-800 text-red-300 flex items-center gap-2 font-mono">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              <span>You do not have permission to create users. Administrator clearance required.</span>
            </div>
          )}

          {/* Inline Error Alert */}
          {inlineError && isAdmin && (
            <div className="p-3 rounded-xl bg-red-950/80 border border-red-800 text-red-300 flex items-center gap-2 font-mono">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{inlineError}</span>
            </div>
          )}

          {/* Form Row 1: Full Name & Official Email */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-slate-300 font-medium block mb-1">
                Full Name <span className="text-red-400">*</span>:
              </label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Agent Marcus Vance"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div>
              <label className="text-slate-300 font-medium block mb-1">
                Official Agency Email <span className="text-red-400">*</span>:
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="m.vance@interpol.int"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>
            </div>
          </div>

          {/* Form Row 2: Auto-Generated Employee ID & Badge Number */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-slate-300 font-medium block mb-1">Phone Number:</label>
              <div className="relative">
                <Phone className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 019-8822"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="text-slate-300 font-medium block mb-1">Employee ID (Auto):</label>
              <input
                type="text"
                readOnly
                value={employeeId}
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-cyan-400 font-mono font-bold cursor-not-allowed"
              />
            </div>

            <div>
              <label className="text-slate-300 font-medium block mb-1">Badge Number (Auto):</label>
              <input
                type="text"
                readOnly
                value={badgeNumber}
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-emerald-400 font-mono font-bold cursor-not-allowed"
              />
            </div>
          </div>

          {/* Form Row 3: Role, Department, Agency, Country */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-slate-300 font-medium block mb-1">
                Assigned System Role <span className="text-red-400">*</span>:
              </label>
              <select
                value={role}
                onChange={(e) => handleRoleChange(e.target.value)}
                className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-cyan-500 font-semibold"
              >
                <option value="System Administrator">System Administrator (Full Access)</option>
                <option value="Lead Investigator">Lead Investigator (Senior Clearance)</option>
                <option value="Investigator">Investigator (Field Clearance)</option>
                <option value="Intelligence Analyst">Intelligence Analyst (Read-Only AI)</option>
              </select>
            </div>

            <div>
              <label className="text-slate-300 font-medium block mb-1">Department:</label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="Federal Cyber Command"
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-slate-300 font-medium block mb-1">Agency:</label>
              <input
                type="text"
                value={agency}
                onChange={(e) => setAgency(e.target.value)}
                placeholder="INTERPOL / EU-FIU"
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="text-slate-300 font-medium block mb-1">Country:</label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="USA"
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="text-slate-300 font-medium block mb-1">Account Status:</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-cyan-500 font-mono font-bold"
              >
                <option value="Active">Active (Provisioned)</option>
                <option value="Inactive">Inactive (Suspended)</option>
              </select>
            </div>
          </div>

          {/* Form Row 4: Password & Confirm Password */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-slate-300 font-medium block mb-1">
                Password <span className="text-red-400">*</span>:
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 8 chars (A-z, 0-9, !@#)"
                  className="w-full pl-10 pr-10 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3 text-slate-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="text-slate-300 font-medium block mb-1">
                Confirm Password <span className="text-red-400">*</span>:
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-type password"
                  className="w-full pl-10 pr-10 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>
            </div>
          </div>

          {/* Profile Photo Upload (Optional) */}
          <div>
            <label className="text-slate-300 font-medium block mb-1">
              Profile Photo Upload (Optional):
            </label>
            <div className="p-3 rounded-xl bg-slate-950 border border-dashed border-slate-800 text-center relative cursor-pointer hover:border-cyan-500 transition">
              <input type="file" accept="image/*" onChange={handleFileChange} className="absolute inset-0 opacity-0 cursor-pointer" />
              <div className="flex items-center justify-center gap-2 text-slate-400">
                <Upload className="w-4 h-4 text-cyan-400" />
                <span className="font-mono text-[11px]">
                  {profilePhoto ? '✓ Image Loaded Successfully' : 'Click or drop image file (.png, .jpg)'}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white font-semibold transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !isAdmin}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:opacity-90 text-white font-bold transition shadow-lg shadow-blue-900/40"
            >
              {loading ? 'Creating User Account...' : 'Create User Account'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
