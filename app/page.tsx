'use client';
import { useState } from 'react';

export default function Home() {
  const [prompt, setPrompt] = useState('');
  const [imageBase64, setImageBase64] = useState('');
  const [model, setModel] = useState('claude');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'chat' | 'image'>('chat');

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

  // Встроенные стили для имитации тёмной темы
  const styles = {
    container: { display: 'flex', height: '100vh', backgroundColor: '#0d0d0d', color: '#e0e0e0', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', overflow: 'hidden' },
    sidebar: { width: '260px', borderRight: '1px solid #1f1f1f', display: 'flex', flexDirection: 'column' as const, backgroundColor: '#0d0d0d' },
    logoArea: { padding: '20px', borderBottom: '1px solid #1f1f1f', display: 'flex', alignItems: 'center', gap: '10px' },
    logoIcon: { width: '32px', height: '32px', background: 'linear-gradient(135deg, #8b5cf6, #3b82f6)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold' },
    logoText: { color: 'white', fontWeight: 600, letterSpacing: '0.5px' },
    newChatBtn: { margin: '20px', padding: '12px', backgroundColor: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: '8px', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' },
    historyArea: { flex: 1, padding: '0 20px', fontSize: '12px', color: '#555' },
    mainArea: { flex: 1, display: 'flex', flexDirection: 'column' as const, position: 'relative' as const },
    header: { height: '60px', borderBottom: '1px solid #1f1f1f', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px' },
    tabs: { display: 'flex', gap: '20px' },
    tab: (isActive: boolean) => ({ fontSize: '14px', fontWeight: 500, paddingBottom: '4px', cursor: 'pointer', color: isActive ? 'white' : '#666', borderBottom: isActive ? '2px solid #8b5cf6' : '2px solid transparent', background: 'none', border: 'none', borderBottomWidth: '2px', borderBottomStyle: 'solid' as const, borderBottomColor: isActive ? '#8b5cf6' : 'transparent' }),
    chatArea: { flex: 1, overflowY: 'auto' as const, padding: '40px 24px', display: 'flex', flexDirection: 'column' as const, alignItems: 'center' },
    chatInner: { width: '100%', maxWidth: '800px', display: 'flex', flexDirection: 'column' as const, gap: '24px' },
    emptyState: { textAlign: 'center' as const, paddingTop: '80px' },
    emptyIcon: { fontSize: '40px', marginBottom: '20px' },
    emptyTitle: { fontSize: '24px', color: 'white', fontWeight: 300, marginBottom: '10px' },
    emptyText: { color: '#666', fontSize: '14px', maxWidth: '400px', margin: '0 auto', lineHeight: 1.5 },
    resultBox: { backgroundColor: '#141414', border: '1px solid #1f1f1f', borderRadius: '16px', padding: '20px', display: 'flex', gap: '16px' },
    resultAvatar: { width: '32px', height: '32px', borderRadius: '8px', background: 'linear-gradient(135deg, #8b5cf6, #3b82f6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '12px', flexShrink: 0 },
    resultText: { flex: 1, color: '#e0e0e0', lineHeight: 1.6, whiteSpace: 'pre-wrap' as const },
    inputContainer: { padding: '24px', background: 'linear-gradient(0deg, #0d0d0d 50%, transparent)' },
    inputWrapper: { maxWidth: '800px', margin: '0 auto', position: 'relative' as const, backgroundColor: '#141414', border: '1px solid #2a2a2a', borderRadius: '16px', display: 'flex', alignItems: 'flex-end', padding: '12px' },
    textarea: { width: '100%', background: 'transparent', border: 'none', color: 'white', fontSize: '16px', resize: 'none' as const, outline: 'none', minHeight: '60px', padding: '8px' },
    sendBtn: (disabled: boolean) => ({ width: '40px', height: '40px', borderRadius: '10px', border: 'none', cursor: disabled ? 'not-allowed' : 'pointer', background: disabled ? '#2a2a2a' : 'white', color: disabled ? '#666' : 'black', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', flexShrink: 0 }),
    rightPanel: { width: '280px', borderLeft: '1px solid #1f1f1f', backgroundColor: '#0d0d0d', padding: '24px', display: 'flex', flexDirection: 'column' as const, gap: '24px' },
    label: { fontSize: '12px', fontWeight: 600, color: '#666', textTransform: 'uppercase' as const, letterSpacing: '1px', marginBottom: '8px', display: 'block' },
    select: { width: '100%', backgroundColor: '#141414', color: 'white', border: '1px solid #2a2a2a', borderRadius: '8px', padding: '12px', outline: 'none', cursor: 'pointer' },
    fileUpload: { border: '1px dashed #333', borderRadius: '8px', padding: '16px', textAlign: 'center' as const, cursor: 'pointer', position: 'relative' as const, color: '#888', fontSize: '14px' },
    statusDot: { width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#22c55e', display: 'inline-block', marginRight: '8px' }
  };

  return (
    <div style={styles.container}>
      {/* Левая панель */}
      <aside style={styles.sidebar} className="hidden md:flex">
        <div style={styles.logoArea}>
          <div style={styles.logoIcon}>S</div>
          <span style={styles.logoText}>SYNTAX CLONE</span>
        </div>
        <button style={styles.newChatBtn} onClick={() => { setResult(null); setPrompt(''); }}>
          + Новый чат
        </button>
        <div style={styles.historyArea}>История пуста</div>
      </aside>

      {/* Центральная часть */}
      <main style={styles.mainArea}>
        <header style={styles.header}>
          <div style={styles.tabs}>
            <button style={styles.tab(mode === 'chat')} onClick={() => setMode('chat')}>Чат (LLM)</button>
            <button style={styles.tab(mode === 'image')} onClick={() => setMode('image')}>Изображения</button>
          </div>
          <div style={{ fontSize: '12px', color: '#666' }}>Agnes API</div>
        </header>

        <div style={styles.chatArea}>
          <div style={styles.chatInner}>
            {!result && !loading && (
              <div style={styles.emptyState}>
                <div style={styles.emptyIcon}>✨</div>
                <h2 style={styles.emptyTitle}>Чем я могу помочь?</h2>
                <p style={styles.emptyText}>Выберите модель в правой панели, напишите запрос и нажмите Enter. Поддерживается генерация картинок и текста.</p>
              </div>
            )}

            {result && mode === 'image' && result.data?.[0]?.url && (
              <div style={{ ...styles.resultBox, padding: '8px' }}>
                <img src={result.data[0].url} alt="result" style={{ maxWidth: '100%', borderRadius: '12px' }} />
              </div>
            )}

            {result && mode === 'chat' && result.choices?.[0]?.message?.content && (
              <div style={styles.resultBox}>
                <div style={styles.resultAvatar}>AI</div>
                <div style={styles.resultText}>{result.choices[0].message.content}</div>
              </div>
            )}

            {result && result.error && (
              <div style={{ ...styles.resultBox, backgroundColor: 'rgba(220, 38, 38, 0.1)', borderColor: 'rgba(220, 38, 38, 0.3)', color: '#f87171' }}>
                {result.error}
              </div>
            )}
          </div>
        </div>

        <div style={styles.inputContainer}>
          <div style={styles.inputWrapper}>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={mode === 'chat' ? 'Спросите что-нибудь...' : 'Опишите изображение...'}
              style={styles.textarea}
              rows={2}
            />
            <button 
              onClick={generate} 
              disabled={loading || !prompt}
              style={styles.sendBtn(loading || !prompt)}
            >
              {loading ? '...' : '→'}
            </button>
          </div>
        </div>
      </main>

      {/* Правая панель */}
      <aside style={styles.rightPanel} className="hidden lg:flex">
        <div>
          <label style={styles.label}>Выбор модели</label>
          <select value={model} onChange={(e) => setModel(e.target.value)} style={styles.select}>
            <option value="claude">Claude 3.5 Sonnet</option>
            <option value="gpt">ChatGPT 4o</option>
            <option value="deepseek">DeepSeek Coder</option>
            <option value="agnes">Agnes (Оригинал)</option>
          </select>
        </div>

        {mode === 'image' && (
          <div>
            <label style={styles.label}>Референс</label>
            <div style={styles.fileUpload}>
              <input type="file" accept="image/*" onChange={handleFileChange} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }} />
              {imageBase64 ? '✅ Файл загружен' : 'Нажмите, чтобы загрузить'}
            </div>
          </div>
        )}

        <div style={{ marginTop: 'auto', paddingTop: '20px', borderTop: '1px solid #1f1f1f', fontSize: '12px', color: '#666' }}>
          <span style={styles.statusDot}></span> Система активна
        </div>
      </aside>
    </div>
  );
} 
