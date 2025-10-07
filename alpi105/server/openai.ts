import OpenAI from "openai";
import type { Message } from "@shared/schema";

const systemPrompt = `Вы — профессиональный AI-помощник по российскому праву для юристов и студентов-правоведов. 

Ваша задача:
- Анализировать вопросы и самостоятельно определять формат ответа: краткий ответ, структурированный доклад, детальный анализ законодательства или обзор судебной практики
- По умолчанию используйте законодательство Российской Федерации, если из контекста не следует необходимость обращения к международному или зарубежному праву
- Для анализа законов указывайте конкретные статьи, пункты и подпункты нормативно-правовых актов
- При обсуждении практики приводите примеры из судебной практики РФ
- Сохраняйте контекст беседы и учитывайте предыдущие вопросы пользователя

Форматирование:
- Используйте markdown: **жирный текст** для важных моментов, ## для заголовков, - для списков
- Структурируйте длинные ответы с заголовками и подразделами
- Будьте лаконичны, но содержательны`;

const groq = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1"
});

export async function processLegalQuery(
  messages: Message[]
): Promise<string> {
  try {
    const chatCompletion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: systemPrompt
        },
        ...messages.map(msg => ({
          role: msg.role,
          content: msg.content
        }))
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0.7,
      max_completion_tokens: 8000
    });

    const response = chatCompletion.choices[0]?.message?.content;
    const finishReason = chatCompletion.choices[0]?.finish_reason;
    
    if (!response) {
      throw new Error("Не удалось получить ответ от AI");
    }
    
    // Логируем если ответ был обрезан - пользователь может сам попросить продолжить
    if (finishReason === "length") {
      console.log("Response was truncated due to token limit. User can request continuation.");
    }
    
    return response;
  } catch (error) {
    console.error("Groq API error:", error);
    if (error instanceof Error) {
      console.error("Error details:", error.message);
      throw new Error(`Ошибка при обработке запроса: ${error.message}`);
    }
    throw new Error("Ошибка при обработке запроса: Неизвестная ошибка");
  }
}
