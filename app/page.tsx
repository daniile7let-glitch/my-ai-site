'use client';
import { useState } from 'react';

export default function Home() {
  const [prompt, setPrompt] = useState('');
  const [imageBase64, setImageBase64] = useState('');
  const [model, setModel] = useState('agnes');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'chat' | 'image' | 'video'>('chat');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setImageBase64(reader.result as string);
    reader.readAsDataURL(file);
  };

  const generate = async () => {
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, type: mode, model, imageBase64 }),
      });
      const data = await res.json();
      setResult(data);
    } catch (e) {
      setResult({ error: 'Ошибка запроса' });
    }
    setLoading(false);
  };

  return (
    <main style={{ padding: 20, maxWidth: 700, margin: '0 auto', fontFamily: 'sans-serif', background: '#121212', minHeight: '100vh', color: '#eee' }}>
      <h1 style={{ textAlign: 'center', marginBottom: 30 }}>ИИ Студия 4.0</h1>

      <div style={{ display: 'flex', gap: 8, marginBottom: 20, justifyContent: 'center' }}>
        <button onClick={() => setMode('chat')} style={{ padding: '10px 20px', background: mode === 'chat' ? '#333' : '#222', color: '#fff', border: '1px solid #444', borderRadius: 8, cursor: 'pointer' }}>Чат</button>
        <button onClick={() => setMode('image')} style={{ padding: '10px 20px', background: mode === 'image' ? '#333' : '#222', color: '#fff', border: '1px solid #444', borderRadius: 8, cursor: 'pointer' }}>Картинки</button>
        <button onClick={() => setMode('video')} style={{ padding: '10px 20px', background: mode === 'video' ? '#333' : '#222', color: '#fff', border: '1px solid #444', borderRadius: 8, cursor: 'pointer' }}>Видео</button>
      </div>

      {mode === 'chat' && (
        <div style={{ marginBottom: 15, textAlign: 'center' }}>
          <select value={model} onChange={(e) => setModel(e.target.value)} style={{ padding: 10, borderRadius: 8, background: '#222', color: '#fff', border: '1px solid #444' }}>
            <option value="agnes">Agnes (по умолчанию)</option>
            <option value="claude">Claude</option>
            <option value="gpt">ChatGPT</option>
            <option value="deepseek">DeepSeek</option>
          </select>
        </div>
      )}

      {mode === 'image' && (
        <div style={{ marginBottom: 15, textAlign: 'center' }}>
          <input type="file" accept="image/*" onChange={handleFileChange} style={{ color: '#ccc' }} />
          {imageBase64 && <p style={{ fontSize: 12, color: '#4caf50' }}>Картинка загружена</p>}
        </div>
      )}

      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder={mode === 'chat' ? 'Задай вопрос...' : mode === 'image' ? 'Опиши картинку...' : 'Опиши видео (4-12 секунд)...'}
        style={{ width: '100%', height: 120, marginBottom: 15, padding: 15, fontSize: 16, borderRadius: 8, background: '#1e1e1e', color: '#fff', border: '1px solid #444', resize: 'vertical' }}
      />

      <button
        onClick={generate}
        disabled={loading || !prompt}
        style={{ width: '100%', padding: 15, fontSize: 18, background: '#6200ee', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', opacity: loading ? 0.7 : 1 }}
      >
        {loading ? 'Генерация... (видео может занять до 2 минут)' : 'Сгенерировать'}
      </button>

      <div style={{ marginTop: 25, padding: 15, background: '#1e1e1e', borderRadius: 8, minHeight: 100 }}>
        {result && mode === 'image' && result.data?.[0]?.url && (
          <img src={result.data[0].url} alt="result" style={{ maxWidth: '100%', borderRadius: 8 }} />
        )}
        {result && mode === 'chat' && result.choices?.[0]?.message?.content && (
          <p style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>{result.choices[0].message.content}</p>
        )}
        {result && mode === 'video' && result.video_url && (
          <video controls style={{ width: '100%', borderRadius: 8 }}>
            <source src={result.video_url} type="video/mp4" />
          </video>
        )}
        {result && result.error && (
          <p style={{ color: '#ff5252' }}>{result.error}</p>
        )}
      </div>
    </main>
  );
}
