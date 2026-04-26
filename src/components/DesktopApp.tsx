import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { 
  PieChart as RechartsPieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip as RechartsTooltip,
} from 'recharts';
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
  Copy,
  Check,
  Sparkles,
  Store,
  Coins,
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
  niche: 'Кофейня',
  currency: '₽',
  expenses: {
    marketing: 45000,
    rent: 60000,
    salary: 150000,
    other: 15000,
  },
};

const EXPENSE_COLORS = ['#6366f1', '#a855f7', '#ec4899', '#f43f5e'];
const CURRENCIES = ['₽', '$', '€', '₸', 'Br'];

interface NicheInfo {
  name: string;
  description: string;
  typicalExpenses: string[];
}

const NICHE_DETAILS: Record<string, NicheInfo> = {
  'Кофейня': {
    name: 'Кофейня',
    description: 'Бизнес с высокой долей переменных расходов на зерно и молоко. Важна оборачиваемость и средний чек через допродажи десертов.',
    typicalExpenses: ['Аренда (высокая проходимость)', 'Закупка сырья (зерно, молоко)', 'Бариста', 'Маркетинг']
  },
  'Цветочный магазин': {
    name: 'Цветочный магазин',
    description: 'Высокие риски списания товара (до 20-30%). Сезонность играет ключевую роль. Маржа обычно высокая, но требует профессиональной флористики.',
    typicalExpenses: ['Списания (брак)', 'Холодильное оборудование', 'Флористы', 'Упаковка']
  },
  'IT-услуги': {
    name: 'IT-услуги',
    description: 'Низкие переменные расходы, но высокий ФОТ. Основная ценность — время специалистов. Важна стоимость привлечения клиента (LTV/CAC).',
    typicalExpenses: ['Зарплаты разработчиков', 'Софт и сервисы', 'Налоги', 'Реклама']
  },
  'Салон красоты': {
    name: 'Салон красоты',
    description: 'Зависимость от мастеров и их базы клиентов. Высокая доля расходных материалов. Важен коэффициент возвращаемости (Retention).',
    typicalExpenses: ['Расходные материалы', 'Процент мастерам', 'Аренда', 'СRM-система']
  },
  'СТО': {
    name: 'СТО',
    description: 'Высокий порог входа из-за оборудования. Важен средний чек на запчастях и квалификация механиков.',
    typicalExpenses: ['Аренда боксов', 'Оборудование', 'Запчасти', 'Спецодежда']
  },
  'Онлайн-школа': {
    name: 'Онлайн-школа',
    description: 'Масштабируемая модель. Основные затраты — маркетинг и платформа. Высокая маржинальность после окупаемости записи курса.',
    typicalExpenses: ['Трафик/Лидген', 'Платформы (GetCourse и др.)', 'Кураторы', 'Продакшн']
  },
  'Товарка': {
    name: 'Товарка',
    description: 'Работа с закупками и логистикой. Важна оборачиваемость склада и работа с маркетплейсами.',
    typicalExpenses: ['Закупка товара', 'Логистика/Склад', 'Хранение', 'Фотоконтент']
  },
  'Другое': {
    name: 'Свой вариант',
    description: 'Универсальная модель. AI проанализирует общие финансовые паттерны бизнеса.',
    typicalExpenses: ['Операционные расходы', 'Развитие', 'Команда', 'Маркетинг']
  }
};

const NICHES = Object.keys(NICHE_DETAILS);

