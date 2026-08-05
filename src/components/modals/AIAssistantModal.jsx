import React, { useState, useEffect, useRef } from 'react';
import aiCopilotService from '../../services/aiCopilotService';
import { 
  Bot, 
  X, 
  Send, 
  Sparkles, 
  ShieldAlert, 
  FileText, 
  Network, 
  Zap, 
  Cpu,
  Copy,
  Check,
  RefreshCw,
  ThumbsUp,
  ThumbsDown,
  Paperclip,
  Mic,
  MicOff,
  Maximize2,
  Minimize2,
  Trash2,
  Download,
  Square,
  FileCode,
  Image,
  ArrowRight,
  Layers,
  Search
} from 'lucide-react';

export default function AIAssistantModal({ isOpen, onClose, activeView = 'dashboard' }) {
  const [messages, setMessages] = useState([
    {
      id: 'init-1',
      sender: 'ai',
      text: '### 🕵️ SENTINELTRACE AI Investigator Active\nGreetings Agent. I am your specialized Cryptocurrency Crime Investigation Copilot. I have automatically indexed your current active view context.\n\nSelect a suggested prompt below or enter an investigation query to begin.',
      sources: ['[Blockchain API]', '[AI Model]'],
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const [inputQuery, setInputQuery] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentStreamingText, setCurrentStreamingText] = useState('');
  const [attachedFile, setAttachedFile] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  const suggestedPrompts = [
    { label: 'Analyze 0x71C7...976F', query: 'Analyze wallet 0x71C7656EC7ab88b098defB751B7401B5f6d8976F for peel chain activity.' },
    { label: 'Explain Tornado Cash Hop', query: 'Explain how the funds moved from Tornado Cash into exchange deposit addresses.' },
    { label: 'Generate FIU Report', query: 'Generate an official FIU Suspicious Activity Affidavit for target wallet 0x71C7656.' },
    { label: 'Explain Risk Score', query: 'Explain why target wallet 0x71C7656 was assigned a 98.4/100 risk score.' },
    { label: 'Find Shortest Path', query: 'Find the shortest laundering path between 0x12D6... and destination exchange 0x3f5C.' },
    { label: 'Summarize Current View', query: `Summarize key investigation findings for the ${activeView.toUpperCase()} page.` }
  ];

  const quickActions = [
    { label: 'Analyze Wallet', action: 'Analyze target wallet 0x71C7656EC7ab88b098defB751B7401B5f6d8976F.' },
    { label: 'Trace Funds', action: 'Trace multi-hop fund movements from origin to destination.' },
    { label: 'Explain Risk', action: 'Break down GraphSAGE threat score risk factors.' },
    { label: 'Generate Report', action: 'Draft court-admissible forensic investigation report.' },
    { label: 'Create Timeline', action: 'Construct chronological timeline of block events.' }
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, currentStreamingText]);

  const handleSend = async (textToSend) => {
    const query = textToSend || inputQuery;
    if (!query.trim() && !attachedFile) return;

    const userMsg = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: query || `Uploaded evidence file: ${attachedFile?.name}`,
      attachedFile: attachedFile ? attachedFile.name : null,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputQuery('');
    const currentFile = attachedFile;
    setAttachedFile(null);
    setIsGenerating(true);
    setCurrentStreamingText('');

    try {
      await aiCopilotService.streamResponse({
        messages: [...messages, userMsg],
        context: { activeView, wallet: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F' },
        attachedFile: currentFile,
        onChunk: (chunk) => {
          setCurrentStreamingText(chunk);
        },
        onComplete: (completedData) => {
          setMessages((prev) => [
            ...prev,
            {
              id: `ai-${Date.now()}`,
              sender: 'ai',
              text: completedData.text,
              sources: completedData.sources,
              timestamp: completedData.timestamp
            }
          ]);
          setCurrentStreamingText('');
          setIsGenerating(false);
        }
      });
    } catch (e) {
      setIsGenerating(false);
    }
  };

  const handleCopyMessage = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleRegenerate = () => {
    const lastUserMsg = [...messages].reverse().find((m) => m.sender === 'user');
    if (lastUserMsg) {
      handleSend(lastUserMsg.text);
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: `init-${Date.now()}`,
        sender: 'ai',
        text: 'Conversation history cleared. Ready for new investigation queries.',
        sources: ['[AI Model]'],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAttachedFile(file);
    }
  };

  const toggleVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      alert('Speech-to-Text is not supported in this browser environment.');
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    if (!isListening) {
      setIsListening(true);
      recognition.start();
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInputQuery(transcript);
        setIsListening(false);
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);
    } else {
      setIsListening(false);
    }
  };

  const filteredMessages = messages.filter((m) =>
    searchFilter ? m.text.toLowerCase().includes(searchFilter.toLowerCase()) : true
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-md z-50 flex justify-end">
      <div
        className={`bg-[#0F172A] border-l border-slate-800 h-full flex flex-col justify-between shadow-2xl transition-all duration-300 ${
          isFullScreen ? 'w-full' : 'w-full max-w-2xl'
        }`}
      >
        {/* Header Bar */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/90 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 shrink-0">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white font-['Space_Grotesk'] flex items-center gap-2">
                SENTINELTRACE AI Investigator
                <span className="text-[9px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 font-mono">
                  v4.2 Copilot
                </span>
              </h3>
              <p className="text-[10px] text-slate-400">Your Intelligent Cryptocurrency Crime Investigation Assistant</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Context Badge */}
            <span className="hidden sm:flex items-center gap-1 text-[10px] font-mono px-2.5 py-1 rounded-lg bg-slate-800 text-cyan-400 border border-slate-700">
              <Layers className="w-3 h-3" /> View: {activeView}
            </span>

            <button
              onClick={() => setShowSearch(!showSearch)}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition"
              title="Search Chat"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              onClick={() => aiCopilotService.exportChat(messages, 'markdown')}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition"
              title="Export Conversation"
            >
              <Download className="w-4 h-4" />
            </button>

            <button
              onClick={handleClearChat}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-red-400 transition"
              title="Clear Chat History"
            >
              <Trash2 className="w-4 h-4" />
            </button>

            <button
              onClick={() => setIsFullScreen(!isFullScreen)}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition hidden sm:block"
              title={isFullScreen ? 'Exit Full Screen' : 'Full Screen Mode'}
            >
              {isFullScreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Search Within Chat Bar */}
        {showSearch && (
          <div className="p-2 px-4 bg-slate-900 border-b border-slate-800">
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Search conversation history..."
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>
        )}

        {/* Chat Message Stream Area */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4">
          {filteredMessages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.sender === 'ai' && (
                <div className="w-7 h-7 rounded-lg bg-emerald-950 border border-emerald-800 flex items-center justify-center shrink-0 mt-1">
                  <Bot className="w-4 h-4 text-emerald-400" />
                </div>
              )}

              <div className={`max-w-[85%] space-y-2 ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`p-4 rounded-2xl text-xs leading-relaxed transition ${
                    msg.sender === 'user'
                      ? 'bg-blue-600 text-white rounded-br-none shadow-md'
                      : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-bl-none shadow-lg'
                  }`}
                >
                  {/* Message Attached File Banner */}
                  {msg.attachedFile && (
                    <div className="p-2 mb-2 rounded-lg bg-blue-950 border border-blue-800 text-[10px] font-mono text-cyan-300 flex items-center gap-1.5">
                      <Paperclip className="w-3 h-3" /> {msg.attachedFile}
                    </div>
                  )}

                  {/* Message Body Content */}
                  <div className="whitespace-pre-line font-sans">{msg.text}</div>

                  {/* Data Source Citations */}
                  {msg.sources && (
                    <div className="mt-3 pt-2 border-t border-slate-800/80 flex flex-wrap items-center gap-1.5">
                      <span className="text-[9px] text-slate-400 font-mono">Sources:</span>
                      {msg.sources.map((src, idx) => (
                        <span key={idx} className="text-[9px] font-mono px-2 py-0.5 rounded bg-slate-800 text-cyan-400 border border-slate-700">
                          {src}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Message Footer Actions */}
                <div className={`flex items-center gap-2 text-[10px] text-slate-400 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <span className="font-mono">{msg.timestamp}</span>

                  {msg.sender === 'ai' && (
                    <div className="flex items-center gap-1 ml-2">
                      <button
                        onClick={() => handleCopyMessage(msg.id, msg.text)}
                        className="p-1 hover:text-cyan-400 transition"
                        title="Copy Response"
                      >
                        {copiedId === msg.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      </button>
                      <button onClick={handleRegenerate} className="p-1 hover:text-cyan-400 transition" title="Regenerate">
                        <RefreshCw className="w-3 h-3" />
                      </button>
                      <button className="p-1 hover:text-emerald-400 transition" title="Helpful">
                        <ThumbsUp className="w-3 h-3" />
                      </button>
                      <button className="p-1 hover:text-red-400 transition" title="Not Helpful">
                        <ThumbsDown className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}

          {/* Streaming Live Response Chunk */}
          {isGenerating && (
            <div className="flex gap-3 justify-start">
              <div className="w-7 h-7 rounded-lg bg-emerald-950 border border-emerald-800 flex items-center justify-center shrink-0 mt-1">
                <Bot className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="max-w-[85%] p-4 rounded-2xl bg-slate-900 border border-slate-800 text-slate-200 text-xs rounded-bl-none shadow-lg space-y-2">
                {currentStreamingText ? (
                  <div className="whitespace-pre-line font-sans">{currentStreamingText}</div>
                ) : (
                  <div className="flex items-center gap-2 text-cyan-400 animate-pulse">
                    <Cpu className="w-4 h-4 animate-spin" />
                    <span>Querying GraphSAGE neural network & analyzing blockchain telemetry...</span>
                  </div>
                )}
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Empty State Suggested Prompts */}
        {messages.length <= 1 && !isGenerating && (
          <div className="px-4 py-3 bg-slate-900/60 border-t border-slate-800/80 shrink-0">
            <span className="text-[10px] text-slate-400 font-mono uppercase block mb-2">Suggested Investigation Prompts:</span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {suggestedPrompts.map((chip, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(chip.query)}
                  className="p-2 rounded-xl bg-slate-800/80 hover:bg-emerald-950/60 text-left text-[11px] text-slate-300 hover:text-emerald-300 border border-slate-700/60 transition flex items-center justify-between group"
                >
                  <span className="truncate">{chip.label}</span>
                  <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* AI Quick Actions Bar */}
        <div className="px-4 py-2 bg-slate-900/90 border-t border-slate-800/80 flex items-center gap-2 overflow-x-auto shrink-0">
          <span className="text-[10px] font-mono text-slate-400 uppercase shrink-0">Quick Actions:</span>
          {quickActions.map((qa, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(qa.action)}
              className="text-[10px] px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-blue-900/40 text-slate-300 hover:text-cyan-300 border border-slate-700/60 transition whitespace-nowrap"
            >
              {qa.label}
            </button>
          ))}
        </div>

        {/* Input & Action Bar */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/90 shrink-0 space-y-2">
          {/* Attached File Preview Pill */}
          {attachedFile && (
            <div className="flex items-center justify-between p-2 rounded-lg bg-blue-950 border border-blue-800 text-xs text-cyan-300 font-mono">
              <div className="flex items-center gap-2 truncate">
                <Paperclip className="w-3.5 h-3.5" />
                <span className="truncate">{attachedFile.name}</span>
                <span className="text-[10px] text-slate-400">({(attachedFile.size / 1024).toFixed(1)} KB)</span>
              </div>
              <button onClick={() => setAttachedFile(null)} className="text-slate-400 hover:text-white">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div className="flex items-center gap-2">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              className="hidden"
              accept=".pdf,.csv,.txt,.json,.pcap,.png,.jpg,.jpeg"
            />

            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 hover:text-white hover:border-slate-600 transition"
              title="Attach File or Screenshot (PDF, CSV, JSON, PCAP, Image)"
            >
              <Paperclip className="w-4 h-4" />
            </button>

            <button
              onClick={toggleVoiceInput}
              className={`p-2.5 rounded-xl border transition ${
                isListening ? 'bg-red-950 border-red-800 text-red-400 animate-pulse' : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
              }`}
              title="Voice Input (Speech-to-Text)"
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            <input
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask AI Copilot to analyze wallet, trace transactions, or draft court affidavit..."
              className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-sans"
            />

            {isGenerating ? (
              <button
                onClick={() => setIsGenerating(false)}
                className="p-2.5 rounded-xl bg-red-600 text-white hover:bg-red-500 transition shadow-md"
                title="Stop Generation"
              >
                <Square className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={() => handleSend()}
                className="p-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-emerald-600 text-white hover:opacity-90 transition shadow-md"
                title="Send Query"
              >
                <Send className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
