import React, { useState, useEffect, useMemo, useRef } from 'react';
import useAuth from '../../hooks/useAuth';
import authService from '../../services/authService';
import COUNTRIES from '../../data/countries';
import { 
  UserPlus, 
  X, 
  ShieldCheck, 
  Lock, 
  Mail, 
  User, 
  Globe, 
  Phone, 
  AlertTriangle,
  Upload,
  Eye,
  EyeOff,
  ChevronDown,
  Search,
  Check,
  Shield,
  Fingerprint
} from 'lucide-react';

export default function CreateUserModal({ isOpen, onClose, onUserCreated, onTriggerToast }) {
  const { user } = useAuth();

  // Form State
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [selectedCountry, setSelectedCountry] = useState(COUNTRIES[0]); // Default US
  const [countrySearch, setCountrySearch] = useState('');
  const [isCountryDropdownOpen, setIsCountryDropdownOpen] = useState(false);
  const countryDropdownRef = useRef(null);

  const [phoneDigits, setPhoneDigits] = useState('');
  const [role, setRole] = useState('JUNIOR_INVESTIGATOR');
  const [department, setDepartment] = useState('Cyber Forensics Unit');
  const [agency, setAgency] = useState('INTERPOL');
  const [status, setStatus] = useState('Active');
  const [profilePhoto, setProfilePhoto] = useState('');

  // Auto-Generated Identifier State
  const [employeeId, setEmployeeId] = useState('JUN-001');
  const [badgeNumber, setBadgeNumber] = useState('INT-0001');
  const [isGeneratingIds, setIsGeneratingIds] = useState(false);

  // Security Credentials State
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // UI / Status State
  const [loading, setLoading] = useState(false);
  const [inlineError, setInlineError] = useState('');

  // Close country dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (countryDropdownRef.current && !countryDropdownRef.current.contains(event.target)) {
        setIsCountryDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch or generate role-based identifiers when modal opens or role changes
  useEffect(() => {
    if (isOpen) {
      let isMounted = true;
      setIsGeneratingIds(true);
      setInlineError('');

      authService.getNextIdentifiers(role)
        .then((ids) => {
          if (isMounted && ids) {
            setEmployeeId(ids.employeeId || authService.generateEmployeeId(role));
            setBadgeNumber(ids.badgeNumber || authService.generateBadgeNumber());
          }
        })
        .catch(() => {
          if (isMounted) {
            setEmployeeId(authService.generateEmployeeId(role));
            setBadgeNumber(authService.generateBadgeNumber());
          }
        })
        .finally(() => {
          if (isMounted) setIsGeneratingIds(false);
        });

      return () => {
        isMounted = false;
      };
    }
  }, [isOpen, role]);

  // Sync Department default based on role
  const handleRoleChange = (newRole) => {
    setRole(newRole);
    if (newRole === 'ADMIN') {
      setDepartment('Federal Cyber Command');
    } else if (newRole === 'SENIOR_INVESTIGATOR') {
      setDepartment('Financial Intelligence Unit (FIU-04)');
    } else if (newRole === 'JUNIOR_INVESTIGATOR') {
      setDepartment('Cyber Forensics Unit');
    } else if (newRole === 'ANALYST') {
      setDepartment('AI Threat Intelligence Lab');
    }
  };

  // Country selection handler
  const handleSelectCountry = (c) => {
    setSelectedCountry(c);
    setIsCountryDropdownOpen(false);
    setCountrySearch('');
  };

  // Filtered Country List
  const filteredCountries = useMemo(() => {
    if (!countrySearch.trim()) return COUNTRIES;
    const q = countrySearch.toLowerCase().trim();
    return COUNTRIES.filter(c => 
      c.name.toLowerCase().includes(q) || 
      c.code.toLowerCase().includes(q) || 
      c.dialCode.includes(q)
    );
  }, [countrySearch]);

  // Live Password Validation Criteria
  const pwdValidation = useMemo(() => {
    const hasMinLen = password.length >= 8;
    const hasUpper = /[A-Z]/.test(password);
    const hasLower = /[a-z]/.test(password);
    const hasNum = /[0-9]/.test(password);
    const hasSpecial = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password);
    const isMatch = password.length > 0 && password === confirmPassword;

    let score = 0;
    if (hasMinLen) score++;
    if (hasUpper) score++;
    if (hasLower) score++;
    if (hasNum) score++;
    if (hasSpecial) score++;

    return {
      hasMinLen,
      hasUpper,
      hasLower,
      hasNum,
      hasSpecial,
      isMatch,
      score,
      isValid: hasMinLen && hasUpper && hasLower && hasNum && hasSpecial && isMatch
    };
  }, [password, confirmPassword]);

  // Email format validation
  const isEmailValid = useMemo(() => {
    if (!email) return true;
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email.trim());
  }, [email]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setInlineError('Profile photo must be smaller than 2MB.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePhoto(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Full formatted phone
  const fullPhoneNumber = `${selectedCountry.dialCode} ${phoneDigits.trim()}`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setInlineError('');

    if (!fullName.trim()) {
      setInlineError('Full Name is required.');
      return;
    }

    if (!email.trim()) {
      setInlineError('Official Agency Email is required.');
      return;
    }

    if (!isEmailValid) {
      setInlineError('Please enter a valid official agency email address.');
      return;
    }

    if (!pwdValidation.hasMinLen || !pwdValidation.hasUpper || !pwdValidation.hasLower || !pwdValidation.hasNum || !pwdValidation.hasSpecial) {
      setInlineError('Password does not meet all security standards.');
      return;
    }

    if (password !== confirmPassword) {
      setInlineError('Passwords do not match.');
      return;
    }

    setLoading(true);

    const payload = {
      fullName: fullName.trim(),
      name: fullName.trim(),
      email: email.trim().toLowerCase(),
      phone: fullPhoneNumber,
      employeeId,
      badgeNumber,
      department: department.trim(),
      agency: agency.trim(),
      country: selectedCountry.name,
      role,
      password,
      confirmPassword,
      status,
      profilePhoto: profilePhoto || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      avatar: profilePhoto || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
    };

    try {
      const createdUser = await authService.createUser(payload, user);
      setLoading(false);

      // Trigger enterprise toast
      if (onTriggerToast) {
        onTriggerToast({
          id: Date.now(),
          type: 'success',
          title: 'User Provisioned Successfully',
          message: `${createdUser.name || fullName} has been registered as ${role} [ID: ${employeeId}].`,
          time: 'Just now'
        });
      }

      // Immediately update parent User Directory state without refreshing
      if (onUserCreated) {
        onUserCreated(createdUser);
      }

      // Reset form
      setFullName('');
      setEmail('');
      setPhoneDigits('');
      setPassword('');
      setConfirmPassword('');
      setProfilePhoto('');
      onClose();
    } catch (err) {
      setLoading(false);
      const errMsg = err.message || 'Failed to provision user. Please verify server connection.';
      setInlineError(errMsg);
      if (onTriggerToast) {
        onTriggerToast({
          id: Date.now(),
          type: 'critical',
          title: 'User Provisioning Failed',
          message: errMsg,
          time: 'Just now'
        });
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-[#0F172A] border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden text-xs max-h-[92vh] flex flex-col font-sans">
        
        {/* Modal Header */}
        <div className="p-4 border-b border-slate-800 bg-slate-900/90 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-600/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white font-['Space_Grotesk'] leading-none">
                Provision New Investigator Account
              </h3>
              <p className="text-[11px] text-slate-400 mt-1">
                Zero Trust IAM role clearance, cryptographic badge assignment & credential provisioning.
              </p>
            </div>
          </div>

          <button 
            type="button"
            onClick={onClose} 
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-5 overflow-y-auto flex-1 custom-scrollbar">
          
          {/* Inline Error Alert */}
          {inlineError && (
            <div className="p-3.5 rounded-xl bg-red-950/90 border border-red-800 text-red-200 flex items-center gap-2.5 font-mono text-xs animate-in fade-in duration-200">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{inlineError}</span>
            </div>
          )}

          {/* Section 1: Identity & Clearance */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-1 border-b border-slate-800/80">
              <Shield className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-cyan-400">
                1. Official Identity & Clearance
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                  Full Name <span className="text-red-400 font-bold ml-0.5">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Agent Sarah Connor"
                    className="w-full h-10 pl-10 pr-3.5 py-2 bg-slate-950/80 border border-slate-800 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-xs transition"
                  />
                </div>
              </div>

              {/* Official Email */}
              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                  Official Agency Email <span className="text-red-400 font-bold ml-0.5">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="investigator@interpol.int"
                    className={`w-full h-10 pl-10 pr-3.5 py-2 bg-slate-950/80 border rounded-xl text-white placeholder:text-slate-500 focus:outline-none text-xs font-mono transition ${
                      !isEmailValid ? 'border-red-600 focus:border-red-500' : 'border-slate-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500'
                    }`}
                  />
                </div>
                {!isEmailValid && (
                  <span className="text-[10px] text-red-400 font-mono mt-1 block">
                    Please enter a valid official email format.
                  </span>
                )}
              </div>
            </div>

            {/* Role & Read-Only Identifiers */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Assigned Role */}
              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                  Assigned System Role <span className="text-red-400 font-bold ml-0.5">*</span>
                </label>
                <div className="relative">
                  <select
                    value={role}
                    onChange={(e) => handleRoleChange(e.target.value)}
                    className="w-full h-10 px-3.5 pr-8 py-2 bg-slate-950/80 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500 font-semibold font-mono text-xs appearance-none cursor-pointer"
                  >
                    <option value="ADMIN">ADMIN</option>
                    <option value="SENIOR_INVESTIGATOR">SENIOR_INVESTIGATOR</option>
                    <option value="JUNIOR_INVESTIGATOR">JUNIOR_INVESTIGATOR</option>
                    <option value="ANALYST">ANALYST</option>
                  </select>
                  <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>
              </div>

              {/* Employee ID (Auto Read-Only) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-200">
                    Employee ID
                  </label>
                  <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-cyan-950 text-cyan-300 border border-cyan-800 font-bold">
                    Auto
                  </span>
                </div>
                <div className="relative">
                  <Fingerprint className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-cyan-400 pointer-events-none" />
                  <input
                    type="text"
                    readOnly
                    value={isGeneratingIds ? 'Generating...' : employeeId}
                    className="w-full h-10 pl-10 pr-3.5 py-2 bg-slate-900/90 border border-cyan-500/30 rounded-xl text-cyan-300 font-mono font-bold text-xs select-all cursor-not-allowed"
                  />
                </div>
              </div>

              {/* Badge Number (Auto Read-Only) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-200">
                    Badge Number
                  </label>
                  <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 font-bold">
                    Verified
                  </span>
                </div>
                <div className="relative">
                  <ShieldCheck className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-400 pointer-events-none" />
                  <input
                    type="text"
                    readOnly
                    value={isGeneratingIds ? 'Generating...' : badgeNumber}
                    className="w-full h-10 pl-10 pr-3.5 py-2 bg-slate-900/90 border border-emerald-500/30 rounded-xl text-emerald-300 font-mono font-bold text-xs select-all cursor-not-allowed"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Country, Phone & Department */}
          <div className="space-y-4 pt-2">
            <div className="flex items-center gap-2 pb-1 border-b border-slate-800/80">
              <Globe className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-emerald-400">
                2. Jurisdiction & International Contact
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Searchable Country Dropdown */}
              <div className="relative" ref={countryDropdownRef}>
                <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                  Country / Jurisdiction <span className="text-red-400 font-bold ml-0.5">*</span>
                </label>
                
                <button
                  type="button"
                  onClick={() => setIsCountryDropdownOpen(!isCountryDropdownOpen)}
                  className="w-full h-10 px-3.5 py-2 bg-slate-950/80 border border-slate-800 hover:border-slate-700 rounded-xl text-white flex items-center justify-between text-xs transition text-left"
                >
                  <span className="flex items-center gap-2 truncate">
                    <span className="text-base leading-none">{selectedCountry.flag}</span>
                    <span className="font-medium text-slate-100">{selectedCountry.name}</span>
                    <span className="text-slate-400 font-mono text-[11px]">({selectedCountry.dialCode})</span>
                  </span>
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                </button>

                {/* Country Search Popover */}
                {isCountryDropdownOpen && (
                  <div className="absolute left-0 right-0 top-full mt-1 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-50 overflow-hidden max-h-56 flex flex-col animate-in zoom-in-95 duration-150">
                    <div className="p-2 border-b border-slate-800 bg-slate-950">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          autoFocus
                          value={countrySearch}
                          onChange={(e) => setCountrySearch(e.target.value)}
                          placeholder="Search country or code..."
                          className="w-full pl-8 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                    </div>

                    <div className="overflow-y-auto flex-1 divide-y divide-slate-800/40">
                      {filteredCountries.length === 0 ? (
                        <div className="p-3 text-center text-slate-500 text-[11px]">
                          No country found.
                        </div>
                      ) : (
                        filteredCountries.map((c) => (
                          <button
                            key={c.code}
                            type="button"
                            onClick={() => handleSelectCountry(c)}
                            className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between hover:bg-slate-800 transition ${
                              selectedCountry.code === c.code ? 'bg-emerald-950/60 text-emerald-300' : 'text-slate-200'
                            }`}
                          >
                            <span className="flex items-center gap-2 truncate">
                              <span className="text-base">{c.flag}</span>
                              <span>{c.name}</span>
                            </span>
                            <span className="font-mono text-[11px] text-slate-400 shrink-0">
                              {c.dialCode}
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Phone Number with Country Dial Code Prefix */}
              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                  Phone Number:
                </label>
                <div className="flex rounded-xl overflow-hidden border border-slate-800 bg-slate-950/80 focus-within:border-emerald-500 focus-within:ring-1 focus-within:ring-emerald-500 transition">
                  <div className="px-3 bg-slate-900 border-r border-slate-800 flex items-center gap-1.5 shrink-0 text-slate-300 font-mono text-xs">
                    <span>{selectedCountry.flag}</span>
                    <span>{selectedCountry.dialCode}</span>
                  </div>
                  <div className="relative flex-1">
                    <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    <input
                      type="tel"
                      value={phoneDigits}
                      onChange={(e) => setPhoneDigits(e.target.value.replace(/[^\d\s-()]/g, ''))}
                      placeholder={selectedCountry.placeholder || '555 019-2831'}
                      className="w-full h-10 pl-9 pr-3.5 py-2 bg-transparent text-white placeholder:text-slate-500 focus:outline-none text-xs font-mono"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                  Agency / Taskforce:
                </label>
                <input
                  type="text"
                  value={agency}
                  onChange={(e) => setAgency(e.target.value)}
                  placeholder="INTERPOL / EU-FIU"
                  className="w-full h-10 px-3.5 py-2 bg-slate-950/80 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                  Department / Unit:
                </label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="Federal Cyber Command"
                  className="w-full h-10 px-3.5 py-2 bg-slate-950/80 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                  Initial Status:
                </label>
                <div className="relative">
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full h-10 px-3.5 pr-8 py-2 bg-slate-950/80 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500 font-mono font-bold text-xs appearance-none cursor-pointer"
                  >
                    <option value="Active">Active (Provisioned)</option>
                    <option value="Disabled">Disabled (Suspended)</option>
                  </select>
                  <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Credentials & Password Strength */}
          <div className="space-y-4 pt-2">
            <div className="flex items-center gap-2 pb-1 border-b border-slate-800/80">
              <Lock className="w-3.5 h-3.5 text-purple-400" />
              <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-purple-400">
                3. Security Credentials & Policy Enforcement
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Password */}
              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                  Security Password <span className="text-red-400 font-bold ml-0.5">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 8 characters"
                    className="w-full h-10 pl-10 pr-10 py-2 bg-slate-950/80 border border-slate-800 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 text-xs font-mono transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition"
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                  Confirm Password <span className="text-red-400 font-bold ml-0.5">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-type password"
                    className="w-full h-10 pl-10 pr-10 py-2 bg-slate-950/80 border border-slate-800 rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 text-xs font-mono transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition"
                    title={showConfirmPassword ? 'Hide password' : 'Show password'}
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Password Strength Checklist & Bar */}
            {password.length > 0 && (
              <div className="p-3.5 rounded-xl bg-slate-950/90 border border-slate-800 space-y-2.5 animate-in fade-in duration-150">
                {/* Strength Meter Bar */}
                <div>
                  <div className="flex items-center justify-between text-[11px] mb-1 font-mono">
                    <span className="text-slate-400">Password Complexity:</span>
                    <span className={`font-bold ${
                      pwdValidation.score <= 2 ? 'text-red-400' : pwdValidation.score <= 4 ? 'text-amber-400' : 'text-emerald-400'
                    }`}>
                      {pwdValidation.score <= 2 ? 'Weak' : pwdValidation.score <= 4 ? 'Moderate' : 'Enterprise Secure'}
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-300 ${
                        pwdValidation.score <= 2 
                          ? 'bg-red-500 w-1/4' 
                          : pwdValidation.score <= 4 
                          ? 'bg-amber-500 w-3/4' 
                          : 'bg-emerald-400 w-full'
                      }`}
                    />
                  </div>
                </div>

                {/* Live Requirements Checklist */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] pt-1">
                  <div className={`flex items-center gap-1.5 ${pwdValidation.hasMinLen ? 'text-emerald-400 font-medium' : 'text-slate-500'}`}>
                    <Check className={`w-3.5 h-3.5 ${pwdValidation.hasMinLen ? 'text-emerald-400' : 'text-slate-600'}`} />
                    <span>8+ Characters</span>
                  </div>

                  <div className={`flex items-center gap-1.5 ${pwdValidation.hasUpper ? 'text-emerald-400 font-medium' : 'text-slate-500'}`}>
                    <Check className={`w-3.5 h-3.5 ${pwdValidation.hasUpper ? 'text-emerald-400' : 'text-slate-600'}`} />
                    <span>Uppercase (A-Z)</span>
                  </div>

                  <div className={`flex items-center gap-1.5 ${pwdValidation.hasLower ? 'text-emerald-400 font-medium' : 'text-slate-500'}`}>
                    <Check className={`w-3.5 h-3.5 ${pwdValidation.hasLower ? 'text-emerald-400' : 'text-slate-600'}`} />
                    <span>Lowercase (a-z)</span>
                  </div>

                  <div className={`flex items-center gap-1.5 ${pwdValidation.hasNum ? 'text-emerald-400 font-medium' : 'text-slate-500'}`}>
                    <Check className={`w-3.5 h-3.5 ${pwdValidation.hasNum ? 'text-emerald-400' : 'text-slate-600'}`} />
                    <span>Number (0-9)</span>
                  </div>

                  <div className={`flex items-center gap-1.5 ${pwdValidation.hasSpecial ? 'text-emerald-400 font-medium' : 'text-slate-500'}`}>
                    <Check className={`w-3.5 h-3.5 ${pwdValidation.hasSpecial ? 'text-emerald-400' : 'text-slate-600'}`} />
                    <span>Special (!@#$)</span>
                  </div>

                  <div className={`flex items-center gap-1.5 ${pwdValidation.isMatch ? 'text-emerald-400 font-medium' : 'text-slate-500'}`}>
                    <Check className={`w-3.5 h-3.5 ${pwdValidation.isMatch ? 'text-emerald-400' : 'text-slate-600'}`} />
                    <span>Passwords Match</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Profile Photo Upload */}
          <div>
            <label className="block text-xs font-semibold text-slate-200 mb-1.5">
              Profile Photo Avatar (Optional):
            </label>
            <div className="p-3 rounded-xl bg-slate-950/80 border border-dashed border-slate-800 text-center relative cursor-pointer hover:border-emerald-500 transition">
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleFileChange} 
                className="absolute inset-0 opacity-0 cursor-pointer" 
              />
              <div className="flex items-center justify-center gap-2 text-slate-400">
                <Upload className="w-4 h-4 text-emerald-400" />
                <span className="font-mono text-[11px]">
                  {profilePhoto ? '✓ Photo selected & ready for upload' : 'Click or drop image file (.png, .jpg)'}
                </span>
              </div>
            </div>
          </div>

          {/* Modal Action Buttons */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-5 rounded-xl bg-slate-800 text-slate-300 hover:text-white font-semibold transition text-xs flex items-center justify-center"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="h-10 px-6 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white font-bold transition shadow-lg shadow-emerald-950/50 text-xs flex items-center justify-center gap-2 font-['Space_Grotesk'] tracking-wide"
            >
              {loading ? (
                <span className="flex items-center gap-2 font-mono text-white">
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  Provisioning User...
                </span>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>Create User Account</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
