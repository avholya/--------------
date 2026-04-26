import express, { Request, Response } from 'express';
import cors from 'cors';
import { GoogleGenAI } from '@google/genai';
import { BusinessData, CalculationResult } from './src/types';

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
}));
app.use(express.json());

// Initialize Gemini API
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error('ERROR: GEMINI_API_KEY is not defined in environment variables');
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey });
const analystModel = 'gemini-3-flash-preview';

const SYSTEM_PROMPT = `Вы — профессиональный финансовый бизнес-консультант. 
Ваша цель — проанализировать показатели бизнеса и дать рекомендации на простом, понятном языке.
Используйте следующие блоки для ответа:
1. Общая оценка: (краткий обзор текущей ситуации)
2. Где потери: (выявление слабых мест на основе данных)
3. Что это значит: (объяснение простыми словами, к чему это ведет)
4. Что делать: (ровно 3 конкретных действия для роста прибыли)

Пишите просто, без сложных терминов. Форматируйте ответ структурированно.`;

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Analysis endpoint
app.post('/api/analyze', async (req: Request, res: Response) => {
  try {
    const { data, results } = req.body as {
      data: BusinessData;
      results: CalculationResult;
    };

    // Validate input
    if (!data || !results) {
      res.status(400).json({ error: 'Missing required fields: data and results' });
      return;
    }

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
4. Что делать (3 конкретных действия специально для ниши "${data.niche}")`;

    const response = await ai.generateContent({
      model: analystModel,
      contents: [{ parts: [{ text: prompt }] }],
      systemInstruction: SYSTEM_PROMPT,
    });

    const analysis = response.candidates?.[0]?.content?.parts?.[0]?.text || '';

    if (!analysis) {
      res.status(500).json({ error: 'Failed to generate analysis' });
      return;
    }

    res.json({ analysis });
  } catch (error) {
    console.error('Error during analysis:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// Serve static files from dist folder (for production)
app.use(express.static('dist'));

// Fallback to index.html for SPA routing
app.get('*', (req: Request, res: Response) => {
  res.sendFile(process.cwd() + '/dist/index.html');
});

// Start server
app.listen(port, () => {
  console.log(`✅ Server is running on port ${port}`);
  console.log(`📍 Visit http://localhost:${port}`);
});