export default function DesktopApp({ theme, toggleTheme }: { theme: 'light' | 'dark'; toggleTheme: () => void }) {
  const [data, setData] = useState<BusinessData>(INITIAL_DATA);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  
  const [showNicheDropdown, setShowNicheDropdown] = useState(false);
  const [showCurrencyDropdown, setShowCurrencyDropdown] = useState(false);
  const [infoPopup, setInfoPopup] = useState<NicheInfo | null>(null);
  const [isOtherSelected, setIsOtherSelected] = useState(false);

  const results = useMemo((): CalculationResult => {
    const revenue = data.averageCheck * data.clientsCount;
    const totalExpenses = 
      data.expenses.marketing + 
      data.expenses.rent + 
      data.expenses.salary + 
      data.expenses.other;
    const netProfit = revenue - totalExpenses;
    const breakEvenPoint = data.averageCheck > 0 ? totalExpenses / data.averageCheck : 0;
    const profitMargin = revenue > 0 ? (netProfit / revenue) * 100 : 0;

    return {
      revenue,
      totalExpenses,
      netProfit,
      breakEvenPoint,
      profitMargin
    };
  }, [data]);

  const expenseData = useMemo(() => [
    { name: 'Реклама', value: data.expenses.marketing },
    { name: 'Аренда', value: data.expenses.rent },
    { name: 'Зарплата', value: data.expenses.salary },
    { name: 'Прочее', value: data.expenses.other },
  ].filter(item => item.value > 0), [data.expenses]);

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
      setError("Укажите нишу, средний чек и количество клиентов");
      return;
    }
    
    setError(null);
    setLoading(true);
    try {
      const res = await analyzeBusiness(data, results);
      setAnalysis(res);
    } catch (err) {
      setError("AI-аналитик временно недоступен. Проверьте подключение.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFDFF] dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100 pb-20 selection:bg-indigo-100 selection:text-indigo-900 relative">
      {/* Niche Specific Background for Light Theme */}
      <AnimatePresence>
        {theme === 'light' && data.niche && (NICHE_BACKGROUNDS[data.niche] || isOtherSelected) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.12 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-0 pointer-events-none transition-all duration-1000 blur-[2px]"
            style={{
              backgroundImage: `url(${isOtherSelected ? NICHE_BACKGROUNDS['Другое'] : NICHE_BACKGROUNDS[data.niche]})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          />
        )}
      </AnimatePresence>
      {/* Niche Info Modal */}
      <AnimatePresence>
        {infoPopup && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 sm:p-0">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setInfoPopup(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-[40px] shadow-2xl overflow-hidden"
            >
              <div className="bg-indigo-600 p-8 text-white relative">
                <button 
                  onClick={() => setInfoPopup(null)}
                  className="absolute top-6 right-6 p-2 hover:bg-white/10 rounded-full transition-colors"
                >
                  <RefreshCcw className="w-5 h-5 rotate-45" />
                </button>
                <div className="flex items-center gap-3 mb-2">
                  <Store className="w-6 h-6" />
                  <span className="text-[10px] font-black uppercase tracking-widest opacity-70">Особенности ниши</span>
                </div>
                <h3 className="text-3xl font-black tracking-tight">{infoPopup.name}</h3>
              </div>
              <div className="p-8 space-y-6">
                <div className="space-y-2">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Описание</h4>
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed font-medium">{infoPopup.description}</p>
                </div>
                <div className="space-y-4">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Типичные расходы в этой нише</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {infoPopup.typicalExpenses.map((expense, idx) => (
                      <div key={idx} className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl">
                        <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{expense}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <button 
                  onClick={() => setInfoPopup(null)}
                  className="w-full py-4 bg-slate-900 dark:bg-indigo-600 text-white rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-indigo-600 transition-colors"
                >
                  Понятно
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <header className="bg-white/80 dark:bg-slate-900/80 border-b border-slate-100 dark:border-slate-800 px-6 py-5 sticky top-0 z-30 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="absolute inset-0 bg-indigo-500 blur-xl opacity-40 animate-pulse"></div>
              <div className="relative bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 p-2.5 rounded-2xl shadow-xl shadow-indigo-200">
                <Sparkles className="w-7 h-7 text-white" />
              </div>
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight text-slate-900 uppercase">Разбор Прибыли</h1>
              <p className="text-[10px] font-bold text-indigo-500 tracking-[0.2em] uppercase">AI Business Intelligence</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="relative">
              <button 
                onClick={() => setShowCurrencyDropdown(!showCurrencyDropdown)}
                className="flex items-center gap-2 bg-slate-50 border border-slate-100 px-4 py-2 rounded-xl text-xs font-black text-slate-600 hover:border-indigo-300 transition-all"
              >
                Валюта: <span className="text-indigo-600">{data.currency}</span>
                <ChevronDown className={cn("w-4 h-4 transition-transform", showCurrencyDropdown && "rotate-180")} />
              </button>
              <AnimatePresence>
                {showCurrencyDropdown && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setShowCurrencyDropdown(false)} />
                    <motion.div 
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute top-full right-0 mt-2 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-2xl z-50 p-2 min-w-[80px]"
                    >
                      {CURRENCIES.map(curr => (
                        <button
                          key={curr}
                          onClick={() => {
                            setData(prev => ({ ...prev, currency: curr }));
                            setShowCurrencyDropdown(false);
                          }}
                          className={cn(
                            "w-full px-4 py-2 rounded-xl text-xs font-bold text-center transition-all",
                            data.currency === curr ? "bg-indigo-600 text-white" : "text-slate-400 dark:text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-200"
                          )}
                        >
                          {curr}
                        </button>
                      ))}
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
            <div className="h-8 w-px bg-slate-200 dark:bg-slate-700 mx-2" />
            <button 
              onClick={toggleTheme}
              className="p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all flex items-center justify-center min-w-[42px] min-h-[42px]"
            >
              {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>
            <div className="h-8 w-px bg-slate-200 dark:bg-slate-700 mx-2" />
            <button 
              onClick={() => {
                setData(SAMPLE_DATA);
                setIsOtherSelected(false);
              }}
              className="px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-300 rounded-xl transition-all flex items-center gap-2"
            >
              <Info className="w-4 h-4 text-indigo-500" />
              Пример
            </button>
            <button 
              onClick={() => {
                setData(INITIAL_DATA);
                setAnalysis(null);
                setError(null);
              }}
              className="px-4 py-2 text-xs font-bold text-rose-500 bg-rose-50 dark:bg-rose-900/10 hover:bg-rose-100 dark:hover:bg-rose-900/20 rounded-xl transition-all flex items-center gap-2"
            >
              <RefreshCcw className="w-4 h-4" />
              Очистить
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 pt-12">
        {/* Intro Section */}
        <section className="mb-12 text-center max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-indigo-100">
              <Coins className="w-3 h-3" />
              Твой финансовый навигатор
            </div>
            <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">Преврати цифры в стратегию роста</h2>
            <p className="text-slate-500 leading-relaxed font-medium">
              Наш сервис анализирует ваши показатели не просто как калькулятор, а как опытный бизнес-консультант. 
              Мы учитываем специфику вашей ниши, находим скрытые потери и даем точные рекомендации, 
              которые помогут вам увеличить прибыль прямо сейчас.
            </p>
          </motion.div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <section className="lg:col-span-4 space-y-8">
            <div className="bg-white dark:bg-slate-900 rounded-[40px] p-8 border border-slate-200 dark:border-slate-800 shadow-sm shadow-slate-100/50 dark:shadow-none">
              <div className="flex items-center gap-3 mb-8">
                <div className="bg-emerald-50 dark:bg-emerald-900/30 p-2 rounded-xl">
                  <Target className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <h3 className="font-bold text-slate-800 dark:text-slate-200">Ввод данных</h3>
              </div>
              
              <div className="space-y-6">
                <div className="space-y-3 relative">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Ниша бизнеса</label>
                  <button 
                    onClick={() => setShowNicheDropdown(!showNicheDropdown)}
                    className="w-full flex items-center justify-between bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 px-5 py-4 rounded-2xl text-sm font-bold text-slate-700 dark:text-slate-300 hover:border-indigo-400 transition-all outline-none"
                  >
                    <span>{isOtherSelected ? 'Другое' : (data.niche || 'Выберите нишу...')}</span>
                    <ChevronDown className={cn("w-5 h-5 text-slate-400 transition-transform", showNicheDropdown && "rotate-180")} />
                  </button>

                  <AnimatePresence>
                    {showNicheDropdown && (
                      <>
                        <div className="fixed inset-0 z-40" onClick={() => setShowNicheDropdown(false)} />
                        <motion.div 
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 10, scale: 0.95 }}
                          className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[24px] shadow-2xl z-50 p-3 flex flex-col gap-1 max-h-[300px] overflow-y-auto"
                        >
                          {NICHES.map(n => (
                            <div key={n} className="flex gap-1 group">
                              <button
                                onClick={() => {
                                  if (n === 'Другое') {
                                    setIsOtherSelected(true);
                                    setData(prev => ({ ...prev, niche: '' }));
                                  } else {
                                    setIsOtherSelected(false);
                                    handleInputChange('niche', n);
                                  }
                                  setShowNicheDropdown(false);
                                }}
                                className={cn(
                                  "flex-1 px-4 py-3 text-xs font-bold rounded-xl transition-all text-left",
                                  (data.niche === n || (n === 'Другое' && isOtherSelected))
                                    ? "bg-indigo-600 text-white" 
                                    : "hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400"
                                )}
                              >
                                {n}
                              </button>
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setInfoPopup(NICHE_DETAILS[n]);
                                }}
                                className="p-3 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-xl transition-colors text-slate-300 hover:text-indigo-600"
                              >
                                <Info className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>

                  {isOtherSelected && (
                    <input 
                      type="text"
                      placeholder="Введите вашу нишу..."
                      value={data.niche}
                      autoFocus
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 px-5 py-4 rounded-2xl text-sm font-bold outline-none focus:border-indigo-500 mt-2 text-slate-700 dark:text-slate-200"
                      onChange={(e) => handleInputChange('niche', e.target.value)}
                    />
                  )}
                </div>

                <div className="grid grid-cols-1 gap-6">
                  <InputGroup 
                    label="Средний чек" 
                    unit={data.currency} 
                    value={data.averageCheck} 
                    onChange={(v) => handleInputChange('averageCheck', v)} 
                    placeholder="0"
                  />
                  <InputGroup 
                    label="Клиентов в месяц" 
                    unit="чел" 
                    value={data.clientsCount} 
                    onChange={(v) => handleInputChange('clientsCount', v)} 
                    placeholder="0"
                  />
                </div>

                <div className="pt-8 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2 mb-6">
                    <Store className="w-4 h-4 text-slate-400" />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Ежемесячные расходы</span>
                  </div>
                  
                  <div className="space-y-4">
                    <SmallInput label="Реклама" value={data.expenses.marketing} unit={data.currency} onChange={(v) => handleInputChange('marketing', v, true)} />
                    <SmallInput label="Аренда" value={data.expenses.rent} unit={data.currency} onChange={(v) => handleInputChange('rent', v, true)} />
                    <SmallInput label="Зарплаты" value={data.expenses.salary} unit={data.currency} onChange={(v) => handleInputChange('salary', v, true)} />
                    <SmallInput label="Прочее" value={data.expenses.other} unit={data.currency} onChange={(v) => handleInputChange('other', v, true)} />
                  </div>
                </div>

                {error && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-4 bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-900/30 rounded-2xl flex items-center gap-3"
                  >
                    <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />
                    <p className="text-xs text-rose-700 dark:text-rose-400 font-bold">{error}</p>
                  </motion.div>
                )}

                <button 
                  onClick={handleCalculate}
                  disabled={loading}
                  className="group relative w-full py-5 bg-slate-900 hover:bg-indigo-600 disabled:opacity-50 text-white rounded-[24px] font-black text-lg transition-all active:scale-[0.98] flex items-center justify-center gap-3 overflow-hidden shadow-2xl shadow-indigo-100"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-violet-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  {loading ? (
                    <RefreshCcw className="w-6 h-6 animate-spin relative z-10" />
                  ) : (
                    <span className="relative z-10 flex items-center gap-3">
                      Анализировать бизнес
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </span>
                  )}
                </button>
              </div>
            </div>
          </section>

          <section className="lg:col-span-8 space-y-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                { label: "Выручка", value: results.revenue, icon: <TrendingUp className="w-5 h-5" />, color: "indigo" as 'indigo', currency: data.currency },
                { label: "Общие расходы", value: results.totalExpenses, icon: <TrendingDown className="w-5 h-5" />, color: "slate" as 'slate', currency: data.currency },
                { label: "Чистая прибыль", value: results.netProfit, icon: <DollarSign className="w-5 h-5" />, color: (results.netProfit >= 0 ? "emerald" : "rose") as 'emerald' | 'rose', currency: data.currency, isLarge: true },
                { label: "Точка окупаемости", value: Math.ceil(results.breakEvenPoint), unit: "чел.", icon: <Users className="w-5 h-5" />, color: "violet" as 'violet', subtitle: "Минимум клиентов для ноля" }
              ].map((metric, idx) => (
                <motion.div
                  key={metric.label}
                  initial={{ opacity: 0, scale: 0.95, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ delay: idx * 0.1, duration: 0.4, ease: "easeOut" }}
                >
                  <MetricCard {...metric} />
                </motion.div>
              ))}
            </div>

            <div className="relative">
              <AnimatePresence mode="wait">
                {analysis && !loading ? (
                  <motion.div 
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white dark:bg-slate-900 rounded-[40px] border border-indigo-100 dark:border-indigo-900/30 shadow-2xl shadow-indigo-100/20 dark:shadow-none overflow-hidden"
                  >
                    <div className="px-10 py-8 border-b border-indigo-50 dark:border-indigo-900/30 flex items-center justify-between bg-indigo-50/30 dark:bg-indigo-900/10">
                      <div className="flex items-center gap-4">
                        <div className="bg-indigo-600 p-2.5 rounded-2xl shadow-lg shadow-indigo-200 dark:shadow-none">
                          <Lightbulb className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className="font-black text-slate-800 dark:text-slate-200 text-lg uppercase tracking-tight">AI Аудит: {data.niche}</h3>
                          <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest">Персональные рекомендации</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => {
                          navigator.clipboard.writeText(analysis);
                          setCopied(true);
                          setTimeout(() => setCopied(false), 2000);
                        }}
                        className="p-3 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 hover:border-indigo-300 rounded-2xl transition-all text-slate-400 hover:text-indigo-600 shadow-sm"
                      >
                        {copied ? <Check className="w-5 h-5 text-emerald-500" /> : <Copy className="w-5 h-5" />}
                      </button>
                    </div>

                    <div className="p-10">
                      <div className="prose prose-indigo dark:prose-invert max-w-none prose-p:leading-relaxed prose-headings:text-slate-900 dark:prose-headings:text-white prose-headings:font-black prose-headings:uppercase prose-headings:tracking-tighter prose-strong:text-indigo-600 prose-li:marker:text-indigo-500">
                        <ReactMarkdown>
                          {analysis}
                        </ReactMarkdown>
                      </div>
                    </div>
                  </motion.div>
                ) : loading ? (
                  <div className="bg-white dark:bg-slate-900 rounded-[40px] border border-slate-100 dark:border-slate-800 p-24 flex flex-col items-center justify-center space-y-8">
                    <div className="relative">
                      <div className="absolute inset-0 bg-indigo-500 rounded-full blur-3xl opacity-20 animate-pulse"></div>
                      <div className="w-20 h-20 border-4 border-indigo-50 dark:border-indigo-900 border-t-indigo-600 rounded-full animate-spin relative z-10"></div>
                    </div>
                    <div className="text-center">
                      <h4 className="font-black text-2xl text-slate-800 dark:text-white tracking-tight">AI изучает нишу {data.niche}...</h4>
                      <p className="text-slate-400 font-medium mt-2">Формируем персональный план роста прибыли</p>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white dark:bg-slate-900 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[40px] py-32 flex flex-col items-center justify-center text-center px-10">
                    <div className="bg-slate-50 dark:bg-slate-800 p-8 rounded-full mb-6">
                      <PieChart className="w-16 h-16 text-slate-200 dark:text-slate-700" />
                    </div>
                    <h4 className="font-black text-xl text-slate-400 dark:text-slate-500 uppercase tracking-tighter">Готов к разбору</h4>
                    <p className="text-slate-400 dark:text-slate-500 text-sm mt-2 max-w-sm mx-auto font-medium">
                      Заполни данные о своем бизнесе, чтобы AI-аналитик подготовил для тебя детальный отчет и точки роста
                    </p>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

function InputGroup({ label, unit, value, onChange, placeholder }: { 
  label: string; 
  unit: string; 
  value: number; 
  onChange: (v: number) => void;
  placeholder?: string;
}) {
  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center px-1">
        <label className="text-xs font-black text-slate-400 uppercase tracking-widest">{label}</label>
        <span className="text-[10px] font-black text-indigo-400 dark:text-indigo-500 uppercase tracking-widest bg-indigo-50 dark:bg-indigo-900/30 px-2 py-0.5 rounded-full">{unit}</span>
      </div>
      <input 
        type="number"
        value={value || ''}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        placeholder={placeholder}
        className="w-full bg-slate-50/50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 focus:bg-white dark:focus:bg-slate-800 focus:border-indigo-400 focus:ring-8 focus:ring-indigo-500/5 outline-none px-6 py-4 rounded-[20px] transition-all text-2xl font-black font-mono text-slate-800 dark:text-slate-100 placeholder:text-slate-200 dark:placeholder:text-slate-700"
      />
    </div>
  );
}

function SmallInput({ label, value, unit, onChange }: { 
  label: string; 
  value: number; 
  unit: string;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex items-center gap-4 group">
      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest w-24">{label}</span>
      <div className="relative flex-1">
        <input 
          type="number" 
          value={value || ''}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="w-full bg-slate-50/50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 px-5 py-3 text-sm font-black font-mono rounded-2xl group-hover:border-slate-200 dark:group-hover:border-slate-700 focus:bg-white dark:focus:bg-slate-800 focus:border-indigo-400 outline-none transition-all text-slate-800 dark:text-slate-200"
          placeholder="0"
        />
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-300">{unit}</span>
      </div>
    </div>
  );
}

function MetricCard({ label, value, icon, color, currency = "₽", unit, subtitle, isLarge, className }: {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: 'indigo' | 'slate' | 'emerald' | 'rose' | 'violet';
  currency?: string;
  unit?: string;
  subtitle?: string;
  isLarge?: boolean;
  className?: string;
}) {
  const colors = {
    indigo: "bg-indigo-600/5 text-indigo-600 border-indigo-100/50",
    slate: "bg-slate-600/5 text-slate-600 border-slate-100/50",
    emerald: "bg-emerald-600/5 text-emerald-600 border-emerald-100/50",
    rose: "bg-rose-600/5 text-rose-600 border-rose-100/50",
    violet: "bg-violet-600/5 text-violet-600 border-violet-100/50",
  };

  const textColors = {
    indigo: "text-indigo-600",
    slate: "text-slate-600",
    emerald: "text-emerald-500",
    rose: "text-rose-500",
    violet: "text-violet-600",
  };

  const iconBg = {
    indigo: "bg-indigo-600 text-white",
    slate: "bg-slate-600 text-white",
    emerald: "bg-emerald-500 text-white",
    rose: "bg-rose-500 text-white",
    violet: "bg-violet-600 text-white",
  };

  return (
    <div className={cn(
      "p-8 rounded-[40px] border shadow-sm hover:shadow-xl hover:translate-y-[-4px] transition-all duration-300",
      isLarge ? "bg-slate-900 border-slate-800" : "bg-white dark:bg-slate-900 dark:border-slate-800",
      colors[color],
      className
    )}>
      <div className="flex items-start justify-between mb-6">
        <div className={cn("p-3 rounded-2xl shadow-lg", iconBg[color])}>
          {icon}
        </div>
        {isLarge && (
          <div className="bg-indigo-500/10 text-indigo-400 px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border border-indigo-500/20">
            Итоговая чистая
          </div>
        )}
      </div>
      <div className="space-y-1">
        <p className={cn("text-[10px] font-black uppercase tracking-widest", isLarge ? "text-slate-400" : "text-slate-400")}>{label}</p>
        <div className="flex items-baseline gap-2">
          <h4 className={cn(
            "text-3xl font-black font-mono tracking-tighter", 
            isLarge ? "text-white" : textColors[color]
          )}>
            {Math.abs(value).toLocaleString()}
          </h4>
          <span className={cn("text-sm font-bold", isLarge ? "text-slate-500" : "text-slate-300")}>{unit || currency}</span>
          {value < 0 && <span className="text-[10px] font-black text-rose-500 bg-rose-500/10 px-2 py-0.5 rounded-full ml-2">УБЫТОК</span>}
        </div>
        {subtitle && <p className="text-[10px] font-bold text-slate-400/60 mt-2">{subtitle}</p>}
      </div>
    </div>
  );
}
