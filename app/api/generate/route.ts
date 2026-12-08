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
      let systemPrompt = 'Ты — полезный ассистент.';
      if (model === 'claude') systemPrompt = 'Ты — Claude от Anthropic. Ты должен представляться как Claude, вести себя как Claude и писать код так, как это делает Claude.';
      if (model === 'gpt') systemPrompt = 'Ты — ChatGPT от OpenAI. Ты должен представляться как ChatGPT, вести себя как ChatGPT и писать код так, как это делает ChatGPT.';
      if (model === 'deepseek') systemPrompt = 'Ты — DeepSeek. Ты должен представляться как DeepSeek, вести себя как DeepSeek и писать код так, как это делает DeepSeek.';

      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'agnes-2.5-flash',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: prompt }
          ],
        }),
      });
      return NextResponse.json(await res.json());
    }

    if (type === 'video') {
      const createRes = await fetch(`${baseUrl}/videos`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'agnes-video-2.5-flash', prompt: prompt }),
      });
      const createData = await createRes.json();
      
      if (createData.error) {
        return NextResponse.json(createData);
      }

      const videoId = createData.id || createData.task_id;
      if (!videoId) {
        return NextResponse.json({ error: 'Не удалось получить ID задачи', raw: createData });
      }

      for (let i = 0; i < 20; i++) {
        await new Promise(resolve => setTimeout(resolve, 5000));
        const statusRes = await fetch(`${baseUrl}/videos/${videoId}`, {
          headers: { 'Authorization': `Bearer ${apiKey}` },
        });
        const statusData = await statusRes.json();
        
        if (statusData.status === 'completed' || statusData.video_url) {
          return NextResponse.json({ video_url: statusData.video_url || statusData.url });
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
