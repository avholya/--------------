import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  DollarSign, 
  PieChart, 
  RefreshCcw, 
  Lightbulb, 
  Target, 
  Briefcase,
  AlertCircle,
  ArrowRight,
  Info,
  Sparkles,
  ChevronDown,
  Sun,
  Moon
} from 'lucide-react';
import { BusinessData, CalculationResult } from '../types';
import { analyzeBusiness } from '../lib/gemini';
import { cn } from '../lib/utils';
import { NICHE_BACKGROUNDS } from '../constants';

const INITIAL_DATA: BusinessData = {
  averageCheck: 0,
  clientsCount: 0,
  niche: '',
  currency: '₽',
  expenses: {
    marketing: 0,
    rent: 0,
    salary: 0,
    other: 0,
  },
};

const SAMPLE_DATA: BusinessData = {
  averageCheck: 2500,
  clientsCount: 150,
  niche: 'Салон красоты',
  currency: '₽',
  expenses: {
    marketing: 30000,
    rent: 50000,
    salary: 100000,
    other: 10000,
  },
};

interface NicheInfo {
  name: string;
  description: string;
  typicalExpenses: string[];
}

const NICHE_DETAILS: Record<string, NicheInfo> = {
  'Кофейня': {
    name: 'Кофейня',
    description: 'Бизнес с высокой долей переменных расходов на зерно и молоко.',
    typicalExpenses: ['Аренда', 'Зерно/Молоко', 'Зарплата']
  },
  'Цветы': {
    name: 'Цветы',
    description: 'Высокие риски списания (до 30%). Сезонность — главный фактор.',
    typicalExpenses: ['Закупка', 'Списания', 'Флорист']
  },
  'IT': {
    name: 'IT-услуги',
    description: 'Низкие косты, высокий ФОТ. Главное — стоимость лида.',
    typicalExpenses: ['ФОТ', 'Маркетинг', 'Сервисы']
  },
  'Салон': {
    name: 'Салон красоты',
    description: 'Привязка к мастерам. Важна возвращаемость клиентов.',
    typicalExpenses: ['Расходники', 'Аренда', 'Процент']
  },
  'СТО': {
    name: 'СТО',
    description: 'Высокие затраты на оборудование и аренду боксов.',
    typicalExpenses: ['Запчасти', 'Оборудование', 'Механик']
  },
  'Онлайн': {
    name: 'Онлайн-курсы',
    description: 'Масштабируемая модель. Трафик — основная статья расходов.',
    typicalExpenses: ['Трафик', 'Платформа', 'Кураторы']
  },
  'Другое': {
    name: 'Другое',
    description: 'AI проанализирует модель на основе ваших данных.',
    typicalExpenses: ['Маркетинг', 'Команда', 'Развитие']
  }
};

const NICHES = Object.keys(NICHE_DETAILS);
const CURRENCIES = ['₽', '$', '€'];

