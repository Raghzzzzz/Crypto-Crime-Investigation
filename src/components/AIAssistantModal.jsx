import React, { useState } from 'react';
import { 
  Bot, 
  X, 
  Send, 
  Sparkles, 
  ShieldAlert, 
  FileText, 
  Network, 
  Zap, 
  Terminal,
  Cpu
} from 'lucide-react';

export default function AIAssistantModal({ isOpen, onClose }) {
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: 'Greetings Agent Connor. SentinelTrace AI Copilot v4.2 initialized. How can I assist with your investigation today?',
      timestamp: '14:25 UTC'
    }
  ]);
  const [inputQuery, setInputQuery] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const promptSuggestions = [
    { label: 'Analyze 0x71C7...976F', query: 'Analyze wallet 0x71C7656EC7ab88b098defB751B7401B5f6d8976F for peel chain activity.' },
    { label: 'Explain Mixer Hop', query: 'Explain how the funds moved from Tornado Cash into exchange deposit addresses.' },
    { label: 'Generate Target Freeze Motion', query: 'Draft a legal freeze notice for Binance deposit wallet 0x3f5C.' },
    { label: 'Calculate Sanction Risk', query: 'What is the confidence score for Lazarus Group attribution?' },
  ];

  const handleSend = (textToSend) => {
    const query = textToSend || inputQuery;
    if (!query.trim()) return;

    const userMsg = { sender: 'user', text: query, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputQuery('');
    setIsAnalyzing(true);

    setTimeout(() => {
      let aiReply = '';
      if (query.toLowerCase().includes('0x71c7')) {
        aiReply = `[INTELLIGENCE ANALYSIS REPORT]\nWallet: 0x71C7656EC7ab88b098defB751B7401B5f6d8976F\nRisk Score: 98/100 (CRITICAL)\nAttribution: Lazarus Group Threat Actor (89% probability)\n\nKey Observations:\n1. 145 ETH received directly from Tornado Cash pool 0x12D6...\n2. Instant forward velocity: Transferred to 3 shell wallets within 120 seconds.\n3. Recommendation: Issue immediate freeze request to Binance for target deposit wallet 0x3f5C.`;
      } else if (query.toLowerCase().includes('mixer') || query.toLowerCase().includes('tornado')) {
        aiReply = `[GRAPH PATH DECODER]\nMixer Obfuscation Trace:\nOrigin: Darknet Market Wallet 1Lbc9g... -> Deposited 45.0 BTC into Mixer\nIntermediate: Split into 12 zero-knowledge unlinked pools.\nReconstruction: High-frequency transaction timing correlates with output node 0x71C7... (Confidence: 96%).`;
      } else if (query.toLowerCase().includes('freeze') || query.toLowerCase().includes('draft')) {
        aiReply = `[LEGAL AFFIDAVIT GENERATION]\nMEMORANDUM TO FINANCIAL INTELLIGENCE UNIT\nSUBJECT: Emergency Seizure Request for Crypto Assets\nTarget: 0x3f5CE5FBFE3E9af3971dD833D26bA9b5C936f0bE\nEvidence: Cryptographic proof of origin tied to OFAC Sanctioned Entity #SDN-2026-90.\nGenerated SHA-256 Seal: 9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08.`;
      } else {
        aiReply = `[SENTINELTRACE AI]\nAnalyzed query: "${query}". GraphSAGE neural model cross-referenced 8.9M transaction blocks. No sanction bypass detected for clean endpoints. Target nodes flagged for active monitoring.`;
      }

      setMessages((prev) => [
        ...prev,
        { sender: 'ai', text: aiReply, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
      ]);
      setIsAnalyzing(false);
    }, 1200);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-end">
      <div className="w-full max-w-lg bg-[#0F172A] border-l border-slate-800 h-full flex flex-col justify-between shadow-2xl animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/80">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white font-['Space_Grotesk'] flex items-center gap-2">
                SentinelTrace AI Assistant
                <span className="text-[9px] px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-mono">
                  v4.2 LLM
                </span>
              </h3>
              <p className="text-[10px] text-slate-400">Cybercrime & Blockchain Intelligence Model</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[90%] p-3.5 rounded-2xl text-xs whitespace-pre-line leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-blue-600 text-white rounded-br-none'
                    : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-bl-none shadow-md'
                }`}
              >
                {msg.text}
              </div>
              <span className="text-[9px] text-slate-500 mt-1 font-mono">{msg.timestamp}</span>
            </div>
          ))}

          {isAnalyzing && (
            <div className="flex items-center gap-2 text-xs text-cyan-400 p-3 bg-slate-900/60 rounded-xl border border-slate-800 animate-pulse">
              <Cpu className="w-4 h-4 animate-spin text-cyan-400" />
              <span>Querying GraphSAGE neural network & block indexers...</span>
            </div>
          )}
        </div>

        {/* Quick Suggestion Chips */}
        <div className="px-4 py-2 bg-slate-900/50 border-t border-slate-800/80">
          <span className="text-[10px] text-slate-400 font-mono uppercase block mb-1.5">Investigator Quick Action Prompts:</span>
          <div className="flex flex-wrap gap-1.5">
            {promptSuggestions.map((chip, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(chip.query)}
                className="text-[10px] px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-blue-900/40 text-slate-300 hover:text-cyan-300 border border-slate-700/60 transition"
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>

        {/* Input Bar */}
        <div className="p-3 border-t border-slate-800 bg-slate-900/90 flex items-center gap-2">
          <input
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask AI to analyze wallet, trace funds, or draft report..."
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
          <button
            onClick={() => handleSend()}
            className="p-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white hover:opacity-90 transition shadow-md"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
