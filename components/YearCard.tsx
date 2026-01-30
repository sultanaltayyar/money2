
import React, { useState } from 'react';
import { YearRecord, PaymentStatus } from '../types';

interface YearCardProps {
  record: YearRecord;
  isInitiallyOpen?: boolean;
  onUpdateAmount: (year: number, monthName: string, newAmount: string | number) => void;
  onUpdateDetails: (year: number, monthName: string, newDetails: string) => void;
}

const StatusBadge: React.FC<{ status: PaymentStatus }> = ({ status }) => {
  const configs = {
    [PaymentStatus.PAID]: { text: 'سداد مكتمل', bg: 'bg-emerald-500', textCol: 'text-white' },
    [PaymentStatus.GAP]: { text: 'فجوة سداد', bg: 'bg-rose-500', textCol: 'text-white' },
    [PaymentStatus.DEFICIT]: { text: 'نقص سداد', bg: 'bg-amber-500', textCol: 'text-white' },
    [PaymentStatus.SCHEDULED]: { text: 'مجدول مستقبلي', bg: 'bg-slate-200', textCol: 'text-slate-600' },
    [PaymentStatus.CLOSED]: { text: 'إغلاق المديونية', bg: 'bg-indigo-600', textCol: 'text-white' },
  };
  const config = configs[status];
  return (
    <span className={`text-[9px] px-3 py-1.5 rounded-full font-black uppercase tracking-widest ${config.bg} ${config.textCol} shadow-sm`}>
      {config.text}
    </span>
  );
};

const YearCard: React.FC<YearCardProps> = ({ record, isInitiallyOpen = false, onUpdateAmount, onUpdateDetails }) => {
  const [isOpen, setIsOpen] = useState(isInitiallyOpen);
  const isCurrentYear = record.accentColor === 'indigo';

  return (
    <div className={`group rounded-[2.5rem] md:rounded-[3.5rem] border transition-all duration-700 mb-10 overflow-hidden ${
      isCurrentYear 
        ? 'bg-white border-indigo-200 shadow-2xl relative z-10' 
        : 'bg-white border-slate-200 shadow-xl'
    }`}>
      <div 
        className="p-6 md:p-10 flex flex-col md:flex-row justify-between items-center cursor-pointer hover:bg-slate-50/50 no-print gap-8"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-8 w-full md:w-auto">
          <div className={`${
            isCurrentYear ? 'bg-indigo-600' : 'bg-slate-800'
          } w-16 h-16 md:w-20 md:h-20 rounded-[1.8rem] flex flex-col items-center justify-center text-white shadow-2xl transition-all group-hover:scale-105 shrink-0`}>
            <span className="text-[10px] font-black opacity-50 uppercase tracking-tighter">عام</span>
            <span className="text-2xl font-black leading-none">{record.year}</span>
          </div>
          <div>
            <h3 className={`font-black text-2xl md:text-3xl tracking-tighter ${isCurrentYear ? 'text-indigo-900' : 'text-slate-800'}`}>
              {record.title}
            </h3>
            <p className="text-sm md:text-base font-bold text-slate-400 mt-1">{record.subtitle}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-6 w-full md:w-auto justify-end">
          <div className="hidden md:flex flex-col items-end px-6 border-r border-slate-100">
             <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] mb-1">حالة السجل</span>
             <span className={`text-xs font-black px-4 py-1.5 rounded-xl ${isCurrentYear ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-50 text-slate-500'}`}>
               {isCurrentYear ? 'تتبع نشط' : 'سجل مؤرشف'}
             </span>
          </div>
          <div className={`p-4 rounded-[1.5rem] transition-all duration-500 ${isOpen ? 'bg-indigo-50 rotate-180' : 'bg-slate-50'}`}>
            <svg className={`w-6 h-6 ${isOpen ? 'text-indigo-600' : 'text-slate-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </div>

      <div className={`transition-all duration-700 ease-in-out ${isOpen ? 'max-h-[2500px] opacity-100' : 'max-h-0 opacity-0'} overflow-hidden`}>
        <div className="p-2 md:p-8 pt-0">
          <div className="rounded-[2.5rem] border border-slate-100 overflow-x-auto bg-slate-50/30">
            <table className="w-full text-right min-w-[850px] border-collapse">
              <thead>
                <tr className="bg-white text-[11px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-100">
                  <th className="p-6 md:p-8">الشهر / الفترة</th>
                  <th className="p-6 md:p-8">المبلغ المدفوع</th>
                  <th className="p-6 md:p-8">البيان والتفاصيل</th>
                  <th className="p-6 md:p-8">الرصيد المتبقي (إسقاط)</th>
                  <th className="p-6 md:p-8">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {record.months.map((m, i) => (
                  <tr key={i} className={`hover:bg-white transition-all group ${m.status === PaymentStatus.CLOSED ? 'bg-indigo-600 text-white hover:bg-indigo-700' : ''}`}>
                    <td className="p-6 md:p-8 font-black text-lg">{m.monthName}</td>
                    <td className="p-6 md:p-8">
                      <input 
                        type="text" 
                        value={m.amount}
                        onChange={(e) => onUpdateAmount(record.year, m.monthName, e.target.value)}
                        className={`w-32 bg-transparent border-b-2 border-transparent hover:border-indigo-300 focus:border-indigo-600 outline-none font-black text-xl transition-all text-right ${
                          m.status === PaymentStatus.CLOSED ? 'text-white' : 'text-slate-900'
                        }`}
                      />
                    </td>
                    <td className="p-6 md:p-8">
                      <input 
                        type="text" 
                        value={m.details || ''}
                        onChange={(e) => onUpdateDetails(record.year, m.monthName, e.target.value)}
                        placeholder="أدخل تفاصيل الدفعة..."
                        className={`w-full bg-transparent border-b-2 border-transparent hover:border-slate-300 focus:border-indigo-500 outline-none font-bold text-sm transition-all text-right ${
                          m.status === PaymentStatus.CLOSED ? 'text-indigo-100 placeholder:text-indigo-300' : 'text-slate-500 placeholder:text-slate-300'
                        }`}
                      />
                    </td>
                    <td className="p-6 md:p-8">
                      <div className={`inline-flex items-center px-5 py-2.5 rounded-2xl font-mono text-lg font-black tracking-tight ${
                        m.status === PaymentStatus.CLOSED ? 'bg-white/20 text-white' : 'bg-indigo-50 text-indigo-700'
                      }`}>
                        {m.remainingBalance.toLocaleString()}
                        <span className="text-[10px] mr-2 opacity-50">SAR</span>
                      </div>
                    </td>
                    <td className="p-6 md:p-8"><StatusBadge status={m.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-6 p-6 bg-indigo-50/50 rounded-2xl border border-indigo-100 text-indigo-800 text-sm font-bold flex items-center gap-3">
             <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
             الرصيد المتبقي في الجدول هو إسقاط مستقبلي، بينما الرصيد في الأعلى هو ما لم يُسدد حتى الآن.
          </div>
        </div>
      </div>
    </div>
  );
};

export default YearCard;
