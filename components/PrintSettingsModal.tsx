
import React, { useState } from 'react';

interface PrintSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPrint: (settings: { startYear: number; endYear: number; margin: string }) => void;
  availableYears: number[];
  currentStart: number;
  currentEnd: number;
}

export const PrintSettingsModal: React.FC<PrintSettingsModalProps> = ({ 
  isOpen, onClose, onPrint, availableYears, currentStart, currentEnd 
}) => {
  const [startYear, setStartYear] = useState(currentStart);
  const [endYear, setEndYear] = useState(currentEnd);
  const [margin, setMargin] = useState('15mm');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md animate-fade-in-up">
      <div className="bg-white w-full max-w-lg rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full -mr-32 -mt-32 z-0"></div>
        
        <div className="relative z-10">
          <h3 className="text-2xl font-black text-slate-900 mb-2">إعدادات تقرير الطباعة</h3>
          <p className="text-slate-500 font-medium mb-8">تخصيص نطاق التاريخ وهوامش الصفحة للتقرير.</p>

          <div className="space-y-6">
            {/* Date Range Selection */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">نطاق التقرير الزمني</label>
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <span className="text-xs font-bold text-slate-500 block mb-1">من عام</span>
                  <select 
                    value={startYear} 
                    onChange={(e) => setStartYear(Number(e.target.value))}
                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 font-black text-slate-800 outline-none focus:border-indigo-500"
                  >
                    {availableYears.map(y => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
                <div className="text-slate-300">
                  <svg className="w-5 h-5 rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
                </div>
                <div className="flex-1">
                  <span className="text-xs font-bold text-slate-500 block mb-1">إلى عام</span>
                  <select 
                    value={endYear} 
                    onChange={(e) => setEndYear(Number(e.target.value))}
                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 font-black text-slate-800 outline-none focus:border-indigo-500"
                  >
                    {availableYears.filter(y => y >= startYear).map(y => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {/* Margin Selection */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">هوامش الصفحة</label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'قياسي', value: '20mm' },
                  { label: 'ضيق (بيانات أكثر)', value: '10mm' },
                  { label: 'عريض', value: '30mm' },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setMargin(opt.value)}
                    className={`py-3 rounded-xl text-xs font-bold transition-all border ${
                      margin === opt.value 
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-200' 
                        : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-8 flex gap-4">
            <button 
              onClick={() => onPrint({ startYear, endYear, margin })} 
              className="flex-1 bg-indigo-600 text-white py-4 rounded-2xl font-black shadow-xl shadow-indigo-200 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
              طباعة التقرير
            </button>
            <button 
              onClick={onClose} 
              className="px-8 bg-slate-100 text-slate-600 py-4 rounded-2xl font-bold hover:bg-slate-200 transition-all"
            >
              إلغاء
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