export default function MobileApp({ theme, toggleTheme }: { theme: 'light' | 'dark'; toggleTheme: () => void }) {
  const [data, setData] = useState<BusinessData>(INITIAL_DATA);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeStep, setActiveStep] = useState(0);

  const [showNichePicker, setShowNichePicker] = useState(false);
  const [showCurrencyPicker, setShowCurrencyPicker] = useState(false);
  const [infoPopup, setInfoPopup] = useState<NicheInfo | null>(null);
  const [isOtherSelected, setIsOtherSelected] = useState(false);

  const results = useMemo((): CalculationResult => {
    const revenue = data.averageCheck * data.clientsCount;
    const totalExpenses = data.expenses.marketing + data.expenses.rent + data.expenses.salary + data.expenses.other;
    const netProfit = revenue - totalExpenses;
    const breakEvenPoint = data.averageCheck > 0 ? totalExpenses / data.averageCheck : 0;
    const profitMargin = revenue > 0 ? (netProfit / revenue) * 100 : 0;
    return { revenue, totalExpenses, netProfit, breakEvenPoint, profitMargin };
  }, [data]);

  const handleInputChange = (field: string, value: any, isExpense = false) => {
    if (isExpense) {
      const safeValue = isNaN(Number(value)) ? 0 : Math.max(0, Number(value));
      setData(prev => ({
        ...prev,
        expenses: { ...prev.expenses, [field]: safeValue }
      }));
    } else {
      setData(prev => ({ ...prev, [field]: value }));
    }
    if (analysis) setAnalysis(null);
  };

  const handleCalculate = async () => {
    if (data.averageCheck <= 0 || data.clientsCount <= 0 || !data.niche) {
      setError("Укажите все данные");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await analyzeBusiness(data, results);
      setAnalysis(res);
      setActiveStep(2); // Move to results step
    } catch (err) {
      setError("AI-аналитик недоступен");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100 pb-10 flex flex-col relative">
      {/* Niche Specific Background for Light Theme */}
      <AnimatePresence>
        {theme === 'light' && data.niche && (NICHE_BACKGROUNDS[data.niche] || isOtherSelected) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.12 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-0 pointer-events-none transition-all duration-1000 blur-[1px]"
            style={{
              backgroundImage: `url(${isOtherSelected ? NICHE_BACKGROUNDS['Другое'] : NICHE_BACKGROUNDS[data.niche]})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          />
        )}
      </AnimatePresence>
      {/* Popups & Pickers */}
      <AnimatePresence>
        {infoPopup && (
          <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setInfoPopup(null)} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" />
            <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-t-[32px] sm:rounded-[32px] overflow-hidden shadow-2xl">
              <div className="p-8 space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-black text-slate-900 dark:text-slate-100">{infoPopup.name}</h3>
                  <button onClick={() => setInfoPopup(null)} className="p-2 bg-slate-100 dark:bg-slate-800 rounded-full"><ChevronDown className="w-5 h-5 text-slate-400" /></button>
                </div>
                <p className="text-slate-600 dark:text-slate-400 font-medium">{infoPopup.description}</p>
                <div className="space-y-3">
                  <h4 className="text-[10px] font-black uppercase text-slate-400">Типичные затраты</h4>
                  <div className="flex flex-wrap gap-2">
                    {infoPopup.typicalExpenses.map(e => <span key={e} className="px-3 py-1.5 bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 border border-indigo-100 dark:border-indigo-900/30 rounded-lg text-xs font-bold">{e}</span>)}
                  </div>
                </div>
                <button onClick={() => setInfoPopup(null)} className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black shadow-lg shadow-indigo-200 dark:shadow-none">Понятно</button>
              </div>
            </motion.div>
          </div>
        )}

        {showNichePicker && (
          <div className="fixed inset-0 z-[90] flex items-end">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowNichePicker(false)} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
            <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} className="relative w-full bg-white dark:bg-slate-900 rounded-t-[32px] p-6 pb-12 max-h-[80vh] overflow-y-auto">
              <h3 className="text-center font-black mb-6 uppercase text-sm tracking-widest text-slate-400">Ниша бизнеса</h3>
              <div className="space-y-2">
                {NICHES.map(n => (
                  <div key={n} className="flex gap-2">
                    <button
                      onClick={() => { 
                        if (n === 'Другое') {
                          setIsOtherSelected(true);
                          setData(prev => ({ ...prev, niche: '' }));
                        } else {
                          setIsOtherSelected(false);
                          handleInputChange('niche', n);
                        }
                        setShowNichePicker(false); 
                      }}
                      className={cn("flex-1 py-4 px-6 rounded-2xl text-left font-bold transition-all", (data.niche === n || (n === 'Другое' && isOtherSelected)) ? "bg-indigo-600 text-white" : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700")}
                    >
                      {n}
                    </button>
                    <button onClick={() => setInfoPopup(NICHE_DETAILS[n])} className="p-4 bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 rounded-2xl active:scale-95"><Info className="w-5 h-5" /></button>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}

        {showCurrencyPicker && (
          <div className="fixed inset-0 z-[90] flex items-end">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowCurrencyPicker(false)} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
            <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} className="relative w-full bg-white dark:bg-slate-900 rounded-t-[32px] p-6 pb-12">
              <h3 className="text-center font-black mb-6 uppercase text-sm tracking-widest text-slate-400">Валюта</h3>
              <div className="grid grid-cols-3 gap-3">
                {CURRENCIES.map(curr => (
                  <button
                    key={curr}
                    onClick={() => { setData(prev => ({ ...prev, currency: curr })); setShowCurrencyPicker(false); }}
                    className={cn("py-6 rounded-2xl font-black text-2xl", data.currency === curr ? "bg-indigo-600 text-white" : "bg-slate-50 dark:bg-slate-800 text-slate-400")}
                  >
                    {curr}
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile Header */}
      <header className="bg-white dark:bg-slate-900 px-6 py-5 sticky top-0 z-50 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-xl shadow-lg shadow-indigo-100 dark:shadow-none min-w-[36px] min-h-[36px] flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-black uppercase tracking-tight text-slate-900 dark:text-slate-100 leading-none mb-1">Разбор Прибыли</h1>
            <p className="text-[8px] font-bold text-indigo-500 uppercase tracking-widest">AI Mobile Analysis</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={toggleTheme}
            className="p-2 text-slate-400 dark:text-slate-500 hover:text-indigo-500 transition-colors"
          >
            {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
          </button>
          <button 
            onClick={() => {
              setData(INITIAL_DATA);
              setIsOtherSelected(false);
            }}
            className="p-2 text-slate-400 dark:text-slate-500 hover:text-rose-500 transition-colors"
          >
            <RefreshCcw className="w-4 h-4" />
          </button>
        </div>
      </header>

      <div className="px-6 py-6 flex-1 space-y-8">
        {/* Progress Dots */}
        <div className="flex justify-center gap-2 mb-2">
          {[0, 1, 2].map(step => (
            <div key={step} className={cn(
              "w-8 h-1 rounded-full transition-all duration-300",
              activeStep === step ? "bg-indigo-600 scale-x-110" : "bg-slate-200 dark:bg-slate-800"
            )} />
          ))}
        </div>

        <div className="space-y-6">
          {activeStep === 0 && (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex items-center gap-2 mb-6">
                  <Target className="w-4 h-4 text-emerald-500" />
                  <h3 className="text-sm font-bold uppercase tracking-tight">Шаг 1: О нише</h3>
                </div>
                <button
                  onClick={() => setShowNichePicker(true)}
                  className="w-full flex items-center justify-between p-5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-3xl text-sm font-bold text-slate-700 dark:text-slate-300"
                >
                  <div className="flex flex-col items-start gap-1">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Ниша</span>
                    <span className="text-lg">{isOtherSelected ? 'Другое' : (data.niche || 'Выберите...')}</span>
                  </div>
                  <ChevronDown className="w-5 h-5 opacity-30" />
                </button>
                {isOtherSelected && (
                  <input 
                    type="text"
                    placeholder="Какая именно?"
                    value={data.niche}
                    autoFocus
                    className="w-full mt-3 p-5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-3xl text-lg font-bold text-slate-800 dark:text-slate-100 outline-none focus:border-indigo-500"
                    onChange={(e) => handleInputChange('niche', e.target.value)}
                  />
                )}
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="w-4 h-4 text-indigo-500" />
                  <h3 className="text-sm font-bold uppercase tracking-tight">Шаг 2: Деньги</h3>
                </div>
                
                <button
                  onClick={() => setShowCurrencyPicker(true)}
                  className="w-full flex items-center justify-between p-5 bg-slate-100 dark:bg-slate-800 rounded-2xl text-lg font-black text-indigo-600"
                >
                  <span>Валюта расчета</span>
                  <span>{data.currency}</span>
                </button>

                <MobileInput label="Средний чек" value={data.averageCheck} unit={data.currency} onChange={(v) => handleInputChange('averageCheck', v)} />
                <MobileInput label="Клиентов" value={data.clientsCount} unit="чел" onChange={(v) => handleInputChange('clientsCount', v)} />
              </div>

              <button 
                onClick={() => setActiveStep(1)}
                disabled={!data.niche || data.averageCheck <= 0 || data.clientsCount <= 0}
                className="w-full py-5 bg-indigo-600 text-white rounded-[24px] font-black text-lg shadow-xl shadow-indigo-100 flex items-center justify-center gap-3 active:scale-95 transition-all disabled:opacity-50"
              >
                Далее: Расходы
                <ArrowRight className="w-5 h-5" />
              </button>
              
              <button 
                onClick={() => setData(SAMPLE_DATA)}
                className="w-full py-4 text-xs font-bold text-slate-400 dark:text-slate-500 flex items-center justify-center gap-2 active:opacity-60"
              >
                <Info className="w-4 h-4" />
                Заполнить пример данных
              </button>
            </motion.div>
          )}

          {activeStep === 1 && (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                <div className="flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-amber-500" />
                  <h3 className="text-sm font-bold uppercase tracking-tight text-slate-800 dark:text-slate-200">Шаг 3: Расходы</h3>
                </div>
                <MobileInput label="Реклама" value={data.expenses.marketing} unit={data.currency} onChange={(v) => handleInputChange('marketing', v, true)} />
                <MobileInput label="Аренда" value={data.expenses.rent} unit={data.currency} onChange={(v) => handleInputChange('rent', v, true)} />
                <MobileInput label="Зарплаты" value={data.expenses.salary} unit={data.currency} onChange={(v) => handleInputChange('salary', v, true)} />
                <MobileInput label="Прочее" value={data.expenses.other} unit={data.currency} onChange={(v) => handleInputChange('other', v, true)} />
              </div>

              {error && (
                <div className="p-4 bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 text-xs font-bold rounded-2xl flex items-center gap-2 border border-rose-100 dark:border-rose-900/30">
                  <AlertCircle className="w-4 h-4" />
                  {error}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={() => setActiveStep(0)}
                  className="py-5 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 rounded-[24px] font-black text-lg active:scale-95 transition-all"
                >
                  Назад
                </button>
                <button 
                  onClick={handleCalculate}
                  disabled={loading}
                  className="py-5 bg-indigo-600 text-white rounded-[24px] font-black text-lg shadow-xl shadow-indigo-100 flex items-center justify-center gap-2 active:scale-95 transition-all"
                >
                  {loading ? <RefreshCcw className="w-5 h-5 animate-spin" /> : 'Рассчитать'}
                </button>
              </div>
            </motion.div>
          )}

          {activeStep === 2 && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Выручка", value: results.revenue, curr: data.currency },
                  { label: "Расходы", value: results.totalExpenses, curr: data.currency },
                  { 
                    label: "Прибыль", 
                    value: results.netProfit, 
                    curr: data.currency, 
                    variant: (results.netProfit >= 0 ? 'success' : 'danger') as any, 
                    className: "col-span-2" 
                  }
                ].map((metric, idx) => (
                  <motion.div
                    key={metric.label}
                    initial={{ opacity: 0, scale: 0.9, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ delay: idx * 0.1, duration: 0.3 }}
                    className={metric.className}
                  >
                    <MiniCard 
                      label={metric.label} 
                      value={metric.value} 
                      curr={metric.curr} 
                      variant={metric.variant} 
                    />
                  </motion.div>
                ))}
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-indigo-100 dark:border-indigo-900/30 shadow-xl shadow-indigo-100/20 dark:shadow-none">
                <div className="flex items-center gap-3 mb-6">
                  <div className="bg-indigo-600 p-2 rounded-xl">
                    <Lightbulb className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="font-black text-slate-800 dark:text-slate-200 uppercase tracking-tight">AI Аудит: {data.niche}</h3>
                </div>
                
                <div className="prose prose-sm prose-indigo dark:prose-invert max-w-none prose-p:leading-relaxed prose-p:text-slate-600 dark:prose-p:text-slate-400 text-sm">
                  {analysis ? (
                    <ReactMarkdown>{analysis}</ReactMarkdown>
                  ) : (
                    <div className="py-10 text-center text-slate-400">Нет данных для анализа</div>
                  )}
                </div>
              </div>

              <button 
                onClick={() => setActiveStep(0)}
                className="w-full py-5 bg-slate-900 text-white rounded-[24px] font-black text-lg"
              >
                Новый расчет
              </button>
            </motion.div>
          )}
        </div>
      </div>

      <footer className="px-10 py-6 text-center">
        <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest leading-loose">
          Создаем умные стратегии для вашего бизнеса <br /> Разбор Прибыли AI
        </p>
      </footer>
    </div>
  );
}

function MobileInput({ label, value, unit, onChange }: { label: string; value: number; unit: string; onChange: (v: number) => void }) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center px-1">
        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</label>
        <span className="text-[8px] font-bold text-indigo-400 uppercase">{unit}</span>
      </div>
      <input 
        type="number"
        value={value || ''}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 focus:border-indigo-500 outline-none px-5 py-4 rounded-2xl text-xl font-black font-mono text-slate-800 dark:text-slate-100"
        placeholder="0"
      />
    </div>
  );
}

function MiniCard({ label, value, curr, variant = 'default', className }: { label: string; value: number; curr: string; variant?: 'default' | 'success' | 'danger'; className?: string }) {
  const styles = {
    default: "bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-800 dark:text-slate-200",
    success: "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-100 dark:border-emerald-900/30 text-emerald-600 dark:text-emerald-400",
    danger: "bg-rose-50 dark:bg-rose-900/20 border-rose-100 dark:border-rose-900/30 text-rose-600 dark:text-rose-400"
  };
  return (
    <div className={cn("p-4 rounded-2xl border shadow-sm", styles[variant], className)}>
      <p className="text-[8px] font-black uppercase tracking-widest text-slate-400 mb-1">{label}</p>
      <p className="text-lg font-black font-mono tracking-tighter truncate">
        {Math.abs(value).toLocaleString()} <span className="text-[10px]">{curr}</span>
      </p>
    </div>
  );
}
