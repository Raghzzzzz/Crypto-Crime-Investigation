import React, { useState, useEffect, useCallback, useRef } from 'react';
import confetti from 'canvas-confetti';
import useAuth from '../hooks/useAuth';
import EvidencePreviewModal from '../components/EvidencePreviewModal';
import caseService from '../services/caseService';
import evidenceService from '../services/evidenceService';
import inboxService from '../services/inboxService';
import Loader from '../components/common/Loader';
import PermissionGate from '../components/common/PermissionGate';
import { 
  Briefcase, 
  Plus, 
  Search, 
  UserCheck, 
  ChevronRight, 
  X, 
  AlertTriangle, 
  RefreshCw, 
  Trash2, 
  Upload, 
  Paperclip, 
  Copy, 
  Check, 
  UserPlus, 
  UserMinus, 
  MessageSquare, 
  Send, 
  CornerDownRight, 
  Edit2, 
  Share2, 
  Activity, 
  Award,
  FolderLock,
  ShieldCheck,
  Users,
  Eye,
  Download,
  FileCode
} from 'lucide-react';

const ALLOWED_EXTENSIONS = ['.pdf', '.png', '.jpg', '.jpeg', '.csv', '.xlsx', '.docx', '.txt', '.zip'];
const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB max per file

const formatBytes = (bytes, decimals = 2) => {
  if (!+bytes) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
};

const readFileAsBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
};

