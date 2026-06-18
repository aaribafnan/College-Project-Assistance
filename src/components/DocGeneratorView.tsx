import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Loader2, FileText, CheckCircle2 } from 'lucide-react';

export default function DocGeneratorView() {
  const [projectName, setProjectName] = useState('');
  const [description, setDescription] = useState('');
  const [docType, setDocType] = useState('readme');
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState('');

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectName.trim() || !description.trim() || isGenerating) return;

    setIsGenerating(true);
    setResult('');
    
    try {
      const response = await fetch('/api/generate-docs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectName, description, docType })
      });
      if (!response.ok) throw new Error('API Error');
      const data = await response.json();
      setResult(data.result);
    } catch (err) {
      console.error(err);
      setResult('Failed to generate documentation. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(result);
  };

  return (
    <div className="flex flex-col h-full overflow-hidden bg-zinc-950">
      <div className="p-4 border-b border-zinc-800 bg-zinc-950 shrink-0">
        <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-400 flex items-center gap-2">
          <span className="inline-block w-2 h-2 bg-emerald-500 rounded-sm shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span> Documentation Wizard
        </h2>
        <p className="text-[10px] text-zinc-500 mt-1">Automated READMEs & Academic Reports</p>
      </div>

      <div className="flex-1 overflow-hidden flex flex-row">
        {/* Input Form */}
        <div className="w-80 bg-zinc-900 border-r border-zinc-800 p-4 overflow-y-auto shrink-0 flex flex-col gap-5">
          <form className="flex flex-col gap-4" onSubmit={handleGenerate}>
            <div>
              <label className="block text-[10px] uppercase tracking-widest font-bold text-zinc-500 mb-2">Project Title</label>
              <input
                type="text"
                required
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="E.g. AutoGrade ML"
                className="w-full bg-zinc-950 border border-zinc-800 rounded px-2 py-1.5 text-xs text-zinc-300 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-widest font-bold text-zinc-500 mb-2">What does it do?</label>
              <textarea
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={5}
                placeholder="Short description..."
                className="w-full bg-zinc-950 border border-zinc-800 rounded px-2 py-1.5 text-xs text-zinc-300 focus:outline-none focus:border-emerald-500 resize-none"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-widest font-bold text-zinc-500 mb-2">Document Type</label>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded px-2 py-1.5 text-xs text-zinc-300 focus:outline-none focus:border-emerald-500"
              >
                <option value="readme">GitHub README.md</option>
                <option value="report">Project Report Outline</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={isGenerating || !projectName.trim() || !description.trim()}
              className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white py-1.5 rounded text-[10px] font-bold uppercase tracking-wider transition-colors flex justify-center items-center gap-2 mt-4"
            >
              {isGenerating ? <Loader2 size={14} className="animate-spin" /> : "DRAFT DOCUMENT"}
            </button>
          </form>
        </div>

        {/* Output View */}
        <div className="flex-1 bg-zinc-950 overflow-y-auto p-6 relative">
          {!isGenerating && !result && (
            <div className="h-full flex flex-col items-center justify-center text-zinc-600">
              <FileText size={32} className="mb-3 opacity-50" />
              <p className="text-xs font-mono uppercase tracking-wide">Ready for prompt injection</p>
            </div>
          )}

          {isGenerating && (
            <div className="h-full flex flex-col items-center justify-center text-emerald-500">
              <Loader2 size={32} className="animate-spin mb-3" />
              <p className="text-xs font-mono uppercase tracking-wide">Compiling documentation...</p>
            </div>
          )}

          {result && !isGenerating && (
            <div className="max-w-4xl mx-auto">
              <div className="mb-4 flex justify-end">
                <button 
                  onClick={copyToClipboard}
                  className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-zinc-400 bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded hover:bg-zinc-800 hover:text-emerald-400 transition-colors"
                >
                  <CheckCircle2 size={14} /> Copy Source
                </button>
              </div>
              <div className="bg-zinc-900 border border-zinc-800 p-6 rounded">
                <div className="prose prose-sm prose-invert max-w-none prose-pre:bg-zinc-950 prose-pre:border prose-pre:border-zinc-800 prose-headings:text-zinc-200">
                  <div className="markdown-body">
                    <ReactMarkdown>{result}</ReactMarkdown>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
