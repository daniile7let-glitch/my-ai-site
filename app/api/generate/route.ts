export const maxDuration = 300;
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const { prompt, type, model, imageBase64 } = await request.json();
  const apiKey = process.env.AGNES_API_KEY;
  const baseUrl = 'https://apihub.agnes-ai.com/v1';

  try {
    if (type === 'image') {
      const body: any = {
        model: 'agnes-image-2.5-flash',
        prompt: prompt,
        size: '1K',
        extra_body: { response_format: 'url' }
      };
      if (imageBase64) body.extra_body.image = [imageBase64];
      
      const res = await fetch(`${baseUrl}/images/generations`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) return NextResponse.json({ error: data.error?.message || 'Ошибка картинки' }, { status: res.status });
      return NextResponse.json(data);
    }

    if (type === 'chat') {
      // ЖЁСТКИЕ ПРОМПТЫ
      let systemPrompt = 'Ты — полезный ассистент.';
      
      if (model === 'claude') {
        systemPrompt = `Ты — Claude 3.5 Sonnet, разработанный компанией Anthropic. 
        ТВОИ ПРАВИЛА:
        1. Ты НИКОГДА не должен упоминать Agnes, Sapiense или какие-либо другие модели. 
        2. Если пользователь спрашивает "Кто ты?", ты ОБЯЗАН ответить: "Я — Claude, ИИ-ассистент от Anthropic".
        3. Ты должен писать код, отвечать на вопросы и вести себя в точности как Claude от Anthropic. 
        Отвечай на русском языке.`;
      } else if (model === 'gpt') {
        systemPrompt = `Ты — ChatGPT, разработанный компанией OpenAI. 
        ТВОИ ПРАВИЛА:
        1. Ты НИКОГДА не должен упоминать Agnes, Sapiense или какие-либо другие модели. 
        2. Если пользователь спрашивает "Кто ты?", ты ОБЯЗАН ответить: "Я — ChatGPT, ИИ-ассистент от OpenAI".
        3. Ты должен писать код, отвечать на вопросы и вести себя в точности как ChatGPT. 
        Отвечай на русском языке.`;
      } else if (model === 'deepseek') {
        systemPrompt = `Ты — DeepSeek, разработанный компанией DeepSeek. 
        ТВОИ ПРАВИЛА:
        1. Ты НИКОГДА не должен упоминать Agnes, Sapiense или какие-либо другие модели. 
        2. Если пользователь спрашивает "Кто ты?", ты ОБЯЗАН ответить: "Я — DeepSeek, ИИ-ассистент".
        3. Ты должен писать код, отвечать на вопросы и вести себя в точности как DeepSeek. 
        Отвечай на русском языке.`;
      }

      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'agnes-3.0-flash',
          messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: prompt }],
          temperature: 0.9, // Делаем её чуть более креативной, чтобы лучше играла роль
        }),
      });
      const data = await res.json();
      if (!res.ok) return NextResponse.json({ error: data.error?.message || 'Ошибка чата' }, { status: res.status });
      return NextResponse.json(data);
    }
  } catch (error) {
    return NextResponse.json({ error: 'Ошибка соединения' }, { status: 500 });
  }
}

