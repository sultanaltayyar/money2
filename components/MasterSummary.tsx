
import React from 'react';
import { PaymentStatus, YearRecord } from '../types';

interface MasterSummaryProps {
  records: YearRecord[];
}

const MasterSummary: React.FC<MasterSummaryProps> = ({ records }) => {
  const allMonths = records.flatMap(record => 
    record.months.map(m => ({
      year: record.year,
      ...m
    }))
  );

  return (
    <div className="bg-white rounded-[3rem] border border-slate-100 shadow-2xl overflow-hidden mb-16 animate-slide-up">
      <div className="p-10 bg-slate-50/50 border-b border-slate-100 flex flex-col xl:flex-row justify-between gap-8">
        <div>
          <h2 className="text-3xl font-black text-slate-900 mb-2">السجل التراكمي الشامل</h2>
          <p className="text-slate-500 font-medium">عرض متزامن لكافة المدفوعات التاريخية والمستقبلية</p>
        </div>
        <div className="flex gap-4">
          <div className="px-6 py-4 bg-white rounded-2xl border border-slate-200 shadow-sm">
            <span className="block text-[10px] font-black text-slate-400 mb-1">دورة السداد</span>
            <span className="text-2xl font-black text-emerald-600">{allMonths.length} شهر</span>
          </div>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-right border-collapse min-w-[800px]">
          <thead>
            <tr className="bg-slate-50/30 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-100">
              <th className="p-6">الفترة</th>
              <th className="p-6">المبلغ</th>
              <th className="p-6">الرصيد المتبقي</th>
              <th className="p-6">الحالة</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {allMonths.map((m, idx) => (
              <tr key={idx} className="hover:bg-indigo-50/30 transition-all group">
                <td className="p-6">
                  <div className="flex items-center gap-4">
                    <span className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center text-[10px] font-black">{m.year}</span>
                    <span className="font-black text-slate-800">{m.monthName}</span>
                  </div>
                </td>
                <td className="p-6 font-black text-slate-900">{typeof m.amount === 'number' ? m.amount.toLocaleString() : m.amount}</td>
                <td className="p-6">
                  <span className="font-mono font-black text-indigo-600 bg-indigo-50 px-3 py-1 rounded-lg">
                    {m.remainingBalance.toLocaleString()}
                  </span>
                </td>
                <td className="p-6">
                  <span className={`text-[9px] px-3 py-1.5 rounded-full font-black ${m.status === PaymentStatus.PAID ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-500'}`}>
                    {m.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MasterSummary;
