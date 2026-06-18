import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { Send, User, Bot, Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';

interface Message {
  role: 'user' | 'model';
  content: string;
}

export default function ChatView() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', content: "Hello! I'm your AI Teaching Assistant. I specialize in Python, Machine Learning, and Data Analytics. How can I help you with your college project today?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const newMsg: Message = { role: 'user', content: input.trim() };
    const currentMessages = [...messages, newMsg];
    setMessages(currentMessages);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: currentMessages })
      });

      if (!response.ok || !response.body) {
        throw new Error('Failed to connect to chat API');
      }

      setMessages([...currentMessages, { role: 'model', content: '' }]);

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');

      let done = false;
      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;
        if (value) {
          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n');
          for (const line of lines) {
            if (line.startsWith('data: ') && !line.includes('[DONE]')) {
              try {
                const data = JSON.parse(line.slice(5));
                setMessages((prev) => {
                  const newArray = [...prev];
                  const lastIndex = newArray.length - 1;
                  newArray[lastIndex] = {
                    ...newArray[lastIndex],
                    content: newArray[lastIndex].content + data.text
                  };
                  return newArray;
                });
              } catch (e) {
                console.error("Error parsing JSON chunk", e);
              }
            }
          }
        }
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'model', content: "Sorry, I encountered an error. Please try again." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950 relative overflow-hidden">
      <div className="p-4 border-b border-zinc-800 shrink-0">
        <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-400 flex items-center gap-2">
          <span className="inline-block w-2 h-2 bg-emerald-500 rounded-sm shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>
          AI Tutor Chat
        </h2>
        <p className="text-[10px] text-zinc-500 mt-1">Python Execution Kernel / Concept Guide</p>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4 font-mono text-[11px] leading-relaxed select-text">
        {messages.map((msg, idx) => (
          <div key={idx} className={cn("flex gap-3 max-w-3xl", msg.role === 'user' ? 'ml-auto flex-row-reverse' : '')}>
            <div className={cn("shrink-0 size-6 rounded flex items-center justify-center border", msg.role === 'model' ? 'bg-zinc-900 border-zinc-700 text-emerald-400' : 'bg-zinc-800 border-zinc-600 text-zinc-300')}>
              {msg.role === 'model' ? <Bot size={14} /> : <User size={14} />}
            </div>
            <div className={cn("prose prose-sm prose-invert max-w-none prose-pre:bg-zinc-900 prose-pre:border prose-pre:border-zinc-800", msg.role === 'user' ? 'bg-zinc-800 rounded px-3 py-2 text-zinc-200' : 'py-1 text-zinc-300')}>
              {msg.role === 'user' ? (
                <p className="m-0 whitespace-pre-wrap">{msg.content}</p>
              ) : (
                <div className="markdown-body">
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-3 max-w-3xl">
            <div className="shrink-0 size-6 rounded bg-zinc-900 border border-zinc-700 flex items-center justify-center text-emerald-400">
              <Bot size={14} />
            </div>
            <div className="flex items-center text-emerald-500 py-1">
              <span className="animate-pulse">[OUTPUT] Processing request...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-zinc-800 shrink-0 bg-zinc-950">
        <form onSubmit={handleSubmit} className="flex gap-2 max-w-4xl mx-auto align-center border border-zinc-800 rounded bg-zinc-900 p-1 focus-within:border-emerald-500 transition-colors">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
            placeholder="[root@projpilot ~]$ Enter query..."
            className="flex-1 bg-transparent px-3 py-1 outline-none text-xs font-mono text-zinc-200 placeholder:text-zinc-600"
          />
          <button 
            type="submit"
            disabled={isLoading || !input.trim()}
            className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded px-3 py-1 flex items-center justify-center transition-colors text-[10px] font-bold"
          >
            EXECUTE
          </button>
        </form>
      </div>
    </div>
  );
}
