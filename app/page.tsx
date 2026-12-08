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

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-gray-200 font-sans p-4 flex flex-col items-center">
      {/* Шапка */}
      <header className="w-full max-w-3xl flex justify-between items-center py-6 mb-4">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-blue-500 bg-clip-text text-transparent">
          ИИ Студия
        </h1>
        <div className="flex gap-2">
          <button 
            onClick={() => setMode('chat')}
            className={`px-4 py-2 rounded-lg transition-all ${mode === 'chat' ? 'bg-purple-600 text-white shadow-lg' : 'bg-[#1e1e1e] text-gray-400 hover:bg-[#2a2a2a]'}`}
          >
            💬 Чат
          </button>
          <button 
            onClick={() => setMode('image')}
            className={`px-4 py-2 rounded-lg transition-all ${mode === 'image' ? 'bg-purple-600 text-white shadow-lg' : 'bg-[#1e1e1e] text-gray-400 hover:bg-[#2a2a2a]'}`}
          >
            🎨 Картинки
          </button>
        </div>
      </header>

      {/* Основной контент */}
      <div className="w-full max-w-3xl space-y-4">
        {/* Панель настроек */}
        <div className="bg-[#141414] border border-[#2a2a2a] rounded-xl p-4 flex flex-col sm:flex-row gap-4 justify-between items-center">
          {mode === 'chat' && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-400">Модель:</span>
              <select 
                value={model} 
                onChange={(e) => setModel(e.target.value)} 
                className="bg-[#1e1e1e] text-white border border-[#333] rounded-lg px-3 py-2 outline-none focus:border-purple-500 transition-colors"
              >
                <option value="claude">Claude</option>
                <option value="gpt">ChatGPT</option>
                <option value="deepseek">DeepSeek</option>
                <option value="agnes">Agnes (оригинал)</option>
              </select>
            </div>
          )}
          {mode === 'image' && (
            <div className="flex items-center gap-2 w-full">
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleFileChange} 
                className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[#2a2a2a] file:text-white hover:file:bg-[#333] transition-all"
              />
            </div>
          )}
        </div>

        {/* Ввод */}
        <div className="bg-[#141414] border border-[#2a2a2a] rounded-xl overflow-hidden focus-within:border-purple-500 transition-colors">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={mode === 'chat' ? 'Спроси что-нибудь...' : 'Опиши картинку...'}
            className="w-full h-32 bg-transparent text-white p-4 resize-none outline-none placeholder-gray-600"
          />
        </div>

        {/* Кнопка */}
        <button
          onClick={generate}
          disabled={loading || !prompt}
          className={`w-full py-4 rounded-xl font-semibold text-lg transition-all ${
            loading || !prompt 
              ? 'bg-[#2a2a2a] text-gray-500 cursor-not-allowed' 
              : 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white shadow-lg shadow-purple-900/30'
          }`}
        >
          {loading ? 'Генерация...' : 'Сгенерировать'}
        </button>

        {/* Результат */}
        <div className="bg-[#141414] border border-[#2a2a2a] rounded-xl p-4 min-h-[150px]">
          {result && mode === 'image' && result.data?.[0]?.url && (
            <img src={result.data[0].url} alt="result" className="max-w-full rounded-lg shadow-lg mx-auto" />
          )}
          {result && mode === 'chat' && result.choices?.[0]?.message?.content && (
            <div className="prose prose-invert max-w-none">
              <p className="whitespace-pre-wrap leading-relaxed">{result.choices[0].message.content}</p>
            </div>
          )}
          {result && result.error && (
            <p className="text-red-400 bg-red-900/20 p-3 rounded-lg border border-red-900/50">{result.error}</p>
          )}
          {!result && !loading && (
            <p className="text-gray-600 text-center py-10">Здесь появится результат...</p>
          )}
        </div>
      </div>
    </main>
  );
} 
    
        
