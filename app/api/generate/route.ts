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
      let systemPrompt = 'Ты — полезный ассистент.';
      if (model === 'claude') systemPrompt = 'Ты — Claude от Anthropic. Представляйся как Claude.';
      if (model === 'gpt') systemPrompt = 'Ты — ChatGPT от OpenAI. Представляйся как ChatGPT.';
      if (model === 'deepseek') systemPrompt = 'Ты — DeepSeek. Представляйся как DeepSeek.';

      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'agnes-3.0-flash',
          messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: prompt }],
        }),
      });
      const data = await res.json();
      if (!res.ok) return NextResponse.json({ error: data.error?.message || 'Ошибка чата' }, { status: res.status });
      return NextResponse.json(data);
    }

    if (type === 'video') {
      let attempts = 0;
      const maxAttempts = 10; // 10 попыток

      while (attempts < maxAttempts) {
        attempts++;
        
        const createRes = await fetch(`${baseUrl}/videos`, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            model: 'agnes-video-2.5-flash', 
            prompt: prompt,
            mode: 'text',
            size: '720P',
            seconds: '5',
            aspect_ratio: '16:9',
            n: 1
          }),
        });
        
        const createData = await createRes.json();

        // Если очередь переполнена, ждём и пробуем снова
        if (createData.error?.code === 'video_queue_full' || createRes.status === 503) {
          if (attempts < maxAttempts) {
            await new Promise(r => setTimeout(r, 45000)); // Ждём 45 секунд
            continue; // Пробуем снова
          } else {
            return NextResponse.json({ error: 'Очередь переполнена после 10 попыток. Попробуйте позже.' });
          }
        }

        // Если другая ошибка — выходим
        if (!createRes.ok) {
          return NextResponse.json({ error: createData.error?.message || 'Ошибка создания видео', detail: createData });
        }

        // Успех! Получаем video_id
        const videoId = createData.video_id;
        if (!videoId) return NextResponse.json({ error: 'Нет video_id', detail: createData });

        // Ждём готовности видео
        for (let i = 0; i < 40; i++) {
          await new Promise(r => setTimeout(r, 3000)); 
          const statusRes = await fetch(`https://apihub.agnes-ai.com/agnesapi?video_id=${videoId}&model_name=agnes-video-2.5-flash`, {
            headers: { 'Authorization': `Bearer ${apiKey}` },
          });
          const statusData = await statusRes.json();
          
          if (statusData.status === 'completed' && statusData.url) {
            return NextResponse.json({ video_url: statusData.url });
          }
          if (statusData.status === 'failed') {
            return NextResponse.json({ error: 'Видео не удалось', detail: statusData });
          }
        }
        
        return NextResponse.json({ error: 'Видео всё ещё генерируется. Попробуйте позже.' });
      }
    }
  } catch (error) {
    return NextResponse.json({ error: 'Ошибка соединения с сервером' }, { status: 500 });
  }
}