export default function CasesView() {
  const { user, userRole } = useAuth();
  const [casesList, setCasesList] = useState([]);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchCase, setSearchCase] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCaseDetail, setSelectedCaseDetail] = useState(null);
  const [activeCaseTab, setActiveCaseTab] = useState('overview'); // 'overview' | 'team' | 'timeline' | 'discussion'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [createError, setCreateError] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  // New Case Form State
  const [newWallet, setNewWallet] = useState('');
  const [newCrimeType, setNewCrimeType] = useState('Money Laundering');
  const [newRisk, setNewRisk] = useState('CRITICAL');
  const [newAmount, setNewAmount] = useState('$5.4M');
  const [newNotes, setNewNotes] = useState('');

  // Initial Evidence State
  const [attachedFiles, setAttachedFiles] = useState([]);
  const [fileValidationError, setFileValidationError] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [copiedHash, setCopiedHash] = useState(null);
  const fileInputRef = useRef(null);

  // Case Collaboration Detail State (Team, Timeline, Discussions, Evidence Review)
  const [caseTeam, setCaseTeam] = useState(null);
  const [caseTimeline, setCaseTimeline] = useState([]);
  const [caseDiscussions, setCaseDiscussions] = useState([]);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('JUNIOR_INVESTIGATOR');
  const [inviteMessage, setInviteMessage] = useState('');
  const [invitePriority, setInvitePriority] = useState('HIGH');
  const [transferLeadName, setTransferLeadName] = useState('');
  const [transferLeadEmail, setTransferLeadEmail] = useState('');
  
  // Discussion Input State
  const [newCommentText, setNewCommentText] = useState('');
  const [replyingTo, setReplyingTo] = useState(null);
  const [editingMessageId, setEditingMessageId] = useState(null);
  const [editingContent, setEditingContent] = useState('');
  const [discussionSearch, setDiscussionSearch] = useState('');

  // Evidence Review Modal State
  const [reviewingEvidence, setReviewingEvidence] = useState(null);
  const [reviewStatus, setReviewStatus] = useState('VERIFIED');
  const [reviewComments, setReviewComments] = useState('');
  const [previewItem, setPreviewItem] = useState(null);

  const fetchCasesData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await caseService.getCases();
      const payload = Array.isArray(res?.data)
        ? res.data
        : Array.isArray(res?.cases)
        ? res.cases
        : Array.isArray(res)
        ? res
        : [];
      setCasesList(payload);
    } catch (err) {
      console.error('Cases API error:', err.message);
      setError('Unable to fetch live cases from backend database. Click Retry to reconnect.');
      setCasesList([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCasesData();
  }, [fetchCasesData]);

  // Real-time synchronization event listener
  useEffect(() => {
    const handleCaseSync = () => {
      fetchCasesData();
    };
    window.addEventListener('sentinel-case-sync', handleCaseSync);
    return () => {
      window.removeEventListener('sentinel-case-sync', handleCaseSync);
    };
  }, [fetchCasesData]);

  // Load detailed case sub-resources when modal opens or tab changes
  const loadCaseSubResources = useCallback(async (c) => {
    if (!c) return;
    const caseId = c.id || c.caseNumber;
    try {
      const [teamRes, timelineRes, discRes] = await Promise.allSettled([
        caseService.getCaseTeam(caseId),
        caseService.getCaseTimeline(caseId),
        caseService.getCaseDiscussions(caseId)
      ]);

      if (teamRes.status === 'fulfilled') {
        setCaseTeam(teamRes.value?.data || teamRes.value);
      }
      if (timelineRes.status === 'fulfilled') {
        setCaseTimeline(timelineRes.value?.data || timelineRes.value || []);
      }
      if (discRes.status === 'fulfilled') {
        setCaseDiscussions(discRes.value?.data || discRes.value || []);
      }
    } catch (err) {
      console.warn('Sub-resource fetch error:', err);
    }
  }, []);

  useEffect(() => {
    if (selectedCaseDetail) {
      loadCaseSubResources(selectedCaseDetail);
    }
  }, [selectedCaseDetail, loadCaseSubResources]);

  // Listen to discussion and timeline real-time sync events
  useEffect(() => {
    const handleDiscussionSync = () => {
      if (selectedCaseDetail) loadCaseSubResources(selectedCaseDetail);
    };
    const handleTimelineSync = () => {
      if (selectedCaseDetail) loadCaseSubResources(selectedCaseDetail);
    };
    window.addEventListener('sentinel-discussion-sync', handleDiscussionSync);
    window.addEventListener('sentinel-timeline-sync', handleTimelineSync);
    return () => {
      window.removeEventListener('sentinel-discussion-sync', handleDiscussionSync);
      window.removeEventListener('sentinel-timeline-sync', handleTimelineSync);
    };
  }, [selectedCaseDetail, loadCaseSubResources]);

  const filteredCases = casesList.filter((c) => {
    const caseId = c.caseNumber || c.id || '';
    const targetAddress = c.targetAddress || c.wallet || '';
    const title = c.title || c.crimeType || '';
    const status = c.status || 'Active';

    const matchesStatus = filterStatus === 'ALL' || status.toUpperCase().includes(filterStatus);
    const matchesSearch = caseId.toLowerCase().includes(searchCase.toLowerCase()) || 
                          targetAddress.toLowerCase().includes(searchCase.toLowerCase()) ||
                          title.toLowerCase().includes(searchCase.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const resetForm = () => {
    setNewWallet('');
    setNewAmount('$5.4M');
    setNewNotes('');
    setNewCrimeType('Money Laundering');
    setNewRisk('CRITICAL');
    setAttachedFiles([]);
    setFileValidationError(null);
    setCreateError(null);
    setUploadProgress(0);
  };

  // Process and validate files for initial evidence attachment
  const handleAddFiles = (fileList) => {
    setFileValidationError(null);
    const filesArray = Array.from(fileList);
    const validNewFiles = [];

    for (const file of filesArray) {
      const ext = '.' + file.name.split('.').pop().toLowerCase();
      
      // 1. Format validation
      if (!ALLOWED_EXTENSIONS.includes(ext)) {
        setFileValidationError(`File '${file.name}' has an unsupported extension (${ext}). Allowed formats: ${ALLOWED_EXTENSIONS.join(', ')}`);
        return;
      }

      // 2. Maximum file size validation
      if (file.size > MAX_FILE_SIZE_BYTES) {
        setFileValidationError(`File '${file.name}' (${formatBytes(file.size)}) exceeds maximum limit of 25MB.`);
        return;
      }

      // 3. Duplicate file detection
      const isDuplicate = attachedFiles.some(
        f => f.name.toLowerCase() === file.name.toLowerCase() && f.size === file.size
      );
      if (isDuplicate) {
        setFileValidationError(`File '${file.name}' is already attached to this docket.`);
        return;
      }

      validNewFiles.push(file);
    }

    if (validNewFiles.length > 0) {
      setAttachedFiles((prev) => [...prev, ...validNewFiles]);
    }
  };

  const handleRemoveFile = (indexToRemove) => {
    setAttachedFiles((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleAddFiles(e.dataTransfer.files);
    }
  };

  const handleCopyHash = (hash, id) => {
    if (!hash) return;
    navigator.clipboard.writeText(hash);
    setCopiedHash(id);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  const handleCreateCase = async (e) => {
    e.preventDefault();
    if (!newWallet.trim()) return;
    if (submitting) return;

    setSubmitting(true);
    setCreateError(null);
    setUploadProgress(15);

    try {
      const encodedEvidenceFiles = [];
      if (attachedFiles.length > 0) {
        setUploadProgress(35);
        for (let i = 0; i < attachedFiles.length; i++) {
          const file = attachedFiles[i];
          const base64Data = await readFileAsBase64(file);
          encodedEvidenceFiles.push({
            fileName: file.name,
            fileContent: base64Data,
            fileSize: formatBytes(file.size),
            mimeType: file.type || 'application/octet-stream'
          });
          setUploadProgress(35 + Math.round(((i + 1) / attachedFiles.length) * 35));
        }
      }

      setUploadProgress(80);

      const parseAmountToUSD = (val) => {
        if (!val) return 5400000;
        const cleaned = String(val).replace(/[$,\s]/g, '').toLowerCase();
        if (cleaned.endsWith('m')) {
          return (parseFloat(cleaned) || 5.4) * 1000000;
        }
        if (cleaned.endsWith('k')) {
          return (parseFloat(cleaned) || 100) * 1000;
        }
        if (cleaned.endsWith('b')) {
          return (parseFloat(cleaned) || 1) * 1000000000;
        }
        return parseFloat(cleaned) || 5400000;
      };

      const newCasePayload = {
        title: `${newCrimeType} - ${newWallet.slice(0, 8)}...`,
        targetAddress: newWallet.trim(),
        riskLevel: newRisk,
        description: newNotes || `${newCrimeType} investigation docket.`,
        illicitVolumeUSD: parseAmountToUSD(newAmount),
        evidenceFiles: encodedEvidenceFiles
      };

      const res = await caseService.createCase(newCasePayload);
      setUploadProgress(100);

      const created = res?.data || res;
      if (created && (created.id || created.caseNumber)) {
        setCasesList((prev) => [created, ...prev]);
      } else {
        await fetchCasesData();
      }

      setIsModalOpen(false);
      resetForm();

      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 }
      });
    } catch (err) {
      console.error('Case creation error:', err.message);
      setCreateError(err.message || 'Failed to create case docket. Please try again.');
    } finally {
      setSubmitting(false);
      setUploadProgress(0);
    }
  };

  const handleDeleteCase = async (caseId) => {
    try {
      await caseService.deleteCase(caseId);
    } catch (err) {
      console.warn('Delete case API warning:', err.message);
    }
    setCasesList((prev) => prev.filter(c => (c.id !== caseId && c.caseNumber !== caseId)));
    if (selectedCaseDetail?.id === caseId || selectedCaseDetail?.caseNumber === caseId) {
      setSelectedCaseDetail(null);
    }
  };

  // --- Collaboration Actions ---
  const handleSendInvitation = async (e) => {
    e.preventDefault();
    if (!selectedCaseDetail || !inviteEmail.trim()) return;

    try {
      await inboxService.sendInvitation({
        caseId: selectedCaseDetail.id || selectedCaseDetail.caseNumber,
        targetEmail: inviteEmail.trim(),
        targetRole: inviteRole,
        message: inviteMessage || `Collaborate on case ${selectedCaseDetail.caseNumber}`,
        priority: invitePriority
      });

      setIsInviteModalOpen(false);
      setInviteEmail('');
      setInviteMessage('');
      confetti({ particleCount: 50, spread: 50, origin: { y: 0.6 } });
      await loadCaseSubResources(selectedCaseDetail);
    } catch (err) {
      alert(`Failed to send invitation: ${err.message}`);
    }
  };

  const handleRemoveMember = async (memberIdOrName) => {
    if (!selectedCaseDetail) return;
    if (!window.confirm(`Are you sure you want to remove ${memberIdOrName} from this case taskforce?`)) return;

    try {
      await caseService.removeTeamMember(selectedCaseDetail.id || selectedCaseDetail.caseNumber, memberIdOrName);
      await loadCaseSubResources(selectedCaseDetail);
    } catch (err) {
      alert(`Failed to remove team member: ${err.message}`);
    }
  };

  const handleTransferOwnership = async (e) => {
    e.preventDefault();
    if (!selectedCaseDetail || !transferLeadName.trim()) return;

    try {
      await caseService.transferOwnership(selectedCaseDetail.id || selectedCaseDetail.caseNumber, {
        name: transferLeadName.trim(),
        email: transferLeadEmail.trim()
      });
      setIsTransferModalOpen(false);
      setTransferLeadName('');
      setTransferLeadEmail('');
      await loadCaseSubResources(selectedCaseDetail);
      await fetchCasesData();
    } catch (err) {
      alert(`Failed to transfer case ownership: ${err.message}`);
    }
  };

  const handlePostDiscussion = async (e) => {
    e.preventDefault();
    if (!selectedCaseDetail || !newCommentText.trim()) return;

    try {
      await caseService.addCaseDiscussion(selectedCaseDetail.id || selectedCaseDetail.caseNumber, {
        content: newCommentText.trim(),
        parentId: replyingTo?.id || null
      });
      setNewCommentText('');
      setReplyingTo(null);
      await loadCaseSubResources(selectedCaseDetail);
    } catch (err) {
      alert(`Failed to post discussion message: ${err.message}`);
    }
  };

  const handleUpdateDiscussion = async (messageId) => {
    if (!selectedCaseDetail || !editingContent.trim()) return;

    try {
      await caseService.updateCaseDiscussion(selectedCaseDetail.id || selectedCaseDetail.caseNumber, messageId, editingContent.trim());
      setEditingMessageId(null);
      setEditingContent('');
      await loadCaseSubResources(selectedCaseDetail);
    } catch (err) {
      alert(`Failed to update discussion message: ${err.message}`);
    }
  };

  const handleDeleteDiscussion = async (messageId) => {
    if (!selectedCaseDetail) return;
    if (!window.confirm('Delete this message from the case discussion?')) return;

    try {
      await caseService.deleteCaseDiscussion(selectedCaseDetail.id || selectedCaseDetail.caseNumber, messageId);
      await loadCaseSubResources(selectedCaseDetail);
    } catch (err) {
      alert(`Failed to delete discussion message: ${err.message}`);
    }
  };

  const handleReviewEvidence = async (e) => {
    e.preventDefault();
    if (!reviewingEvidence) return;

    try {
      await evidenceService.reviewEvidence(reviewingEvidence.id || reviewingEvidence.exhibitNumber, {
        status: reviewStatus,
        comments: reviewComments.trim()
      });

      // Update in local modal
      if (selectedCaseDetail?.evidence) {
        selectedCaseDetail.evidence = selectedCaseDetail.evidence.map(ev => 
          (ev.id === reviewingEvidence.id || ev.exhibitNumber === reviewingEvidence.exhibitNumber)
            ? { ...ev, status: reviewStatus, reviewerName: user?.name, reviewDate: new Date().toISOString(), reviewComments }
            : ev
        );
      }

      setReviewingEvidence(null);
      setReviewComments('');
      confetti({ particleCount: 50, spread: 40, origin: { y: 0.7 } });
      await loadCaseSubResources(selectedCaseDetail);
    } catch (err) {
      alert(`Failed to record evidence review: ${err.message}`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center p-12">
        <Loader text="Fetching Active Case Dockets & Seizure Files..." />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Error Alert with Retry */}
      {error && (
        <div className="p-3.5 rounded-xl bg-amber-950/60 border border-amber-800 text-amber-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={fetchCasesData}
            className="px-3 py-1 rounded-lg bg-amber-900 hover:bg-amber-800 text-white font-mono text-[11px] flex items-center gap-1 transition"
          >
            <RefreshCw className="w-3 h-3" /> Retry Sync
          </button>
        </div>
      )}

      {/* Header Toolbar */}
      <div className="glass-panel p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white font-['Space_Grotesk'] mb-1 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-cyan-400" />
            Cybercrime Case Management Directory
          </h1>
          <p className="text-xs text-slate-400">
            Active FIU & Law Enforcement seizure cases, investigator assignments, target asset tracking, collaborative discussions, and initial evidence exhibits.
          </p>
        </div>

        <PermissionGate permission="cases:create">
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition flex items-center gap-2 shadow-lg shadow-blue-900/30 hover:scale-[1.02]"
          >
            <Plus className="w-4 h-4" />
            File New Investigation Case
          </button>
        </PermissionGate>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            value={searchCase}
            onChange={(e) => setSearchCase(e.target.value)}
            placeholder="Search Case ID, wallet address, or investigator..."
            className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>

        <div className="flex items-center gap-2">
          {['ALL', 'ACTIVE', 'UNDER_INVESTIGATION', 'LEGAL_HOLD', 'CLOSED'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                filterStatus === st
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {filteredCases.length === 0 ? (
        <div className="glass-panel p-12 text-center text-slate-400 text-xs font-mono">
          No Investigation Cases Found in Docket Registry
        </div>
      ) : (
        /* Cases Cards Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCases.map((c) => (
            <div key={c.id || c.caseNumber} className="glass-panel p-5 space-y-4 hover:border-cyan-500/40 transition">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <span className="text-xs font-mono font-bold text-cyan-400">{c.caseNumber || c.id}</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                  c.riskLevel === 'CRITICAL' || c.risk === 'CRITICAL' ? 'bg-red-950 text-red-400 border border-red-800' : 'bg-amber-950 text-amber-400 border border-amber-800'
                }`}>
                  {c.riskLevel || c.risk || 'HIGH'}
                </span>
              </div>

              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-mono">Crime Category:</span>
                  <div className="font-semibold text-white mt-0.5">{c.title || c.crimeType || 'Money Laundering'}</div>
                </div>

                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-mono">Target Wallet:</span>
                  <div className="font-mono text-slate-300 mt-0.5 truncate">{c.targetAddress || c.wallet || '0x71C7...976F'}</div>
                </div>

                <div className="flex justify-between items-center pt-2">
                  <span className="text-[10px] text-slate-400">Total Laundered Amount:</span>
                  <span className="font-mono font-bold text-emerald-400">
                    {c.amount || (c.illicitVolumeUSD ? `$${c.illicitVolumeUSD.toLocaleString()} USD` : '$485,000 USD')}
                  </span>
                </div>

                {/* Initial Evidence Badge if attached */}
                {c.evidence && c.evidence.length > 0 && (
                  <div className="flex items-center gap-1.5 pt-1 text-[11px] text-cyan-400 font-mono">
                    <FolderLock className="w-3.5 h-3.5" />
                    <span>{c.evidence.length} Evidence Exhibit(s) Linked</span>
                  </div>
                )}

                <div className="flex justify-between items-center pt-1 border-t border-slate-800/60">
                  <span className="text-[10px] text-slate-400 flex items-center gap-1">
                    <UserCheck className="w-3 h-3 text-cyan-400" />
                    {c.leadInvestigator?.name || c.assignedAgent || c.investigator || 'Senior Investigator M. Ross'}
                  </span>
                  <span className="text-[9px] text-slate-500">{c.createdAt ? new Date(c.createdAt).toLocaleDateString() : 'Active'}</span>
                </div>
              </div>

              <div className="pt-2 flex items-center gap-2">
                <button
                  onClick={() => {
                    setSelectedCaseDetail(c);
                    setActiveCaseTab('overview');
                  }}
                  className="flex-1 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500 text-xs font-semibold text-slate-200 hover:text-cyan-400 transition flex items-center justify-center gap-1"
                >
                  Open Case Vault <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <PermissionGate permission="cases:close">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteCase(c.id || c.caseNumber);
                    }}
                    className="p-2 rounded-xl bg-red-950/60 border border-red-900/60 text-red-400 hover:bg-red-900 transition"
                    title="Archive Case Docket"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </PermissionGate>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* File New Case Modal with Initial Evidence Upload */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-[#0F172A] border border-cyan-500/40 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/90 shrink-0">
              <div className="flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-cyan-400" />
                <h3 className="text-sm font-bold text-white font-['Space_Grotesk']">
                  File New Cybercrime Investigation Case
                </h3>
              </div>
              <button onClick={() => { setIsModalOpen(false); resetForm(); }} className="p-1 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCase} className="p-6 space-y-4 text-xs overflow-y-auto flex-1">
              <div>
                <label className="text-slate-300 font-medium block mb-1">Target Wallet Address (Required):</label>
                <input
                  type="text"
                  required
                  value={newWallet}
                  onChange={(e) => setNewWallet(e.target.value)}
                  placeholder="Enter 0x address, Bitcoin SegWit (bc1q), or Solana address..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-medium block mb-1">Crime Category:</label>
                  <select
                    value={newCrimeType}
                    onChange={(e) => setNewCrimeType(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-cyan-500"
                  >
                    <option value="Money Laundering">Money Laundering</option>
                    <option value="Ransomware (LockBit)">Ransomware</option>
                    <option value="Darknet Vendor">Darknet Vendor</option>
                    <option value="Sanction Evasion">Sanction Evasion</option>
                    <option value="DeFi Flash Loan Exploit">DeFi Exploit</option>
                    <option value="Phishing & Scam Ring">Phishing/Scam</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-300 font-medium block mb-1">Threat Risk Level:</label>
                  <select
                    value={newRisk}
                    onChange={(e) => setNewRisk(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-cyan-500"
                  >
                    <option value="CRITICAL">CRITICAL (Score 90+)</option>
                    <option value="HIGH">HIGH (Score 70-89)</option>
                    <option value="MEDIUM">MEDIUM (Score 40-69)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-300 font-medium block mb-1">Estimated Laundered Amount ($ USD):</label>
                <input
                  type="text"
                  value={newAmount}
                  onChange={(e) => setNewAmount(e.target.value)}
                  placeholder="e.g. $5.4M"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 font-mono text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="text-slate-300 font-medium block mb-1">Initial Case Intelligence Notes:</label>
                <textarea
                  rows={2}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Enter initial investigator witness notes or zero-knowledge proof details..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              {/* Initial Evidence Upload Section */}
              <div className="pt-2 border-t border-slate-800/80 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-slate-200 font-bold text-xs flex items-center gap-2">
                    <FolderLock className="w-4 h-4 text-cyan-400" />
                    Initial Evidence Exhibits (Optional)
                  </label>
                  <span className="text-[10px] text-slate-400 font-mono">
                    Supported: PDF, PNG, JPG, CSV, XLSX, DOCX, TXT, ZIP
                  </span>
                </div>

                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all ${
                    isDragging
                      ? 'border-cyan-400 bg-cyan-950/40 text-cyan-300 scale-[1.01]'
                      : 'border-slate-800 hover:border-cyan-500/60 bg-slate-950/60 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={(e) => {
                      if (e.target.files && e.target.files.length > 0) {
                        handleAddFiles(e.target.files);
                      }
                    }}
                    multiple
                    accept=".pdf,.png,.jpg,.jpeg,.csv,.xlsx,.docx,.txt,.zip"
                    className="hidden"
                  />
                  <div className="flex flex-col items-center justify-center gap-1.5 pointer-events-none">
                    <div className="w-8 h-8 rounded-lg bg-cyan-950/60 border border-cyan-800 flex items-center justify-center text-cyan-400">
                      <Upload className="w-4 h-4" />
                    </div>
                    <span className="font-semibold text-[11px] text-slate-200">
                      Drag & drop evidence files here, or <span className="text-cyan-400 underline">browse</span>
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">
                      Max file size: 25MB • Automatic SHA-256 generation on intake
                    </span>
                  </div>
                </div>

                {fileValidationError && (
                  <div className="p-2.5 rounded-xl bg-amber-950/60 border border-amber-800 text-amber-300 text-[11px] flex items-center gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>{fileValidationError}</span>
                  </div>
                )}

                {attachedFiles.length > 0 && (
                  <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                    <span className="text-[10px] uppercase font-mono text-slate-400">
                      Attached Exhibits ({attachedFiles.length}):
                    </span>
                    {attachedFiles.map((file, index) => (
                      <div
                        key={`${file.name}-${index}`}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Paperclip className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                          <span className="font-medium text-slate-200 truncate">{file.name}</span>
                          <span className="text-[10px] font-mono text-slate-400 shrink-0">
                            ({formatBytes(file.size)})
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveFile(index);
                          }}
                          className="p-1 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 transition"
                          title="Remove file"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {submitting && uploadProgress > 0 && (
                <div className="space-y-1.5 p-3 rounded-xl bg-slate-900 border border-cyan-500/40 animate-pulse">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-cyan-300 font-mono">
                      Ingesting initial evidence & computing SHA-256 hashes...
                    </span>
                    <span className="text-cyan-400 font-mono font-bold">{uploadProgress}%</span>
                  </div>
                  <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-blue-600 to-cyan-400 h-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {createError && (
                <div className="p-3 rounded-xl bg-red-950/60 border border-red-800 text-red-300 text-[11px] flex items-center gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                  <span>{createError}</span>
                </div>
              )}

              <div className="pt-3 flex justify-end gap-2 border-t border-slate-800/80 shrink-0">
                <button
                  type="button"
                  onClick={() => { setIsModalOpen(false); resetForm(); }}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white font-semibold text-xs transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs transition shadow-lg shadow-blue-900/40 flex items-center gap-2"
                >
                  {submitting ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      Filing Case & Ingesting Evidence...
                    </>
                  ) : (
                    'Create Case Docket'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Comprehensive Case Collaboration & Vault Details Modal */}
      {selectedCaseDetail && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-4xl bg-[#0F172A] border border-cyan-500/40 rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/90 shrink-0">
              <div className="flex items-center gap-2.5">
                <Briefcase className="w-5 h-5 text-cyan-400" />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-cyan-400">{selectedCaseDetail.caseNumber || selectedCaseDetail.id}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-red-950 text-red-400 border border-red-800 font-bold">
                      {selectedCaseDetail.riskLevel || selectedCaseDetail.risk || 'CRITICAL'}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-white font-['Space_Grotesk'] mt-0.5">
                    {selectedCaseDetail.title || selectedCaseDetail.crimeType}
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedCaseDetail(null)}
                  className="p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center gap-2 px-6 pt-3 border-b border-slate-800/80 bg-slate-950/40 shrink-0">
              {[
                { id: 'overview', label: 'Docket Overview & Evidence', icon: FolderLock },
                { id: 'team', label: `Taskforce Team (${(caseTeam?.allMembers?.length) || 1})`, icon: Users },
                { id: 'timeline', label: `Chronological Timeline (${caseTimeline.length})`, icon: Activity },
                { id: 'discussion', label: `Discussions (${caseDiscussions.length})`, icon: MessageSquare }
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveCaseTab(tab.id)}
                    className={`px-4 py-2.5 text-xs font-medium border-b-2 transition flex items-center gap-2 ${
                      activeCaseTab === tab.id
                        ? 'border-cyan-400 text-cyan-300 font-bold'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Tab Contents */}
            <div className="p-6 overflow-y-auto flex-1 text-xs space-y-4">
              {/* ============================================================ */}
              {/* TAB 1: DOCKET OVERVIEW & EVIDENCE EXHIBITS */}
              {/* ============================================================ */}
              {activeCaseTab === 'overview' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-mono">
                    <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                      <span className="text-slate-400 text-[10px] block">Target Wallet:</span>
                      <span className="text-white font-bold break-all">{selectedCaseDetail.targetAddress || selectedCaseDetail.wallet}</span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                      <span className="text-slate-400 text-[10px] block">Laundered Volume:</span>
                      <span className="text-emerald-400 font-bold text-sm">
                        {selectedCaseDetail.amount || (selectedCaseDetail.illicitVolumeUSD ? `$${selectedCaseDetail.illicitVolumeUSD.toLocaleString()} USD` : '$5,400,000 USD')}
                      </span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                      <span className="text-slate-400 text-[10px] block">Lead Case Agent:</span>
                      <span className="text-cyan-300 font-sans font-medium">
                        {selectedCaseDetail.leadInvestigator?.name || selectedCaseDetail.assignedAgent || 'Senior Investigator M. Ross'}
                      </span>
                    </div>
                  </div>

                  {selectedCaseDetail.description && (
                    <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/80">
                      <span className="text-slate-400 text-[10px] font-mono uppercase block mb-1">Intelligence Dossier Summary:</span>
                      <p className="text-slate-200 leading-relaxed font-sans">{selectedCaseDetail.description}</p>
                    </div>
                  )}

                  {/* Linked Evidence Exhibits */}
                  <div className="space-y-3 pt-2 border-t border-slate-800">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white font-sans flex items-center gap-1.5">
                        <FolderLock className="w-4 h-4 text-cyan-400" />
                        Linked Evidence Exhibits ({selectedCaseDetail.evidence?.length || 0})
                      </span>
                      <span className="text-[10px] text-emerald-400 flex items-center gap-1 font-mono">
                        <ShieldCheck className="w-3.5 h-3.5" /> FIPS 180-4 Cryptographic Chain of Custody
                      </span>
                    </div>

                    {selectedCaseDetail.evidence && selectedCaseDetail.evidence.length > 0 ? (
                      <div className="space-y-3">
                        {selectedCaseDetail.evidence.map((ev) => {
                          const isSenior = userRole === 'SENIOR_INVESTIGATOR';
                          return (
                            <div key={ev.id || ev.exhibitNumber} className="p-4 rounded-xl bg-slate-950 border border-slate-800/90 space-y-2">
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <Paperclip className="w-4 h-4 text-cyan-400 shrink-0" />
                                  <span className="font-bold text-slate-200">{ev.fileName}</span>
                                  <span className="text-[10px] font-mono text-slate-400">({ev.fileSize})</span>
                                </div>

                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setPreviewItem({ ...ev, caseId: selectedCaseDetail.caseNumber || selectedCaseDetail.id })}
                                    className="px-2.5 py-1 rounded-lg bg-cyan-600/20 hover:bg-cyan-600 text-cyan-300 hover:text-white text-[11px] font-medium transition flex items-center gap-1 border border-cyan-500/40"
                                  >
                                    <Eye className="w-3 h-3" /> View Full File
                                  </button>

                                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                                    ev.status === 'VERIFIED'
                                      ? 'bg-emerald-950 text-emerald-400 border-emerald-800'
                                      : ev.status === 'REJECTED'
                                      ? 'bg-red-950 text-red-400 border-red-800'
                                      : ev.status === 'NEEDS_REVISION'
                                      ? 'bg-amber-950 text-amber-400 border-amber-800'
                                      : 'bg-blue-950 text-blue-400 border-blue-800'
                                  }`}>
                                    {ev.status || 'VERIFIED'}
                                  </span>

                                  {/* Senior Investigator Review Action Trigger */}
                                  {isSenior && (
                                    <button
                                      onClick={() => {
                                        setReviewingEvidence(ev);
                                        setReviewStatus(ev.status || 'VERIFIED');
                                        setReviewComments(ev.reviewComments || '');
                                      }}
                                      className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-medium transition flex items-center gap-1"
                                    >
                                      <Award className="w-3 h-3" /> Review Exhibit
                                    </button>
                                  )}
                                </div>
                              </div>

                              {ev.sha256Hash && (
                                <div className="flex items-center justify-between bg-slate-900/90 p-2 rounded-lg text-[10px] font-mono border border-slate-800/80">
                                  <span className="text-slate-400 truncate max-w-[500px]">
                                    SHA-256: <strong className="text-cyan-300 font-mono">{ev.sha256Hash}</strong>
                                  </span>
                                  <button
                                    onClick={() => handleCopyHash(ev.sha256Hash, ev.id)}
                                    className="text-slate-400 hover:text-white p-1"
                                    title="Copy SHA-256 Hash"
                                  >
                                    {copiedHash === ev.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                                  </button>
                                </div>
                              )}

                              {ev.reviewerName && (
                                <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-800 text-[10px] text-slate-300 space-y-0.5">
                                  <div className="flex justify-between text-slate-400 font-mono">
                                    <span>Reviewed by: <strong className="text-cyan-300">{ev.reviewerName}</strong></span>
                                    <span>{ev.reviewDate ? new Date(ev.reviewDate).toLocaleDateString() : ''}</span>
                                  </div>
                                  {ev.reviewComments && <p className="text-slate-300 italic">"{ev.reviewComments}"</p>}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="p-6 text-center text-slate-500 text-[11px] bg-slate-950/60 rounded-xl border border-slate-800/60">
                        No initial evidence exhibits attached to this docket.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* TAB 2: INVESTIGATION TASKFORCE TEAM MANAGEMENT */}
              {/* ============================================================ */}
              {activeCaseTab === 'team' && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
                    <div>
                      <h4 className="text-xs font-bold text-white flex items-center gap-2">
                        <Users className="w-4 h-4 text-cyan-400" /> Taskforce Team Members
                      </h4>
                      <p className="text-[11px] text-slate-400">
                        Zero-Trust investigative taskforce assigned to case docket {selectedCaseDetail.caseNumber}.
                      </p>
                    </div>

                    {userRole === 'SENIOR_INVESTIGATOR' && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setIsInviteModalOpen(true)}
                          className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs transition flex items-center gap-1.5 shadow-md shadow-blue-900/40"
                        >
                          <UserPlus className="w-3.5 h-3.5" /> Invite / Add Member
                        </button>
                        <button
                          onClick={() => setIsTransferModalOpen(true)}
                          className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white font-mono text-xs transition flex items-center gap-1.5"
                        >
                          <Share2 className="w-3.5 h-3.5 text-cyan-400" /> Transfer Lead
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Lead Investigator Card */}
                  <div className="p-4 rounded-xl bg-cyan-950/30 border border-cyan-500/40 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1">
                        <Award className="w-3.5 h-3.5" /> Lead Investigator (Case Owner)
                      </span>
                      <span className="text-[9px] px-2 py-0.5 rounded bg-cyan-900 text-cyan-200 font-mono font-bold">
                        ACTIVE LEAD
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <img
                        src={selectedCaseDetail.leadInvestigator?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'}
                        alt="Lead"
                        className="w-10 h-10 rounded-xl object-cover border border-cyan-500/40"
                      />
                      <div>
                        <div className="text-sm font-bold text-white">
                          {selectedCaseDetail.leadInvestigator?.name || selectedCaseDetail.assignedAgent || 'Senior Investigator M. Ross'}
                        </div>
                        <div className="text-[11px] text-cyan-300 font-mono">
                          {selectedCaseDetail.leadInvestigator?.email || 'senior@sentineltrace.ai'} • Tier-3 Clearance
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Co-Investigators & Analysts List */}
                  <div className="space-y-2">
                    <span className="text-[10px] uppercase font-mono text-slate-400 block">
                      Taskforce Co-Investigators & Intelligence Analysts:
                    </span>

                    {caseTeam && (caseTeam.coInvestigators?.length > 0 || caseTeam.assignedAnalysts?.length > 0) ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {[...(caseTeam.coInvestigators || []), ...(caseTeam.assignedAnalysts || [])].map((member, idx) => (
                          <div
                            key={`${member.name}-${idx}`}
                            className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <img
                                src={member.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80'}
                                alt={member.name}
                                className="w-8 h-8 rounded-lg object-cover border border-slate-700 shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="font-bold text-white truncate text-xs">{member.name}</div>
                                <div className="text-[10px] font-mono text-slate-400 truncate">
                                  {member.role} • {member.status || 'ACTIVE'}
                                </div>
                              </div>
                            </div>

                            {userRole === 'SENIOR_INVESTIGATOR' && (
                              <button
                                onClick={() => handleRemoveMember(member.id || member.name)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-900 transition"
                                title="Remove member"
                              >
                                <UserMinus className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-6 text-center text-slate-500 text-xs bg-slate-950/60 rounded-xl border border-slate-800/60">
                        No co-investigators or analysts currently attached. Use "Invite / Add Member" to expand the taskforce.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ============================================================ */}
              {/* TAB 3: INVESTIGATION CHRONOLOGICAL TIMELINE */}
              {/* ============================================================ */}
              {activeCaseTab === 'timeline' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                    <h4 className="text-xs font-bold text-white flex items-center gap-2">
                      <Activity className="w-4 h-4 text-cyan-400" /> Case Activity & Audit Event Log
                    </h4>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {caseTimeline.length} Chronological Event(s)
                    </span>
                  </div>

                  {caseTimeline.length === 0 ? (
                    <div className="p-8 text-center text-slate-500 text-xs font-mono">
                      No recorded chronological activity for this docket yet.
                    </div>
                  ) : (
                    <div className="relative pl-6 border-l-2 border-slate-800 space-y-4 my-2">
                      {caseTimeline.map((item, idx) => (
                        <div key={item.id || idx} className="relative group">
                          {/* Timeline node icon / bullet */}
                          <div className="absolute -left-[31px] top-1 w-3.5 h-3.5 rounded-full bg-slate-900 border-2 border-cyan-400 group-hover:scale-125 transition" />

                          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 hover:border-cyan-500/40 transition space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-white text-xs">{item.title}</span>
                              <span className="text-[10px] font-mono text-slate-400">
                                {item.timestamp ? new Date(item.timestamp).toLocaleString() : ''}
                              </span>
                            </div>

                            <p className="text-[11px] text-slate-300 leading-relaxed font-sans">{item.description}</p>

                            <div className="flex items-center gap-2 pt-1 text-[9px] font-mono text-slate-500">
                              <span>Actor: <strong className="text-cyan-400">{item.user || 'System'}</strong></span>
                              {item.userRole && <span>• ({item.userRole})</span>}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ============================================================ */}
              {/* TAB 4: CASE DISCUSSIONS (Threaded & @ Mentions) */}
              {/* ============================================================ */}
              {activeCaseTab === 'discussion' && (
                <div className="space-y-4 flex flex-col h-full min-h-[350px]">
                  {/* Discussion Toolbar */}
                  <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-cyan-400" />
                      <span className="text-xs font-bold text-white">Taskforce Encrypted Discussion</span>
                    </div>

                    <div className="w-48">
                      <input
                        type="text"
                        value={discussionSearch}
                        onChange={(e) => setDiscussionSearch(e.target.value)}
                        placeholder="Search comments..."
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-[11px] text-white focus:outline-none focus:border-cyan-500"
                      />
                    </div>
                  </div>

                  {/* Messages Feed */}
                  <div className="space-y-3 max-h-72 overflow-y-auto pr-1 flex-1">
                    {caseDiscussions
                      .filter(d => !discussionSearch || d.content.toLowerCase().includes(discussionSearch.toLowerCase()) || d.authorName.toLowerCase().includes(discussionSearch.toLowerCase()))
                      .map((msg) => {
                        const isAuthor = msg.authorName === user?.name || msg.authorId === user?.id;
                        const isEditing = editingMessageId === msg.id;

                        return (
                          <div
                            key={msg.id}
                            className={`p-3.5 rounded-xl border text-xs space-y-1.5 transition ${
                              isAuthor
                                ? 'bg-slate-900/90 border-cyan-500/40 ml-4'
                                : 'bg-slate-950 border-slate-800 mr-4'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <img
                                  src={msg.authorAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'}
                                  alt={msg.authorName}
                                  className="w-6 h-6 rounded-lg object-cover border border-slate-700"
                                />
                                <span className="font-bold text-white text-xs">{msg.authorName}</span>
                                <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-slate-900 text-cyan-400 border border-slate-800">
                                  {msg.authorRole}
                                </span>
                              </div>

                              <div className="flex items-center gap-2 text-[10px] text-slate-500 font-mono">
                                <span>{msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</span>
                                {msg.edited && <span className="italic text-slate-400">(edited)</span>}

                                {isAuthor && (
                                  <>
                                    <button
                                      onClick={() => {
                                        setEditingMessageId(msg.id);
                                        setEditingContent(msg.content);
                                      }}
                                      className="text-slate-400 hover:text-cyan-400 p-0.5"
                                      title="Edit message"
                                    >
                                      <Edit2 className="w-3 h-3" />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteDiscussion(msg.id)}
                                      className="text-slate-400 hover:text-red-400 p-0.5"
                                      title="Delete message"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </>
                                )}
                              </div>
                            </div>

                            {/* Message Content or Edit Mode */}
                            {isEditing ? (
                              <div className="space-y-2 pt-1">
                                <textarea
                                  value={editingContent}
                                  onChange={(e) => setEditingContent(e.target.value)}
                                  className="w-full bg-slate-950 border border-cyan-500 rounded-lg p-2 text-white text-xs"
                                  rows={2}
                                />
                                <div className="flex justify-end gap-1.5">
                                  <button
                                    onClick={() => setEditingMessageId(null)}
                                    className="px-2.5 py-1 rounded bg-slate-800 text-slate-300 text-[10px]"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    onClick={() => handleUpdateDiscussion(msg.id)}
                                    className="px-2.5 py-1 rounded bg-blue-600 text-white font-bold text-[10px]"
                                  >
                                    Save
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <p className="text-slate-200 leading-relaxed font-sans">{msg.content}</p>
                            )}

                            {/* Reply button */}
                            {!isEditing && (
                              <div className="flex justify-end">
                                <button
                                  onClick={() => {
                                    setReplyingTo(msg);
                                    setNewCommentText(`@${msg.authorName} `);
                                  }}
                                  className="text-[10px] text-cyan-400 hover:underline flex items-center gap-1 font-mono"
                                >
                                  <CornerDownRight className="w-3 h-3" /> Reply
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}

                    {caseDiscussions.length === 0 && (
                      <div className="p-8 text-center text-slate-500 text-xs font-mono">
                        No discussion notes yet. Start the conversation with your investigation team below.
                      </div>
                    )}
                  </div>

                  {/* Input Form */}
                  <form onSubmit={handlePostDiscussion} className="space-y-2 pt-2 border-t border-slate-800">
                    {replyingTo && (
                      <div className="flex items-center justify-between p-1.5 px-3 rounded-lg bg-cyan-950/40 border border-cyan-800 text-[10px] text-cyan-300">
                        <span>Replying to <strong>{replyingTo.authorName}</strong></span>
                        <button type="button" onClick={() => setReplyingTo(null)} className="text-slate-400 hover:text-white">
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}

                    <div className="flex gap-2">
                      <textarea
                        rows={2}
                        value={newCommentText}
                        onChange={(e) => setNewCommentText(e.target.value)}
                        placeholder="Write a message or @mention a team member (e.g. @Senior Special Agent)..."
                        className="flex-1 bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                      />
                      <button
                        type="submit"
                        disabled={!newCommentText.trim()}
                        className="px-4 bg-gradient-to-r from-blue-600 to-cyan-500 hover:opacity-90 disabled:opacity-40 text-white rounded-xl font-bold flex items-center justify-center transition"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-800 bg-slate-900/90 flex justify-end shrink-0">
              <button
                onClick={() => setSelectedCaseDetail(null)}
                className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs transition"
              >
                Close Case Vault
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Invite Team Member Modal */}
      {isInviteModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#0F172A] border border-blue-500/40 rounded-2xl shadow-2xl overflow-hidden p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-cyan-400" /> Invite Investigator to Case Taskforce
              </h3>
              <button onClick={() => setIsInviteModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSendInvitation} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-300 block mb-1">Target Investigator Email:</label>
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="e.g. junior@sentineltrace.ai or analyst@sentineltrace.ai"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-300 block mb-1">Taskforce Role:</label>
                  <select
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-cyan-500"
                  >
                    <option value="JUNIOR_INVESTIGATOR">Junior Investigator</option>
                    <option value="ANALYST">Threat Analyst</option>
                    <option value="SENIOR_INVESTIGATOR">Senior Investigator</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-300 block mb-1">Invitation Priority:</label>
                  <select
                    value={invitePriority}
                    onChange={(e) => setInvitePriority(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-cyan-500"
                  >
                    <option value="CRITICAL">CRITICAL</option>
                    <option value="HIGH">HIGH</option>
                    <option value="MEDIUM">MEDIUM</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-300 block mb-1">Briefing Message (Optional):</label>
                <textarea
                  rows={2}
                  value={inviteMessage}
                  onChange={(e) => setInviteMessage(e.target.value)}
                  placeholder="Enter briefing notes or mandate for this investigator..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsInviteModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition"
                >
                  Dispatch Invitation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Transfer Ownership Modal */}
      {isTransferModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#0F172A] border border-amber-500/40 rounded-2xl shadow-2xl overflow-hidden p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Share2 className="w-4 h-4 text-amber-400" /> Transfer Lead Investigator Ownership
              </h3>
              <button onClick={() => setIsTransferModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleTransferOwnership} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-300 block mb-1">New Lead Investigator Name:</label>
                <input
                  type="text"
                  required
                  value={transferLeadName}
                  onChange={(e) => setTransferLeadName(e.target.value)}
                  placeholder="e.g. Senior Investigator S. Connor"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-slate-300 block mb-1">New Lead Email:</label>
                <input
                  type="email"
                  value={transferLeadEmail}
                  onChange={(e) => setTransferLeadEmail(e.target.value)}
                  placeholder="e.g. senior2@sentineltrace.ai"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsTransferModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition"
                >
                  Confirm Transfer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Evidence Review Modal */}
      {reviewingEvidence && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#0F172A] border border-cyan-500/40 rounded-2xl shadow-2xl overflow-hidden p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-cyan-400" /> Evidence Exhibit Formal Review
              </h3>
              <button onClick={() => setReviewingEvidence(null)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleReviewEvidence} className="space-y-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="min-w-0 pr-2">
                    <span className="text-[10px] text-slate-400 font-mono block">Exhibit:</span>
                    <span className="font-bold text-slate-200 text-xs truncate block">{reviewingEvidence.fileName}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPreviewItem({ ...reviewingEvidence, caseId: selectedCaseDetail?.caseNumber || selectedCaseDetail?.id })}
                    className="px-3 py-1.5 rounded-lg bg-cyan-600/20 hover:bg-cyan-600 text-cyan-300 hover:text-white font-semibold text-xs transition flex items-center gap-1.5 border border-cyan-500/40 shrink-0"
                  >
                    <Eye className="w-3.5 h-3.5" /> Inspect Full File
                  </button>
                </div>

                {/* Quick image thumbnail if available */}
                {reviewingEvidence.fileContent && (reviewingEvidence.fileContent.startsWith('data:image') || reviewingEvidence.fileName?.match(/\.(png|jpg|jpeg|gif|webp)$/i)) && (
                  <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-center">
                    <img
                      src={reviewingEvidence.fileContent}
                      alt={reviewingEvidence.fileName}
                      className="max-h-32 mx-auto rounded object-contain"
                    />
                  </div>
                )}

                <span className="text-[10px] text-slate-400 font-mono block break-all">
                  SHA-256: <strong className="text-emerald-400">{reviewingEvidence.sha256Hash}</strong>
                </span>
              </div>

              <div>
                <label className="text-slate-300 block mb-1">Review Decision Status:</label>
                <select
                  value={reviewStatus}
                  onChange={(e) => setReviewStatus(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono focus:outline-none focus:border-cyan-500 font-semibold"
                >
                  <option value="VERIFIED">VERIFIED (Approve & Seal Exhibit)</option>
                  <option value="NEEDS_REVISION">NEEDS_REVISION (Request Resubmission)</option>
                  <option value="REJECTED">REJECTED (Reject Exhibit)</option>
                </select>
              </div>

              <div>
                <label className="text-slate-300 block mb-1">Reviewer Forensic Comments:</label>
                <textarea
                  rows={3}
                  value={reviewComments}
                  onChange={(e) => setReviewComments(e.target.value)}
                  placeholder="Enter notes on cryptographic verification, chain of custody, or reason for revision..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReviewingEvidence(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:text-white transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition"
                >
                  Submit Official Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Full File Inspector Modal */}
      <EvidencePreviewModal
        item={previewItem}
        onClose={() => setPreviewItem(null)}
      />
    </div>
  );
}
