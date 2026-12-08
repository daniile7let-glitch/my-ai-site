export const maxDuration = 300;
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const { prompt, type, model, imageBase64 } = await request.json();
  const apiKey = process.env.AGNES_API_KEY;
  const baseUrl = 'https://apihub.agnes-ai.com/v1';

  try {
    // ... (код для image и chat остаётся прежним, его не трогаем)
    if (type === 'chat') {
        // ... (код чата остаётся прежним)
    }

    if (type === 'video') {
      // 1. Создаём задачу
      const createRes = await fetch(`${baseUrl}/videos`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
            model: 'agnes-video-2.5-flash', 
            prompt: prompt,
            size: '720P' // Flash-модель требует 720P
        }), 
      });
      const createData = await createRes.json();
      
      // Проверяем, что пришло в ответе
      console.log('Agnes create response:', createData);

      if (createData.error) {
        return NextResponse.json({ error: createData.error.message || 'Ошибка создания видео' });
      }

      // Agnes может вернуть video_id, id или task_id
      const videoId = createData.video_id || createData.id || createData.task_id;
      
      if (!videoId) {
        return NextResponse.json({ error: 'Не удалось получить ID видео', raw: createData });
      }

      // 2. Ждём результат, используя правильный эндпоинт и model_name
      for (let i = 0; i < 30; i++) {
        await new Promise(resolve => setTimeout(resolve, 2000)); 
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
      }
      
      return NextResponse.json({ error: 'Видео всё ещё генерируется. Попробуйте позже.' });
    }
  } catch (error) {
    return NextResponse.json({ error: 'Ошибка соединения' }, { status: 500 });
  }
} 
