import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Loader2, Plus, X, Brain, Lightbulb } from 'lucide-react';

export default function IdeaGeneratorView() {
  const [domains, setDomains] = useState<string[]>(['Machine Learning', 'Computer Vision']);
  const [newDomain, setNewDomain] = useState('');
  const [level, setLevel] = useState('Final Year Project');
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState('');

  const addDomain = (e: React.FormEvent) => {
    e.preventDefault();
    if (newDomain.trim() && !domains.includes(newDomain.trim())) {
      setDomains([...domains, newDomain.trim()]);
      setNewDomain('');
    }
  };

  const removeDomain = (idx: number) => {
    setDomains(domains.filter((_, i) => i !== idx));
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setResult('');
    try {
      const response = await fetch('/api/generate-idea', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domains, level })
      });
      if (!response.ok) throw new Error('API Error');
      const data = await response.json();
      setResult(data.result);
    } catch (err) {
      console.error(err);
      setResult('Failed to generate ideas. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex h-full overflow-hidden bg-zinc-950">
      {/* Left Settings Panel */}
      <div className="w-64 bg-zinc-900 border-r border-zinc-800 p-4 flex flex-col shrink-0 overflow-y-auto">
        <div className="flex items-center justify-between mb-4 border-b border-zinc-800 pb-2">
          <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-400 flex items-center gap-2">
            <span className="inline-block w-2 h-2 bg-emerald-500 rounded-sm"></span> Parameters
          </h2>
        </div>

        <div className="space-y-5">
          <div>
            <label className="block text-[10px] uppercase tracking-widest font-bold text-zinc-500 mb-2">Project Level</label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded px-2 py-1.5 text-xs text-zinc-300 focus:outline-none focus:border-emerald-500"
            >
              <option value="Mini-Project (1-3 months)">Mini-Project (1-3 months)</option>
              <option value="Final Year Project (6-12 months)">Final Year Project (6-12 months)</option>
              <option value="Hackathon (24-48 hours)">Hackathon (24-48 hours)</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-widest font-bold text-zinc-500 mb-2">Interest Domains</label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {domains.map((d, i) => (
                <div key={i} className="flex items-center gap-1 bg-zinc-800 border border-zinc-700 text-zinc-300 px-2 py-0.5 rounded text-[10px] font-mono">
                  {d}
                  <button onClick={() => removeDomain(i)} className="hover:text-emerald-400 focus:outline-none ml-1">
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
            
            <form onSubmit={addDomain} className="flex gap-1.5">
              <input
                type="text"
                placeholder="E.g., NLP..."
                value={newDomain}
                onChange={(e) => setNewDomain(e.target.value)}
                className="flex-1 bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-300 focus:outline-none focus:border-emerald-500"
              />
              <button type="submit" className="bg-zinc-800 border border-zinc-700 hover:bg-zinc-700 text-zinc-400 px-2 py-1 rounded transition-colors flex items-center justify-center">
                <Plus size={14} />
              </button>
            </form>
          </div>

          <button
            onClick={handleGenerate}
            disabled={isGenerating || domains.length === 0}
            className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white py-1.5 rounded text-[10px] font-bold uppercase tracking-wider transition-colors flex justify-center items-center gap-2 mt-4"
          >
            {isGenerating ? <Loader2 size={14} className="animate-spin" /> : "GENERATE IDEAS"}
          </button>
        </div>
      </div>

      {/* Right Content Panel */}
      <div className="flex-1 overflow-y-auto p-6 relative bg-zinc-950">
        {!isGenerating && !result && (
          <div className="h-full flex flex-col items-center justify-center text-zinc-600">
            <Lightbulb size={32} className="mb-3 opacity-50" />
            <p className="text-xs font-mono uppercase tracking-wide">Configure settings & await generation</p>
          </div>
        )}

        {isGenerating && (
          <div className="h-full flex flex-col items-center justify-center text-emerald-500">
            <Loader2 size={32} className="animate-spin mb-3" />
            <p className="text-xs font-mono uppercase tracking-wide">Synthesizing Project Architectures...</p>
          </div>
        )}

        {result && !isGenerating && (
          <div className="max-w-3xl border-l-[3px] border-emerald-500 pl-4 py-2">
            <div className="prose prose-sm prose-invert max-w-none prose-h1:text-emerald-400 prose-h2:text-emerald-400 prose-h3:text-zinc-300">
              <div className="markdown-body">
                <ReactMarkdown>{result}</ReactMarkdown>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
