
import React, { useState, useEffect, useMemo } from 'react';
import { DASHBOARD_STATS as INITIAL_STATS, PAYMENT_RECORDS as INITIAL_RECORDS } from './constants';
import SummaryCard from './components/SummaryCard';
import YearCard from './components/YearCard';
import MasterSummary from './components/MasterSummary';
import AiAssistant from './components/AiAssistant';
import { PrintSettingsModal } from './components/PrintSettingsModal';
import { PaymentStatus, YearRecord } from './types';

const App: React.FC = () => {
  const [showMasterSummary, setShowMasterSummary] = useState(false);
  const [showAi, setShowAi] = useState(false);
  
  // Print Modal State
  const [showPrintModal, setShowPrintModal] = useState(false);
  
  // 1. الحالة الأساسية مع التخزين المحلي
  const [records, setRecords] = useState<YearRecord[]>(() => {
    const saved = localStorage.getItem('altayyar_records_v5.1');
    return saved ? JSON.parse(saved) : INITIAL_RECORDS;
  });

  // 2. محرك إعادة الحساب التسلسلي (Waterfall)
  useEffect(() => {
    let runningBalance = INITIAL_STATS.totalDebt;
    
    const recalculated = records.map(year => {
      const updatedMonths = year.months.map(month => {
        const amt = typeof month.amount === 'string' 
          ? (parseFloat(month.amount.replace(/,/g, '')) || 0) 
          : month.amount;
        
        runningBalance -= amt;
        
        return {
          ...month,
          remainingBalance: Math.max(0, runningBalance)
        };
      });
      return { ...year, months: updatedMonths };
    });

    if (JSON.stringify(recalculated) !== JSON.stringify(records)) {
      setRecords(recalculated);
      localStorage.setItem('altayyar_records_v5.1', JSON.stringify(recalculated));
    }
  }, [records]);

  // 3. إحصائيات لوحة التحكم الذكية
  const stats = useMemo(() => {
    let totalPaidActually = 0;
    let totalGifts = 0;

    records.forEach(year => {
      year.months.forEach(month => {
        const amt = typeof month.amount === 'string' 
          ? (parseFloat(month.amount.replace(/,/g, '')) || 0) 
          : month.amount;

        const isActualPayment = [PaymentStatus.PAID, PaymentStatus.DEFICIT, PaymentStatus.CLOSED].includes(month.status);
        if (isActualPayment) {
          totalPaidActually += amt;
        }

        if (month.details) {
          const match = month.details.match(/(\d+(?:\.\d+)?)\s*(?=هدية|هبة|هدي)/);
          if (match) totalGifts += parseFloat(match[1]);
        }
      });
    });

    return {
      totalDebt: INITIAL_STATS.totalDebt,
      paidAmount: totalPaidActually,
      remainingAmount: Math.max(0, INITIAL_STATS.totalDebt - totalPaidActually),
      totalGifts: totalGifts,
      closingDate: INITIAL_STATS.closingDate
    };
  }, [records]);

  const handleUpdateAmount = (year: number, monthName: string, newAmount: string | number) => {
    setRecords(prev => prev.map(y => {
      if (y.year !== year) return y;
      return {
        ...y,
        months: y.months.map(m => m.monthName === monthName ? { ...m, amount: newAmount } : m)
      };
    }));
  };

  const handleUpdateDetails = (year: number, monthName: string, newDetails: string) => {
    setRecords(prev => prev.map(y => {
      if (y.year !== year) return y;
      return {
        ...y,
        months: y.months.map(m => m.monthName === monthName ? { ...m, details: newDetails } : m)
      };
    }));
  };

  const resetData = () => {
    if (confirm('تنبيه: سيتم مسح كافة التعديلات والعودة للأرقام الافتراضية. هل أنت متأكد؟')) {
      setRecords(INITIAL_RECORDS);
      localStorage.removeItem('altayyar_records_v5.1');
    }
  };

  const exportToExcel = () => {
    const statusLabels: Record<PaymentStatus, string> = {
      [PaymentStatus.PAID]: 'سداد مكتمل',
      [PaymentStatus.GAP]: 'فجوة (لم يسدد)',
      [PaymentStatus.DEFICIT]: 'سداد جزئي',
      [PaymentStatus.SCHEDULED]: 'مجدول مستقبلي',
      [PaymentStatus.CLOSED]: 'دفعة الإغلاق',
    };

    let csv = "sep=,\r\n\uFEFF";
    csv += `"السنة","الشهر","المبلغ (ريال)","البيان","الرصيد المتوقع بعد الدفعة","حالة الدفعة"\r\n`;
    
    records.forEach(year => {
      year.months.forEach(m => {
        csv += `"${year.year}","${m.monthName}","${m.amount}","${(m.details || "").replace(/"/g, '""')}","${m.remainingBalance}","${statusLabels[m.status]}"\r\n`;
      });
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.setAttribute("download", `تقرير_الطيار_المالي_${new Date().getFullYear()}.csv`);
    link.click();
  };

  const availableYears = useMemo(() => records.map(r => r.year), [records]);
  const [startYear, setStartYear] = useState<number>(availableYears[0]);
  const [endYear, setEndYear] = useState<number>(availableYears[availableYears.length - 1]);

  const filteredRecords = useMemo(() => {
    return records.filter(r => r.year >= startYear && r.year <= endYear);
  }, [records, startYear, endYear]);

  // Enhanced Print Handler
  const executePrint = (settings: { startYear: number; endYear: number; margin: string }) => {
    // 1. Update view to match print settings
    setStartYear(settings.startYear);
    setEndYear(settings.endYear);
    setShowPrintModal(false);

    // 2. Inject print margins dynamically
    const styleId = 'dynamic-print-margin';
    let styleEl = document.getElementById(styleId);
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }
    styleEl.innerHTML = `@media print { @page { margin: ${settings.margin}; } }`;

    // 3. Print after render update
    setTimeout(() => {
      window.print();
    }, 500);
  };

  return (
    <div className="min-h-screen pb-32 transition-all duration-700 bg-slate-50/50">
      <div className="h-1.5 bg-gradient-to-l from-indigo-600 via-blue-600 to-indigo-500 w-full fixed top-0 left-0 z-[100] no-print"></div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 pt-8 md:pt-16">
        
        {/* Header Section */}
        <header className="relative bg-[#0f172a] p-8 md:p-16 rounded-[2.5rem] md:rounded-[4rem] shadow-2xl shadow-indigo-950/20 mb-12 flex flex-col xl:flex-row justify-between items-center overflow-hidden print:hidden border border-slate-800">
          <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-indigo-500/10 rounded-full blur-[140px] -mr-96 -mt-96 pointer-events-none"></div>
          
          <div className="relative z-10 text-center xl:text-right space-y-6">
            <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-white/5 text-indigo-300 border border-white/10 backdrop-blur-xl text-[10px] font-black tracking-widest uppercase">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
              نظام محترف v5.5
            </div>
            <div>
              <h1 className="text-4xl md:text-7xl font-black text-white tracking-tighter leading-tight mb-4">
                نظام المتابعة المالي
              </h1>
              <p className="text-slate-400 text-lg md:text-xl font-bold max-w-2xl mx-auto xl:mx-0 border-r-4 border-indigo-500 pr-4">
                إحدى أدوات منصة الطيار للحلول الذكية
              </p>
            </div>
          </div>
          
          <div className="no-print relative z-10 flex flex-col gap-6 mt-12 xl:mt-0 w-full md:w-auto">
            <button 
              onClick={() => setShowAi(true)}
              className="bg-white text-slate-900 hover:bg-indigo-50 px-10 py-6 rounded-[2.5rem] flex items-center justify-center gap-4 font-black transition-all shadow-2xl group"
            >
              <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
              </div>
              <span className="text-xl">المساعد الذكي</span>
            </button>
            <div className="grid grid-cols-2 gap-4">
              <button onClick={exportToExcel} className="bg-slate-800 text-slate-300 hover:text-white border border-slate-700 py-5 rounded-2xl font-black transition-all text-sm">تصدير Excel</button>
              <button onClick={() => setShowPrintModal(true)} className="bg-indigo-600 text-white hover:bg-indigo-500 py-5 rounded-2xl font-black shadow-xl shadow-indigo-900/40 transition-all text-sm flex items-center justify-center gap-2">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
                طباعة التقرير
              </button>
            </div>
          </div>
        </header>

        {/* Dashboard Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 md:gap-6 mb-12 animate-fade-in-up">
          <SummaryCard label="إجمالي المطلوب" value={stats.totalDebt} subValue="SAR" />
          <SummaryCard label="المسدد فعلياً" value={stats.paidAmount} variant="success" subValue="SAR" />
          <SummaryCard label="المبلغ المتبقي حالياً" value={stats.remainingAmount} variant="warning" subValue="SAR" />
          <SummaryCard label="إجمالي الهبات" value={stats.totalGifts} variant="primary" subValue="SAR" icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>} />
          <SummaryCard label="موعد الإغلاق" value={stats.closingDate} variant="primary" />
        </section>

        {/* Filters */}
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6 mb-12 no-print bg-white p-6 rounded-[3rem] border border-slate-200 shadow-xl shadow-slate-200/40">
          <div className="flex items-center gap-8">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2">من عام</label>
              <select value={startYear} onChange={(e) => setStartYear(Number(e.target.value))} className="bg-slate-50 border-none rounded-2xl px-6 py-3 font-black text-slate-800 outline-none hover:bg-slate-100 transition-colors cursor-pointer">
                {availableYears.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2">إلى عام</label>
              <select value={endYear} onChange={(e) => setEndYear(Number(e.target.value))} className="bg-slate-50 border-none rounded-2xl px-6 py-3 font-black text-slate-800 outline-none hover:bg-slate-100 transition-colors cursor-pointer">
                {availableYears.filter(y => y >= startYear).map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          </div>
          
          <div className="flex items-center gap-4 w-full lg:w-auto">
            <button onClick={resetData} className="px-8 py-4 bg-white text-rose-600 border border-rose-100 rounded-2xl text-[10px] font-black hover:bg-rose-50 transition-all">إعادة ضبط</button>
            <button 
              onClick={() => setShowMasterSummary(!showMasterSummary)} 
              className={`flex-1 lg:flex-none px-10 py-4 rounded-2xl text-[10px] font-black tracking-widest uppercase transition-all shadow-xl flex items-center justify-center gap-3 ${showMasterSummary ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-white'}`}
            >
              {showMasterSummary ? 'إغلاق السجل الموحد' : 'عرض السجل الموحد'}
            </button>
          </div>
        </div>

        {/* Year Cards */}
        <div className="space-y-10">
          {showMasterSummary && <MasterSummary records={records} />}
          {filteredRecords.map((record) => (
            <YearCard 
              key={record.year} 
              record={record} 
              isInitiallyOpen={record.year === 2026}
              onUpdateAmount={handleUpdateAmount}
              onUpdateDetails={handleUpdateDetails}
            />
          ))}
        </div>

        {showAi && <AiAssistant records={records} stats={stats} onClose={() => setShowAi(false)} />}
        
        {/* Print Settings Modal */}
        <PrintSettingsModal 
          isOpen={showPrintModal}
          onClose={() => setShowPrintModal(false)}
          onPrint={executePrint}
          availableYears={availableYears}
          currentStart={startYear}
          currentEnd={endYear}
        />

        <footer className="mt-48 pb-20 text-center no-print">
           <div className="max-w-xl mx-auto space-y-6 pt-12 border-t border-slate-200">
             <div className="w-16 h-16 bg-[#0f172a] rounded-[1.5rem] flex items-center justify-center mx-auto text-white shadow-2xl rotate-3">
                <span className="font-black text-3xl">A</span>
             </div>
             <div>
                <h4 className="text-xl font-black text-slate-900 mb-2">منصة الطيار للحلول الذكية</h4>
                <p className="text-xs text-slate-400 font-bold leading-relaxed">
                  جميع الحقوق محفوظة © 2025 - نظام المتابعة المالي<br/>
                  البرامج العالمية للحلول الرقمية - نسخة مرخصة
                </p>
             </div>
           </div>
        </footer>
      </div>
    </div>
  );
};

export default App;
