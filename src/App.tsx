/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import ChatView from './components/ChatView';
import IdeaGeneratorView from './components/IdeaGeneratorView';
import DocGeneratorView from './components/DocGeneratorView';
import { BookOpen, Lightbulb, MessageSquare, GraduationCap } from 'lucide-react';
import { cn } from './lib/utils';

type View = 'chat' | 'ideas' | 'docs';

export default function App() {
  const [activeView, setActiveView] = useState<View>('chat');

  const NavItem = ({ view, icon: Icon, label }: { view: View; icon: any; label: string }) => (
    <button
      onClick={() => setActiveView(view)}
      className={cn(
        "flex w-full items-center justify-between px-3 py-1.5 text-xs hover:bg-zinc-800 rounded transition-colors text-left font-semibold",
        activeView === view 
          ? "bg-zinc-800/50 border border-zinc-700 text-emerald-400" 
          : "text-zinc-400 hover:text-zinc-200"
      )}
    >
      <div className="flex items-center gap-2">
        <Icon className={cn("size-4", activeView === view ? "text-emerald-400" : "text-zinc-500")} />
        <span>{label}</span>
      </div>
    </button>
  );

  return (
    <div className="flex h-screen bg-zinc-950 text-zinc-300 font-sans overflow-hidden select-none">
      {/* Sidebar */}
      <aside className="w-64 border-r border-zinc-800 bg-zinc-900 flex flex-col shrink-0 flex-none h-full">
        <div className="p-4 border-b border-zinc-800">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
            <span className="text-xs font-bold uppercase tracking-widest text-zinc-100">ProjAssist v2.4</span>
          </div>
          <p className="text-[10px] text-zinc-500 leading-tight">Academic Project Guide</p>
        </div>
        <nav className="flex-1 overflow-y-auto p-2 space-y-1">
          <div className="pt-2 px-3 py-2 text-[10px] uppercase text-zinc-500 font-bold tracking-tighter">Resources</div>
          <NavItem view="chat" icon={MessageSquare} label="AI Tutor Chat" />
          <NavItem view="ideas" icon={Lightbulb} label="Project Brainstorm" />
          <NavItem view="docs" icon={BookOpen} label="Document Writer" />
        </nav>
      </aside>

      {/* Main Container */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-zinc-950">
        {activeView === 'chat' && <ChatView />}
        {activeView === 'ideas' && <IdeaGeneratorView />}
        {activeView === 'docs' && <DocGeneratorView />}
      </main>
    </div>
  );
}
