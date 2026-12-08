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
    <div className="flex h-screen bg-[#0d0d0d] text-gray-300 font-sans overflow-hidden">
      
      {/* Левая панель (История) */}
      <aside className="w-64 border-r border-[#1f1f1f] flex flex-col hidden md:flex">
        <div className="p-4 border-b border-[#1f1f1f] flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-500 rounded-lg flex items-center justify-center text-white font-bold">S</div>
          <span className="text-white font-semibold tracking-wide">SYNTAX CLONE</span>
        </div>
        <div className="p-4">
          <button 
            onClick={() => { setResult(null); setPrompt(''); }}
            className="w-full py-2.5 bg-[#1a1a1a] hover:bg-[#222] border border-[#2a2a2a] rounded-lg text-sm text-white transition-colors flex items-center justify-center gap-2"
          >
            <span>+</span> Новый чат
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-4 space-y-2">
          <div className="text-xs text-gray-500 px-2 py-1">История пуста</div>
        </div>
      </aside>

      {/* Центральная область */}
      <main className="flex-1 flex flex-col relative">
        <header className="h-14 border-b border-[#1f1f1f] flex items-center justify-between px-6 bg-[#0d0d0d]/80 backdrop-blur-sm z-10">
          <div className="flex gap-4">
            <button 
              onClick={() => setMode('chat')}
              className={`text-sm font-medium pb-1 transition-colors ${mode === 'chat' ? 'text-white border-b-2 border-purple-500' : 'text-gray-500 hover:text-gray-300'}`}
            >
              Чат (LLM)
            </button>
            <button 
              onClick={() => setMode('image')}
              className={`text-sm font-medium pb-1 transition-colors ${mode === 'image' ? 'text-white border-b-2 border-purple-500' : 'text-gray-500 hover:text-gray-300'}`}
            >
              Изображения
            </button>
          </div>
          <div className="text-xs text-gray-500">Agnes API</div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 flex flex-col items-center">
          <div className="w-full max-w-3xl space-y-6">
            {!result && !loading && (
              <div className="text-center py-20 space-y-4">
                <div className="w-16 h-16 mx-auto bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl flex items-center justify-center text-3xl">✨</div>
                <h2 className="text-2xl text-white font-light">Чем я могу помочь?</h2>
                <p className="text-gray-500 text-sm max-w-md mx-auto">
                  Выберите модель в правой панели, напишите запрос и нажмите Enter. 
                  Поддерживается генерация картинок и текста.
                </p>
              </div>
            )}

            {result && mode === 'image' && result.data?.[0]?.url && (
              <div className="bg-[#141414] border border-[#1f1f1f] rounded-2xl p-2">
                <img src={result.data[0].url} alt="result" className="max-w-full rounded-xl" />
              </div>
            )}
            
            {result && mode === 'chat' && result.choices?.[0]?.message?.content && (
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-white text-sm shrink-0">
                  AI
                </div>
                <div className="flex-1 bg-[#141414] border border-[#1f1f1f] rounded-2xl p-5 text-gray-200 leading-relaxed whitespace-pre-wrap">
                  {result.choices[0].message.content}
                </div>
              </div>
            )}

            {result && result.error && (
              <div className="bg-red-900/20 border border-red-900/50 text-red-400 p-4 rounded-xl">
                {result.error}
              </div>
            )}
          </div>
        </div>

        {/* Поле ввода */}
        <div className="p-6 bg-gradient-to-t from-[#0d0d0d] to-transparent">
          <div className="max-w-3xl mx-auto relative bg-[#141414] border border-[#2a2a2a] rounded-2xl focus-within:border-purple-500 transition-colors shadow-2xl">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={mode === 'chat' ? 'Спросите что-нибудь...' : 'Опишите изображение...'}
              className="w-full h-24 bg-transparent text-white p-4 resize-none outline-none placeholder-gray-600"
            />
            <div className="absolute bottom-3 right-3 flex items-center gap-2">
              <span className="text-xs text-gray-600">Enter для отправки</span>
              <button
                onClick={generate}
                disabled={loading || !prompt}
                className={`p-2 rounded-lg transition-all ${
                  loading || !prompt ? 'bg-[#2a2a2a] text-gray-600' : 'bg-white text-black hover:bg-gray-200'
                }`}
              >
                {loading ? '...' : '→'}
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Правая панель (Настройки) */}
      <aside className="w-72 border-l border-[#1f1f1f] bg-[#0d0d0d] p-4 hidden lg:flex flex-col gap-6">
        <div>
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">Выбор модели</label>
          <select 
            value={model} 
            onChange={(e) => setModel(e.target.value)} 
            className="w-full bg-[#141414] text-white border border-[#2a2a2a] rounded-lg px-3 py-2.5 outline-none focus:border-purple-500 transition-colors"
          >
            <option value="claude">Claude 3.5 Sonnet</option>
            <option value="gpt">ChatGPT 4o</option>
            <option value="deepseek">DeepSeek Coder</option>
            <option value="agnes">Agnes (Оригинал)</option>
          </select>
        </div>

        {mode === 'image' && (
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">Референс</label>
            <div className="border border-dashed border-[#333] rounded-lg p-4 text-center hover:border-purple-500 transition-colors cursor-pointer relative">
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleFileChange} 
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <span className="text-sm text-gray-400">
                {imageBase64 ? '✅ Файл загружен' : 'Нажмите, чтобы загрузить'}
              </span>
            </div>
          </div>
        )}

        <div className="mt-auto pt-4 border-t border-[#1f1f1f]">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <div className="w-2 h-2 rounded-full bg-green-500"></div>
            Система активна
          </div>
        </div>
      </aside>
    </div>
  );
}
