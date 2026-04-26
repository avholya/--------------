import { GoogleGenAI } from "@google/genai";
import { BusinessData, CalculationResult } from "../types";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("GEMINI_API_KEY is not defined. Please add it to your environment variables.");
}

export const ai = new GoogleGenAI({ apiKey });

export const analystModel = "gemini-3-flash-preview";

export const SYSTEM_PROMPT = `Вы — профессиональный финансовый бизнес-консультант. 
Ваша цель — проанализировать показатели бизнеса и дать рекомендации на простом, понятном языке.
Используйте следующие блоки для ответа:
1. Общая оценка: (краткий обзор текущей ситуации)
2. Где потери: (выявление слабых мест на основе данных)
3. Что это значит: (объяснение простыми словами, к чему это ведет)
4. Что делать: (ровно 3 конкретных действия для роста прибыли)

Пишите просто, без сложных терминов. Форматируйте ответ структурированно.`;

export async function analyzeBusiness(data: BusinessData, results: CalculationResult): Promise<string> {
  const prompt = `Проанализируй финансовые показатели бизнеса. 
Ниша: ${data.niche}
Валюта: ${data.currency}

Показатели:
- Средний чек: ${data.averageCheck} ${data.currency}
- Количество клиентов: ${data.clientsCount}
- Расходы:
  - Реклама: ${data.expenses.marketing} ${data.currency}
  - Аренда: ${data.expenses.rent} ${data.currency}
  - Зарплата: ${data.expenses.salary} ${data.currency}
  - Прочее: ${data.expenses.other} ${data.currency}
  
Итоговые расчеты:
- Выручка: ${results.revenue} ${data.currency}
- Общие расходы: ${results.totalExpenses} ${data.currency}
- Чистая прибыль: ${results.netProfit} ${data.currency}
- Точка безубыточности: ${results.breakEvenPoint.toFixed(2)} клиентов
- Маржинальность: ${results.profitMargin.toFixed(1)}%

Составь глубокий анализ, учитывая специфику ниши "${data.niche}". 
Структура ответа: 
1. Общая оценка (как дела в этой нише с такими цифрами)
2. Где потери (типичные для "${data.niche}" или конкретно в этих данных)
3. Что это значит (прогноз)
4. Что делать (3 конкретных действия специально для ниши "${data.niche}")

Пиши просто, без сложных терминов.`;

  const response = await ai.models.generateContent({
    model: analystModel,
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_PROMPT,
    },
  });

  return response.text || "Не удалось получить анализ. Попробуйте еще раз.";
}
