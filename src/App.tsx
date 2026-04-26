/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Search, Loader2, Copy, Check, Terminal, ExternalLink, Trash2, Home, Activity, FileText, Info } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ConversionResult {
  status: string;
  source_url: string;
  markdown_text: string;
  detail?: string;
}

export default function App() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ConversionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleConvert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch(`/api/convert?url=${encodeURIComponent(url)}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Failed to convert URL");
      }

      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (result?.markdown_text) {
      navigator.clipboard.writeText(result.markdown_text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-8 shrink-0 z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded flex items-center justify-center text-white font-bold">M</div>
          <h1 className="text-xl font-bold tracking-tight text-slate-800 flex items-center">
            Markdownify API 
            <span className="hidden sm:inline-block text-[10px] font-normal text-slate-400 ml-3 uppercase tracking-widest bg-slate-50 px-2 py-0.5 border border-slate-200 rounded">v1.1.0</span>
          </h1>
        </div>
        <div className="flex items-center gap-6">
          <div className="hidden md:flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span className="text-sm font-medium text-emerald-700">Service Operational</span>
          </div>
          <button className="px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded shadow-sm hover:bg-indigo-700 transition-all flex items-center gap-2">
            <FileText size={16} />
            <span>View Docs</span>
          </button>
        </div>
      </header>

      {/* Main Content Layout */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* Sidebar */}
        <nav className="w-64 bg-slate-50 border-r border-slate-200 p-6 hidden lg:flex flex-col gap-8 shrink-0 overflow-y-auto">
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Core Explorer</h3>
            <div className="space-y-1">
              <a href="#" className="flex items-center gap-3 px-3 py-2 bg-white border border-slate-200 rounded-md shadow-sm text-indigo-600 font-medium">
                <Home size={18} />
                Dashboard
              </a>
              <a href="#" className="flex items-center gap-3 px-3 py-2 text-slate-600 hover:bg-slate-200 hover:text-slate-900 rounded-md transition-all">
                <Activity size={18} />
                History
              </a>
              <a href="#" className="flex items-center gap-3 px-3 py-2 text-slate-600 hover:bg-slate-200 hover:text-slate-900 rounded-md transition-all">
                <Info size={18} />
                About
              </a>
            </div>
          </div>
          
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Efficiency Stats</h3>
            <div className="space-y-3">
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Avg Tokens Saved</div>
                <div className="text-xl font-bold text-slate-800">~65%</div>
                <div className="w-full h-1 bg-slate-100 rounded-full mt-2 overflow-hidden">
                  <div className="h-full bg-indigo-500" style={{ width: '65%' }}></div>
                </div>
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Response Time</div>
                <div className="text-xl font-bold text-slate-800">420ms</div>
              </div>
            </div>
          </div>
        </nav>

        {/* Working Area */}
        <main className="flex-1 p-6 md:p-8 bg-white flex flex-col gap-8 overflow-y-auto relative custom-scrollbar">
          <section className="max-w-4xl">
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">API Explorer</h2>
            <p className="text-slate-500 mt-3 text-lg max-w-2xl leading-relaxed">
              Target a URL to extract its clean Markdown representation. 
              The engine automatically strips scripts, navigation elements, and images to optimize for LLM token limits.
            </p>
          </section>

          {/* Input Section */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm">
            <label className="block text-sm font-bold text-slate-700 mb-3 ml-1">Target Website URL</label>
            <form onSubmit={handleConvert} className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Search size={18} className="text-slate-400" />
                </div>
                <input
                  type="url"
                  placeholder="https://en.wikipedia.org/wiki/Artificial_intelligence"
                  className="w-full pl-11 pr-4 py-3 bg-white border border-slate-300 rounded-xl text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 shadow-sm transition-all text-sm"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  required
                />
              </div>
              <button 
                type="submit"
                disabled={loading}
                className="px-8 py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 disabled:bg-slate-400 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 shadow-md shadow-slate-900/10"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={18} />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <Terminal size={18} />
                    <span>Execute Test</span>
                  </>
                )}
              </button>
            </form>
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 p-3 bg-red-50 border border-red-100 rounded-lg text-red-600 text-xs font-medium flex items-center gap-2"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" />
                {error}
              </motion.div>
            )}
          </div>

          {/* Result Section */}
          <AnimatePresence mode="wait">
            {result ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="flex-1 flex flex-col gap-4 min-h-0 min-w-0"
              >
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-700 uppercase tracking-wider">Response Body</span>
                    <span className="text-xs font-medium text-slate-400">application/json</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-1 rounded uppercase tracking-wider">200 OK</span>
                    <span className="text-[10px] font-bold text-slate-500 bg-slate-100 border border-slate-200 px-2 py-1 rounded uppercase tracking-wider">
                      {(result.markdown_text.length / 1024).toFixed(1)} KB
                    </span>
                  </div>
                </div>

                <div className="flex-1 min-h-[400px] flex flex-col bg-slate-900 rounded-2xl border border-slate-800 shadow-xl overflow-hidden group relative">
                  <div className="flex-1 overflow-auto p-8 font-mono text-sm text-slate-300 custom-scrollbar-dark scroll-smooth selection:bg-indigo-500/30">
                    <pre className="whitespace-pre-wrap break-words leading-relaxed">
{JSON.stringify({
  status: result.status,
  source_url: result.source_url,
  markdown_text: result.markdown_text || "No text extracted."
}, null, 2)}
                    </pre>
                  </div>
                  
                  <div className="absolute top-4 right-4 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => setResult(null)}
                      className="p-2 bg-slate-800 text-slate-400 rounded-lg hover:text-white hover:bg-slate-700 border border-slate-700 transition-all"
                      title="Clear session"
                    >
                      <Trash2 size={16} />
                    </button>
                    <button
                      onClick={copyToClipboard}
                      className="flex items-center gap-2 px-4 py-2 bg-slate-700 text-white text-xs font-bold rounded-lg hover:bg-slate-600 border border-slate-600 transition-all shadow-lg"
                    >
                      {copied ? <Check size={14} /> : <Copy size={14} />}
                      {copied ? "Copied!" : "Copy JSON"}
                    </button>
                  </div>
                  
                  <div className="absolute bottom-6 right-6">
                    <a 
                      href={result.source_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-indigo-400 transition-colors bg-slate-900/80 px-3 py-1.5 rounded-full backdrop-blur-sm border border-slate-800"
                    >
                      Source Link <ExternalLink size={12} />
                    </a>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex-1 flex flex-col items-center justify-center p-12 border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50/50"
              >
                <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-6 text-slate-300">
                  <Terminal size={32} />
                </div>
                <h3 className="text-xl font-bold text-slate-600 mb-2">Awaiting Execution</h3>
                <p className="text-slate-400 text-center max-w-sm leading-relaxed">
                  The API explorer is ready. Provide a source URL above to begin the extraction process.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* Bottom Bar */}
      <footer className="bg-white border-t border-slate-200 h-10 px-8 flex items-center justify-between shrink-0 z-10">
        <div className="text-[10px] text-slate-400 uppercase tracking-widest flex items-center gap-3">
          <span>Connected via: <span className="text-slate-600 font-bold">Node.js / Express</span></span>
          <span className="w-1 h-1 rounded-full bg-slate-300"></span>
          <span>Environment: <span className="text-slate-600 font-bold lowercase">production-ready</span></span>
        </div>
        <div className="flex gap-6 items-center">
          <a href="#" className="text-[10px] font-bold text-slate-400 hover:text-indigo-600 uppercase tracking-tighter transition-colors">API Documentation</a>
          <a href="#" className="text-[10px] font-bold text-slate-400 hover:text-indigo-600 uppercase tracking-tighter transition-colors">Support</a>
        </div>
      </footer>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #cbd5e1;
        }

        .custom-scrollbar-dark::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar-dark::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar-dark::-webkit-scrollbar-thumb {
          background: #334155;
          border-radius: 10px;
        }
        .custom-scrollbar-dark::-webkit-scrollbar-thumb:hover {
          background: #475569;
        }
      `}</style>
    </div>
  );
}

