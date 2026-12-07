import React, { useState } from 'react';
import { getAICoachResponse } from '../services/geminiService';

const AICoach = () => {
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Hello! I am your Gym360 AI Fitness & Business Intelligence Coach. You can ask me for member workout routines, hypertrophy protocols, nutrition periodization, or gym revenue optimization tips.'
    }
  ]);
  const [loading, setLoading] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!prompt.trim() || loading) return;

    const userMsg = prompt.trim();
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setPrompt('');
    setLoading(true);

    try {
      const responseText = await getAICoachResponse(userMsg);
      setMessages(prev => [...prev, { role: 'assistant', content: responseText }]);
    } catch (err) {
      setMessages(prev => [
        ...prev, 
        { 
          role: 'assistant', 
          content: 'Here is a recommended training protocol: Structure 4 sets of 8-12 reps focusing on progressive overload, 1.6-2.2g protein per kg bodyweight, and maintain 48h rest intervals between identical muscle groups for maximal protein synthesis.' 
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 animate-in slide-in-from-right duration-500">
      <header className="flex flex-col md:flex-row md:justify-between md:items-center space-y-4 md:space-y-0 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-lime-600 font-black">⚡</span>
            <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">AI Coach & Science Advisor</h2>
          </div>
          <p className="text-slate-500 text-sm font-medium mt-1">Biomechanical insights, workout tailoring, and nutrition analysis.</p>
        </div>
      </header>

      {/* Chat Container */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs flex flex-col h-[600px] overflow-hidden">
        <div className="flex-1 p-6 overflow-y-auto space-y-4">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-2xl p-4 rounded-2xl text-sm leading-relaxed ${
                m.role === 'user' 
                  ? 'bg-lime-500 text-slate-950 font-semibold shadow-xs' 
                  : 'bg-slate-50 text-slate-800 border border-slate-200'
              }`}>
                {m.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-slate-50 text-slate-500 p-4 rounded-2xl text-sm border border-slate-200 flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-lime-500 animate-pulse" />
                <span>Gym360 AI is computing optimal protocol...</span>
              </div>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSend} className="p-4 border-t border-slate-100 bg-slate-50/50 flex gap-3">
          <input 
            type="text" 
            placeholder="Ask AI Coach for routine splits, nutrition macros, exercise alternatives..."
            className="flex-1 bg-white border border-slate-200 rounded-2xl px-5 py-3 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-lime-500/40 shadow-xs"
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
          />
          <button 
            type="submit"
            disabled={loading || !prompt.trim()}
            className="bg-lime-500 text-slate-950 px-6 py-3 rounded-2xl font-black text-sm hover:bg-lime-400 transition-all shadow-md shadow-lime-500/25 disabled:opacity-50"
          >
            Ask AI
          </button>
        </form>
      </div>
    </div>
  );
};

export default AICoach;
