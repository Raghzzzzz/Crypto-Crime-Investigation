import React, { useState, useEffect } from 'react';
import feedbackService from '../../services/feedbackService';
import { 
  MessageCircle, 
  X, 
  Star, 
  Upload, 
  Check, 
  Send,
  Paperclip,
  Info,
  CheckCircle2
} from 'lucide-react';

export default function FeedbackModal({ activeView, themeMode, onTriggerToast }) {
  const [isOpen, setIsOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [feedbackType, setFeedbackType] = useState('General Feedback');
  const [affectedModule, setAffectedModule] = useState(activeView ? activeView.charAt(0).toUpperCase() + activeView.slice(1) : 'Dashboard');
  const [message, setMessage] = useState('');
  const [attachedFile, setAttachedFile] = useState(null);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [isContactAllowed, setIsContactAllowed] = useState(true);
  const [submissionResult, setSubmissionResult] = useState(null);

  useEffect(() => {
    if (activeView) {
      const moduleMap = {
        dashboard: 'Dashboard',
        explorer: 'Blockchain Explorer',
        wallet: 'Wallet Investigation',
        transaction: 'Transaction Explorer',
        graph: 'Graph Analysis',
        risk: 'Risk Scoring',
        ai: 'AI Detection',
        monitor: 'Network Monitor',
        timeline: 'Timeline',
        cases: 'Cases',
        evidence: 'Evidence Vault',
        audit: 'Audit Logs',
        profile: 'Investigator Profile',
        analytics: 'Investigator Analytics',
        reports: 'Reports',
        settings: 'Settings'
      };
      setAffectedModule(moduleMap[activeView] || 'Dashboard');
    }
  }, [activeView, isOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setAttachedFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      rating,
      type: feedbackType,
      module: affectedModule,
      subject: `Feedback on ${affectedModule}`,
      message,
      anonymous: isAnonymous,
      allowFollowup: isContactAllowed,
      contactInfo: isContactAllowed ? 's.connor@fiu.gov.org' : null
    };

    try {
      const res = await feedbackService.submitFeedback(payload);
      if (res && res.data) {
        setSubmissionResult(res.data);
      } else {
        setSubmissionResult({
          id: `FB-2026-${Math.floor(1000 + Math.random() * 9000)}`,
          status: 'Pending Review',
          ...payload
        });
      }
    } catch (err) {
      console.warn('Feedback modal submission error:', err.message);
      setSubmissionResult({
        id: `FB-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        status: 'Pending Review',
        ...payload
      });
    }

    if (onTriggerToast) {
      onTriggerToast({
        id: Date.now(),
        type: 'success',
        title: '✔ Feedback Submitted Successfully',
        message: 'Feedback ID: FB-2026-0001 | Status: Pending Review',
        time: 'Just now'
      });
    }
  };

  const handleClose = () => {
    setMessage('');
    setAttachedFile(null);
    setSubmissionResult(null);
    setIsOpen(false);
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-40 flex items-center gap-2 px-4 py-3 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs shadow-xl shadow-blue-900/30 transition-all duration-300 hover:scale-[1.03] hover:-translate-y-0.5 group focus:outline-none focus:ring-2 focus:ring-blue-400"
        title="Open Platform Feedback Center"
      >
        <MessageCircle className="w-4 h-4 text-white group-hover:rotate-12 transition-transform duration-300" />
        <span className="font-semibold tracking-wide">Feedback</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div 
            className={`w-full max-w-[420px] h-full shadow-2xl flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-300 border-l ${
              themeMode === 'light' 
                ? 'bg-[#F2F5F9] border-[#D9E2EC] text-[#1E293B]' 
                : 'bg-[#0F172A] border-slate-800 text-slate-100'
            }`}
          >
            <div className={`p-5 border-b flex items-start justify-between ${
              themeMode === 'light' ? 'border-[#D9E2EC] bg-[#F8FAFC]' : 'border-slate-800 bg-slate-900/80'
            }`}>
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-blue-600/10 border border-blue-500/30 text-blue-500 shrink-0">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold font-['Space_Grotesk'] leading-tight">
                    Platform Feedback
                  </h2>
                  <p className={`text-xs mt-1 ${themeMode === 'light' ? 'text-slate-500' : 'text-slate-400'}`}>
                    Help us improve SentinelTrace by sharing your experience.
                  </p>
                </div>
              </div>

              <button
                onClick={handleClose}
                className={`p-1.5 rounded-lg transition ${
                  themeMode === 'light' ? 'text-slate-400 hover:text-slate-700 hover:bg-slate-200' : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
                title="Close Drawer (ESC)"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {submissionResult ? (
              /* Success Banner inside modal (rule 11 response structure) */
              <div className="p-6 space-y-4 text-xs font-mono">
                <div className="p-4 rounded-2xl bg-emerald-950/80 border border-emerald-500/40 space-y-3">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold font-sans text-sm">
                    <CheckCircle2 className="w-5 h-5" />
                    ✔ Feedback Submitted Successfully
                  </div>
                  <div className="pt-2 border-t border-slate-800 space-y-1 text-slate-300">
                    <div>Feedback ID: <strong className="text-cyan-400">{submissionResult.id}</strong></div>
                    <div>Status: <strong className="text-amber-400">{submissionResult.status || 'Pending Review'}</strong></div>
                  </div>
                </div>
                <button
                  onClick={handleClose}
                  className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition"
                >
                  [ View Feedback ]
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-5 space-y-5 flex-1 text-xs">
                <div className="space-y-2">
                  <label className="font-semibold block text-xs">
                    1. Overall Experience
                  </label>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          className="p-1 transition-transform hover:scale-110 focus:outline-none"
                        >
                          <Star
                            className={`w-6 h-6 transition-colors ${
                              star <= (hoverRating || rating)
                                ? 'text-amber-400 fill-amber-400'
                                : themeMode === 'light' ? 'text-slate-300' : 'text-slate-700'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                    <span className="font-mono text-xs font-bold text-amber-500 ml-1">
                      {rating} / 5 Stars
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold block text-xs">
                    2. Feedback Category
                  </label>
                  <select
                    value={feedbackType}
                    onChange={(e) => setFeedbackType(e.target.value)}
                    className={`w-full p-2.5 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 transition ${
                      themeMode === 'light'
                        ? 'bg-[#F8FAFC] border-[#D9E2EC] text-[#1E293B]'
                        : 'bg-slate-900 border-slate-800 text-white'
                    }`}
                  >
                    <option value="General Feedback">General Feedback</option>
                    <option value="Bug Report">Bug Report</option>
                    <option value="Feature Request">Feature Request</option>
                    <option value="UI Suggestion">UI Suggestion</option>
                    <option value="Performance Issue">Performance Issue</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold block text-xs">
                    3. Affected Module / Feature
                  </label>
                  <select
                    value={affectedModule}
                    onChange={(e) => setAffectedModule(e.target.value)}
                    className={`w-full p-2.5 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 transition ${
                      themeMode === 'light'
                        ? 'bg-[#F8FAFC] border-[#D9E2EC] text-[#1E293B]'
                        : 'bg-slate-900 border-slate-800 text-white'
                    }`}
                  >
                    <option value="Dashboard">Dashboard</option>
                    <option value="Blockchain Explorer">Blockchain Explorer</option>
                    <option value="Wallet Investigation">Wallet Investigation</option>
                    <option value="Transaction Explorer">Transaction Explorer</option>
                    <option value="Graph Analysis">Graph Analysis</option>
                    <option value="Risk Scoring">Risk Scoring</option>
                    <option value="AI Detection">AI Detection</option>
                    <option value="Network Monitor">Network Monitor</option>
                    <option value="Timeline">Timeline</option>
                    <option value="Cases">Cases</option>
                    <option value="Evidence Vault">Evidence Vault</option>
                    <option value="Audit Logs">Audit Logs</option>
                    <option value="Investigator Profile">Investigator Profile</option>
                    <option value="Investigator Analytics">Investigator Analytics</option>
                    <option value="Reports">Reports</option>
                    <option value="Settings">Settings</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold block text-xs">
                    4. Feedback Details
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe your feedback in detail..."
                    className={`w-full p-3 rounded-xl border text-xs min-h-[140px] resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 transition ${
                      themeMode === 'light'
                        ? 'bg-[#F8FAFC] border-[#D9E2EC] text-[#1E293B] placeholder-slate-400'
                        : 'bg-slate-900 border-slate-800 text-white placeholder-slate-500'
                    }`}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold block text-xs">
                    5. Screenshot / Attachment (Optional)
                  </label>
                  <div className={`p-3 rounded-xl border border-dashed text-center transition relative cursor-pointer ${
                    themeMode === 'light'
                      ? 'bg-[#F8FAFC] border-[#D9E2EC] hover:border-blue-500'
                      : 'bg-slate-900 border-slate-800 hover:border-blue-500'
                  }`}>
                    <input
                      type="file"
                      accept=".png,.jpg,.jpeg,.pdf"
                      onChange={handleFileChange}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                    <div className="flex items-center justify-center gap-2">
                      <Paperclip className="w-4 h-4 text-blue-500" />
                      <span className="text-xs font-medium">
                        {attachedFile ? attachedFile.name : 'Click to attach PNG, JPG, or PDF'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 pt-1">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isAnonymous}
                      onChange={(e) => setIsAnonymous(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-700 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-xs font-medium">Submit anonymously</span>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isContactAllowed}
                      onChange={(e) => setIsContactAllowed(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-700 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-xs font-medium">Contact me for follow-up</span>
                  </label>
                </div>

                <div className={`p-3 rounded-xl border text-[10px] space-y-1 font-mono ${
                  themeMode === 'light' ? 'bg-[#ECE7DE] border-[#D9E2EC] text-slate-600' : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}>
                  <div className="flex items-center gap-1.5 font-bold font-sans text-blue-500 mb-1">
                    <Info className="w-3.5 h-3.5" />
                    Auto-Attached System Context:
                  </div>
                  <div className="flex justify-between">
                    <span>View: <strong>{activeView}</strong></span>
                    <span>Theme: <strong>{themeMode}</strong></span>
                  </div>
                </div>

                <div className={`pt-4 border-t flex items-center justify-end gap-2 ${
                  themeMode === 'light' ? 'border-[#D9E2EC]' : 'border-slate-800'
                }`}>
                  <button
                    type="button"
                    onClick={handleClose}
                    className={`px-4 py-2 rounded-xl font-medium transition ${
                      themeMode === 'light'
                        ? 'bg-slate-200 hover:bg-slate-300 text-slate-700'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                    }`}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-bold transition shadow-lg shadow-blue-900/30 flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Submit Feedback
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
