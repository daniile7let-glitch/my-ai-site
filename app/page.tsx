'use client';
import { useState } from 'react';

export default function Home() {
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const generate = async (type: 'image' | 'video') => {
    setLoading(true);
    setResult('');
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, type }),
      });
      const data = await res.json();
      if (type === 'image') {
        setResult(data.data?.[0]?.url || 'Ошибка или подожди, видео делается долго');
      } else {
        setResult(JSON.stringify(data, null, 2));
      }
    } catch (e) {
      setResult('Ошибка запроса');
    }
    setLoading(false);
  };

  return (
    <main style={{ padding: 20, maxWidth: 600, margin: '0 auto', fontFamily: 'sans-serif' }}>
      <h1>Мой ИИ Сайт</h1>
      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="Опиши картинку..."
        style={{ width: '100%', height: 100, marginBottom: 10, padding: 10, fontSize: 16 }}
      />
      <div style={{ display: 'flex', gap: 10 }}>
        <button onClick={() => generate('image')} disabled={loading || !prompt} style={{ padding: 15, fontSize: 18 }}>
          {loading ? '...' : 'Сделать Картинку'}
        </button>
      </div>
      {result && (
        <div style={{ marginTop: 20 }}>
          {result.startsWith('http') ? (
            <img src={result} alt="result" style={{ maxWidth: '100%', borderRadius: 8 }} />
          ) : (
            <pre style={{ whiteSpace: 'pre-wrap', background: '#f0f0f0', padding: 10 }}>{result}</pre>
          )}
        </div>
      )}
    </main>
  );
}
