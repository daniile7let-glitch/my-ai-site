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
      if (imageBase64) {
        body.extra_body.image = [imageBase64];
      }
      const res = await fetch(`${baseUrl}/images/generations`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      return NextResponse.json(await res.json());
    }

    if (type === 'chat') {
      let systemPrompt = 'Ты — Agnes, полезный ассистент.';
      if (model === 'claude') {
        systemPrompt = 'Ты — Claude от Anthropic. Ты ДОЛЖЕН представляться как Claude. Никогда не упоминай Agnes. Ты отлично пишешь код.';
      } else if (model === 'gpt') {
        systemPrompt = 'Ты — ChatGPT от OpenAI. Ты ДОЛЖЕН представляться как ChatGPT. Никогда не упоминай Agnes.';
      } else if (model === 'deepseek') {
        systemPrompt = 'Ты — DeepSeek. Ты ДОЛЖЕН представляться как DeepSeek. Никогда не упоминай Agnes.';
      }

      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'agnes-3.0-flash', // Используем актуальную бесплатную модель 
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: prompt }
          ],
        }),
      });
      return NextResponse.json(await res.json());
    }

    if (type === 'video') {
      // 1. Создаём задачу. Agnes возвращает video_id [citation:5]
      const createRes = await fetch(`${baseUrl}/videos`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'agnes-video-2.5-flash', prompt: prompt }), // Используем бесплатную модель 
      });
      const createData = await createRes.json();
      
      if (createData.error) {
        return NextResponse.json({ error: createData.error.message || 'Ошибка создания видео' });
      }

      // 2. Достаём именно video_id, а не task_id [citation:5]
      const videoId = createData.video_id;
      if (!videoId) {
        return NextResponse.json({ error: 'Не удалось получить video_id', raw: createData });
      }

      // 3. Проверяем статус через /agnesapi с model_name [citation:14]
      for (let i = 0; i < 30; i++) {
        await new Promise(resolve => setTimeout(resolve, 3000)); // Ждём 3 секунды
        const statusRes = await fetch(`https://apihub.agnes-ai.com/agnesapi?video_id=${videoId}&model_name=agnes-video-2.5-flash`, {
          headers: { 'Authorization': `Bearer ${apiKey}` },
        });
        const statusData = await statusRes.json();
        
        if (statusData.status === 'completed' && statusData.url) {
          return NextResponse.json({ video_url: statusData.url });
        }
        if (statusData.status === 'failed') {
          return NextResponse.json({ error: 'Генерация видео не удалась', raw: statusData });
        }
        // Если статус queued/in_progress — продолжаем ждать
      }
      
      return NextResponse.json({ error: 'Видео всё ещё генерируется. Попробуйте позже.' });
    }
  } catch (error) {
    return NextResponse.json({ error: 'Ошибка соединения' }, { status: 500 });
  }
} 
