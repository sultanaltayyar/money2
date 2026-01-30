
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { YearRecord } from '../types';

interface AiAssistantProps {
  onClose: () => void;
  records: YearRecord[];
  stats: any;
}

const AiAssistant: React.FC<AiAssistantProps> = ({ onClose, records, stats }) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'model'; text: string }[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (customPrompt?: string) => {
    const textToSend = customPrompt || input;
    if (!textToSend.trim() || loading) return;

    const userMsg = { role: 'user' as const, text: textToSend };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const context = `
        You are a World-Class Financial Analyst for ALTAYYAR AI PRO.
        Current Debt Stats: ${JSON.stringify(stats)}
        Live User Data (Editable): ${JSON.stringify(records)}
        Language: Arabic (Professional/Formal).
        Instruction: Analyze these live figures. If the user changed amounts, reflect that in your reasoning.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: [...messages, userMsg].map(m => ({ role: m.role, parts: [{ text: m.text }] })),
        config: { systemInstruction: context },
      });

      setMessages(prev => [...prev, { role: 'model', text: response.text || "حدث خطأ في المعالجة." }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', text: "خطأ في الاتصال بالسيرفر." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/70 backdrop-blur-xl">
      <div className="bg-white w-full max-w-4xl h-[85vh] rounded-[3.5rem] shadow-2xl flex flex-col overflow-hidden animate-slide-up">
        <div className="p-8 bg-indigo-600 text-white flex justify-between items-center">
          <div className="flex items-center gap-4">
            <h2 className="font-black text-2xl">المحلل المالي الذكي 🧠</h2>
            <span className="text-xs bg-white/20 px-3 py-1 rounded-full font-black">PRO EDITION</span>
          </div>
          <button onClick={onClose} className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-all">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-10 space-y-8 bg-slate-50">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center p-10 space-y-4">
              <h3 className="text-2xl font-black text-slate-900">كيف يمكنني مساعدتك في بياناتك الحالية؟</h3>
              <p className="text-slate-500 max-w-md">يمكنني تحليل الأرقام التي قمت بتعديلها وتوقع تواريخ الإغلاق الجديدة.</p>
              <div className="flex gap-2 pt-4">
                {["تحليل الوضع الحالي", "متى سأغلق المديونية؟"].map(s => (
                  <button key={s} onClick={() => handleSend(s)} className="px-5 py-3 bg-white border border-slate-200 rounded-xl text-xs font-black hover:border-indigo-500 transition-all">{s}</button>
                ))}
              </div>
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-start' : 'justify-end'}`}>
              <div className={`max-w-[85%] p-6 rounded-[2rem] ${m.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-white border border-slate-100 text-slate-700 rounded-tl-none shadow-xl'}`}>
                <div className="whitespace-pre-wrap text-sm font-medium">{m.text}</div>
              </div>
            </div>
          ))}
          {loading && <div className="text-indigo-600 font-black text-xs animate-pulse">جاري التحليل المالي...</div>}
        </div>
        <div className="p-8 bg-white border-t border-slate-100">
          <div className="relative max-w-2xl mx-auto">
            <input 
              value={input} 
              onChange={e => setInput(e.target.value)} 
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              placeholder="اسأل المحلل المالي..." 
              className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-4 px-6 outline-none focus:border-indigo-500 transition-all font-bold"
            />
            <button onClick={() => handleSend()} className="absolute left-3 top-1/2 -translate-y-1/2 bg-indigo-600 text-white p-2 rounded-xl">
               <svg className="w-5 h-5 rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 5l7 7-7 7" /></svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AiAssistant;
