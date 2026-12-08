'use client';
import { useState } from 'react';

export default function Home() {
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'chat' | 'image' | 'video'>('chat');

  const generate = async () => {
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, type: mode }),
      });
      const data = await res.json();
      setResult(data);
    } catch (e) {
      setResult({ error: 'Ошибка запроса' });
    }
    setLoading(false);
  };

  return (
    <main style={{ padding: 20, maxWidth: 800, margin: '0 auto', fontFamily: 'sans-serif' }}>
      <h1>Мой ИИ Сайт</h1>
      
      <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
        <button onClick={() => setMode('chat')} style={{ padding: 10, background: mode === 'chat' ? '#ddd' : '#fff', border: '1px solid #ccc', borderRadius: 5 }}>💬 Чат (LLM)</button>
        <button onClick={() => setMode('image')} style={{ padding: 10, background: mode === 'image' ? '#ddd' : '#fff', border: '1px solid #ccc', borderRadius: 5 }}>🎨 Картинка</button>
        <button onClick={() => setMode('video')} style={{ padding: 10, background: mode === 'video' ? '#ddd' : '#fff', border: '1px solid #ccc', borderRadius: 5 }}>🎬 Видео</button>
      </div>

      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder={mode === 'chat' ? 'Задай вопрос...' : mode === 'image' ? 'Опиши картинку...' : 'Опиши видео...'}
        style={{ width: '100%', height: 100, marginBottom: 10, padding: 10, fontSize: 16, borderRadius: 5, border: '1px solid #ccc' }}
      />
      
      <button onClick={generate} disabled={loading || !prompt} style={{ padding: 15, fontSize: 18, background: '#000', color: '#fff', border: 'none', borderRadius: 5, cursor: 'pointer' }}>
        {loading ? 'Генерация...' : 'Сгенерировать'}
      </button>

      <div style={{ marginTop: 20 }}>
        {result && mode === 'image' && result.data?.[0]?.url && (
          <img src={result.data[0].url} alt="result" style={{ maxWidth: '100%', borderRadius: 8 }} />
        )}
        {result && mode === 'chat' && result.choices?.[0]?.message?.content && (
          <p style={{ whiteSpace: 'pre-wrap', background: '#f4f4f4', padding: 15, borderRadius: 8 }}>{result.choices[0].message.content}</p>
        )}
        {result && mode === 'video' && (
          <div>
            <p style={{ fontWeight: 'bold' }}>Ответ от Agnes (задача создана):</p>
            <pre style={{ whiteSpace: 'pre-wrap', background: '#f4f4f4', padding: 15, borderRadius: 8, fontSize: 12 }}>{JSON.stringify(result, null, 2)}</pre>
          </div>
        )}
        {result && result.error && (
          <p style={{ color: 'red' }}>Ошибка: {result.error}</p>
        )}
      </div>
    </main>
  );
}
