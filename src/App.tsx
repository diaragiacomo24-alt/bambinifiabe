import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, BookOpen, User, MapPin, Volume2, Wand2, Loader2, Play, Pause, RotateCcw, Save, Printer, Trash2, History } from 'lucide-react';
import Markdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';
import { generateStory, generateAudio, StoryConfig } from './services/geminiService';
import { cn } from './lib/utils';

const VOICES = [
  { id: 'Kore', name: 'Kore', description: 'Voce dolce e rassicurante' },
  { id: 'Puck', name: 'Puck', description: 'Voce vivace e giocosa' },
  { id: 'Charon', name: 'Charon', description: 'Voce profonda e saggia' },
  { id: 'Fenrir', name: 'Fenrir', description: 'Voce misteriosa e avventurosa' },
  { id: 'Zephyr', name: 'Zephyr', description: 'Voce leggera e sognante' },
];

interface SavedStory {
  id: string;
  title: string;
  content: string;
  date: string;
  config: StoryConfig;
}

export default function App() {
  const [config, setConfig] = useState<StoryConfig>({
    character: { name: '', type: 'Bambino', trait: 'Coraggioso' },
    setting: { location: 'Bosco Incantato', atmosphere: 'Magica' },
    voice: 'Kore',
  });

  const [story, setStory] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isAudioLoading, setIsAudioLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [savedStories, setSavedStories] = useState<SavedStory[]>([]);
  const [showLibrary, setShowLibrary] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Load saved stories from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('fiaba_magica_stories');
    if (saved) {
      try {
        setSavedStories(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved stories", e);
      }
    }
  }, []);

  // Save stories to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('fiaba_magica_stories', JSON.stringify(savedStories));
  }, [savedStories]);

  const handleGenerate = async () => {
    if (!config.character.name) {
      alert('Per favore, dai un nome al tuo eroe!');
      return;
    }

    setIsLoading(true);
    setStory(null);
    setAudioUrl(null);
    try {
      const generatedStory = await generateStory(config);
      setStory(generatedStory);
    } catch (error) {
      console.error(error);
      alert('Oh no! La magia si è interrotta. Riprova più tardi.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleNarrate = async () => {
    if (!story) return;
    setIsAudioLoading(true);
    try {
      const url = await generateAudio(story, config.voice);
      setAudioUrl(url);
    } catch (error) {
      console.error(error);
      alert('La voce del narratore è svanita nel vento. Riprova.');
    } finally {
      setIsAudioLoading(false);
    }
  };

  const toggleAudio = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleSave = () => {
    if (!story) return;
    
    // Extract title from H1 if possible
    const titleMatch = story.match(/^# (.*)$/m);
    const title = titleMatch ? titleMatch[1] : `La storia di ${config.character.name}`;
    
    const newSavedStory: SavedStory = {
      id: Date.now().toString(),
      title,
      content: story,
      date: new Date().toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' }),
      config: { ...config }
    };

    setSavedStories([newSavedStory, ...savedStories]);
    alert('Fiaba salvata nella tua libreria incantata!');
  };

  const handlePrint = () => {
    window.print();
  };

  const deleteSavedStory = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Vuoi davvero cancellare questa fiaba?')) {
      setSavedStories(savedStories.filter(s => s.id !== id));
    }
  };

  const loadSavedStory = (s: SavedStory) => {
    setStory(s.content);
    setConfig(s.config);
    setAudioUrl(null);
    setShowLibrary(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-magic-cream p-4 md:p-8 flex flex-col items-center">
      <header className="max-w-4xl w-full text-center mb-12 no-print">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-magic-gold/10 text-magic-gold border border-magic-gold/20 mb-4"
        >
          <Sparkles size={16} />
          <span className="text-xs font-semibold uppercase tracking-widest">Il Portale delle Fiabe</span>
        </motion.div>
        <h1 className="text-5xl md:text-7xl font-serif text-magic-purple mb-4">FiabaMagica</h1>
        <p className="text-stone-600 font-serif italic text-lg">Crea la tua avventura incantata...</p>
      </header>

      <main className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Configuration Panel */}
        <div className="lg:col-span-4 space-y-6 no-print">
          <div className="flex gap-2">
            <button
              onClick={() => setShowLibrary(false)}
              className={cn(
                "flex-1 py-3 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2",
                !showLibrary ? "bg-magic-purple text-white shadow-lg" : "bg-white text-stone-400 hover:bg-stone-50"
              )}
            >
              <Wand2 size={18} />
              Crea
            </button>
            <button
              onClick={() => setShowLibrary(true)}
              className={cn(
                "flex-1 py-3 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2 relative",
                showLibrary ? "bg-magic-purple text-white shadow-lg" : "bg-white text-stone-400 hover:bg-stone-50"
              )}
            >
              <History size={18} />
              Libreria
              {savedStories.length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-magic-gold text-white text-[10px] flex items-center justify-center rounded-full border-2 border-magic-cream">
                  {savedStories.length}
                </span>
              )}
            </button>
          </div>

          <AnimatePresence mode="wait">
            {!showLibrary ? (
              <motion.div
                key="config"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <section className="bg-white rounded-3xl p-6 shadow-sm border border-stone-100">
                  <div className="flex items-center gap-2 mb-6 text-magic-purple">
                    <User size={20} />
                    <h2 className="text-xl font-semibold">Il Protagonista</h2>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs uppercase tracking-wider text-stone-400 font-semibold mb-1 block">Nome dell'Eroe</label>
                      <input
                        type="text"
                        value={config.character.name}
                        onChange={(e) => setConfig({ ...config, character: { ...config.character, name: e.target.value } })}
                        placeholder="Es: Leo, Sofia..."
                        className="w-full bg-stone-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-magic-gold transition-all"
                      />
                    </div>
                    <div>
                      <label className="text-xs uppercase tracking-wider text-stone-400 font-semibold mb-1 block">Tipo</label>
                      <select
                        value={config.character.type}
                        onChange={(e) => setConfig({ ...config, character: { ...config.character, type: e.target.value } })}
                        className="w-full bg-stone-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-magic-gold transition-all"
                      >
                        <option>Bambino</option>
                        <option>Bambina</option>
                        <option>Draghetto</option>
                        <option>Folletto</option>
                        <option>Animaletto parlante</option>
                        <option>Cavaliere</option>
                        <option>Principessa</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs uppercase tracking-wider text-stone-400 font-semibold mb-1 block">Tratto Distintivo</label>
                      <select
                        value={config.character.trait}
                        onChange={(e) => setConfig({ ...config, character: { ...config.character, trait: e.target.value } })}
                        className="w-full bg-stone-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-magic-gold transition-all"
                      >
                        <option>Coraggioso</option>
                        <option>Curioso</option>
                        <option>Gentile</option>
                        <option>Pasticcione</option>
                        <option>Saggio</option>
                        <option>Sognatore</option>
                      </select>
                    </div>
                  </div>
                </section>

                <section className="bg-white rounded-3xl p-6 shadow-sm border border-stone-100">
                  <div className="flex items-center gap-2 mb-6 text-magic-purple">
                    <MapPin size={20} />
                    <h2 className="text-xl font-semibold">Il Luogo</h2>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs uppercase tracking-wider text-stone-400 font-semibold mb-1 block">Ambientazione</label>
                      <select
                        value={config.setting.location}
                        onChange={(e) => setConfig({ ...config, setting: { ...config.setting, location: e.target.value } })}
                        className="w-full bg-stone-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-magic-gold transition-all"
                      >
                        <option>Bosco Incantato</option>
                        <option>Castello tra le Nuvole</option>
                        <option>Fondo del Mare</option>
                        <option>Pianeta di Caramelle</option>
                        <option>Soffitta Misteriosa</option>
                        <option>Giardino Segreto</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs uppercase tracking-wider text-stone-400 font-semibold mb-1 block">Atmosfera</label>
                      <select
                        value={config.setting.atmosphere}
                        onChange={(e) => setConfig({ ...config, setting: { ...config.setting, atmosphere: e.target.value } })}
                        className="w-full bg-stone-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-magic-gold transition-all"
                      >
                        <option>Magica</option>
                        <option>Misteriosa</option>
                        <option>Allegra</option>
                        <option>Innevata</option>
                        <option>Avventurosa</option>
                        <option>Tranquilla</option>
                      </select>
                    </div>
                  </div>
                </section>

                <section className="bg-white rounded-3xl p-6 shadow-sm border border-stone-100">
                  <div className="flex items-center gap-2 mb-6 text-magic-purple">
                    <Volume2 size={20} />
                    <h2 className="text-xl font-semibold">La Voce Narrante</h2>
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    {VOICES.map((v) => (
                      <button
                        key={v.id}
                        onClick={() => setConfig({ ...config, voice: v.id })}
                        className={cn(
                          "text-left p-3 rounded-xl border transition-all",
                          config.voice === v.id
                            ? "bg-magic-purple text-white border-magic-purple"
                            : "bg-stone-50 border-transparent hover:border-stone-200"
                        )}
                      >
                        <div className="font-semibold text-sm">{v.name}</div>
                        <div className={cn("text-xs", config.voice === v.id ? "text-white/70" : "text-stone-400")}>
                          {v.description}
                        </div>
                      </button>
                    ))}
                  </div>
                </section>

                <button
                  onClick={handleGenerate}
                  disabled={isLoading}
                  className="w-full bg-magic-gold hover:bg-magic-gold/90 text-white font-bold py-4 rounded-2xl shadow-lg shadow-magic-gold/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                >
                  {isLoading ? <Loader2 className="animate-spin" /> : <Wand2 size={20} />}
                  {isLoading ? 'Invocando la Magia...' : 'Genera Fiaba'}
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="library"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-4"
              >
                {savedStories.length === 0 ? (
                  <div className="bg-white rounded-3xl p-8 text-center border border-dashed border-stone-200">
                    <History size={32} className="mx-auto mb-3 text-stone-200" />
                    <p className="text-stone-400 text-sm italic">Ancora nessuna fiaba salvata...</p>
                  </div>
                ) : (
                  savedStories.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => loadSavedStory(s)}
                      className="w-full bg-white p-4 rounded-2xl shadow-sm border border-stone-100 text-left hover:border-magic-gold transition-all group relative"
                    >
                      <h3 className="font-serif font-bold text-magic-purple truncate pr-8">{s.title}</h3>
                      <p className="text-[10px] text-stone-400 uppercase tracking-widest mt-1">{s.date}</p>
                      <div className="flex gap-1 mt-2">
                        <span className="text-[9px] bg-stone-100 px-2 py-0.5 rounded-full text-stone-500">{s.config.character.name}</span>
                        <span className="text-[9px] bg-stone-100 px-2 py-0.5 rounded-full text-stone-500">{s.config.setting.location}</span>
                      </div>
                      <button
                        onClick={(e) => deleteSavedStory(s.id, e)}
                        className="absolute top-4 right-4 text-stone-300 hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </button>
                  ))
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Story Display Panel */}
        <div className="lg:col-span-8">
          <AnimatePresence mode="wait">
            {!story && !isLoading ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full min-h-[400px] bg-white/50 border-2 border-dashed border-stone-200 rounded-[40px] flex flex-col items-center justify-center text-stone-400 p-12 text-center no-print"
              >
                <BookOpen size={48} className="mb-4 opacity-20" />
                <p className="font-serif italic text-xl">
                  Il libro è ancora bianco.<br />Configura la tua storia e premi il pulsante magico.
                </p>
              </motion.div>
            ) : isLoading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full min-h-[400px] bg-white rounded-[40px] shadow-xl p-12 flex flex-col items-center justify-center text-center no-print"
              >
                <div className="relative mb-8">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                    className="w-24 h-24 border-4 border-magic-gold/20 border-t-magic-gold rounded-full"
                  />
                  <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-magic-gold animate-pulse" size={32} />
                </div>
                <h3 className="text-2xl font-serif text-magic-purple mb-2">Scrivendo la tua fiaba...</h3>
                <p className="text-stone-500 italic">I folletti stanno intingendo le penne nell'inchiostro di stelle.</p>
              </motion.div>
            ) : (
              <motion.div
                key="story"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white rounded-[40px] shadow-xl p-8 md:p-12 relative overflow-hidden print:shadow-none print:p-0"
              >
                {/* Decorative Elements */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-magic-gold/5 rounded-bl-full no-print" />
                <div className="absolute bottom-0 left-0 w-32 h-32 bg-magic-purple/5 rounded-tr-full no-print" />

                <div className="relative z-10">
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-8 border-b border-stone-100 pb-6 no-print">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-magic-purple/10 rounded-full flex items-center justify-center text-magic-purple">
                        <BookOpen size={24} />
                      </div>
                      <div>
                        <h4 className="font-bold text-magic-purple">La tua Fiaba</h4>
                        <p className="text-xs text-stone-400 uppercase tracking-widest">Creata con polvere di stelle</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleSave}
                        className="p-2 bg-stone-100 hover:bg-stone-200 text-stone-600 rounded-full transition-all"
                        title="Salva nella libreria"
                      >
                        <Save size={20} />
                      </button>
                      <button
                        onClick={handlePrint}
                        className="p-2 bg-stone-100 hover:bg-stone-200 text-stone-600 rounded-full transition-all"
                        title="Stampa fiaba"
                      >
                        <Printer size={20} />
                      </button>
                      <div className="w-px h-6 bg-stone-200 mx-1" />
                      {!audioUrl ? (
                        <button
                          onClick={handleNarrate}
                          disabled={isAudioLoading}
                          className="flex items-center gap-2 bg-stone-100 hover:bg-stone-200 text-stone-700 px-4 py-2 rounded-full text-sm font-semibold transition-all disabled:opacity-50"
                        >
                          {isAudioLoading ? <Loader2 size={16} className="animate-spin" /> : <Volume2 size={16} />}
                          {isAudioLoading ? 'Preparando...' : 'Ascolta'}
                        </button>
                      ) : (
                        <div className="flex items-center gap-2 bg-magic-purple text-white px-4 py-2 rounded-full">
                          <button onClick={toggleAudio} className="hover:scale-110 transition-transform">
                            {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
                          </button>
                          <span className="text-[10px] font-bold uppercase tracking-widest hidden sm:inline">Narratore: {config.voice}</span>
                          <button 
                            onClick={() => {
                              if (audioRef.current) {
                                audioRef.current.currentTime = 0;
                                if (!isPlaying) toggleAudio();
                              }
                            }}
                            className="hover:rotate-[-45deg] transition-transform"
                          >
                            <RotateCcw size={14} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="markdown-body prose prose-stone max-w-none">
                    <Markdown>{story}</Markdown>
                  </div>
                  
                  {audioUrl && (
                    <audio
                      ref={audioRef}
                      src={audioUrl}
                      onEnded={() => setIsPlaying(false)}
                      className="hidden"
                    />
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      <footer className="mt-16 text-stone-400 text-sm font-serif italic pb-8 no-print">
        "Ogni bambino è un eroe nella sua storia."
      </footer>
    </div>
  );
}
