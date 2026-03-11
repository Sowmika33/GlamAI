import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Camera, 
  Upload, 
  Sparkles, 
  ChevronRight, 
  ShoppingBag, 
  Palette, 
  User, 
  Scissors, 
  Watch,
  Loader2,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { analyzeStyle, type StylingRecommendation } from './services/geminiService';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [image, setImage] = useState<string | null>(null);
  const [gender, setGender] = useState<'male' | 'female' | 'other'>('female');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<StylingRecommendation | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setImage(reader.result as string);
        setResult(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    multiple: false
  } as any);

  const [history, setHistory] = useState<any[]>([]);

  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/history');
      const data = await res.json();
      setHistory(data);
    } catch (err) {
      console.error('Failed to fetch history', err);
    }
  };

  const handleAnalyze = async () => {
    if (!image) return;
    setIsAnalyzing(true);
    setError(null);
    try {
      const data = await analyzeStyle(image, gender);
      setResult(data);
      
      // Save to backend history
      try {
        await fetch('/api/history', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            gender,
            skinTone: data.skinTone,
            undertone: data.undertone,
            result: data
          })
        });
        fetchHistory(); // Refresh history list
      } catch (saveErr) {
        console.error('Failed to save to history', saveErr);
      }

      // Scroll to results
      setTimeout(() => {
        document.getElementById('results')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (err) {
      console.error(err);
      setError('Failed to analyze image. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  React.useEffect(() => {
    fetchHistory();
  }, []);

  return (
    <div className="min-h-screen font-sans selection:bg-neutral-900 selection:text-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 px-6 py-4 flex justify-between items-center glass">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-neutral-900 flex items-center justify-center rounded-full">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="font-serif italic text-xl tracking-tight">StyleAI</span>
        </div>
        <div className="hidden md:flex gap-8 text-xs uppercase tracking-widest font-medium text-neutral-500">
          <a href="#" className="hover:text-neutral-900 transition-colors">Collection</a>
          <a href="#" className="hover:text-neutral-900 transition-colors">Trends</a>
          <a href="#" className="hover:text-neutral-900 transition-colors">About</a>
        </div>
        <button className="px-4 py-2 bg-neutral-900 text-white text-xs uppercase tracking-widest font-medium rounded-full hover:bg-neutral-800 transition-all">
          Connect
        </button>
      </nav>

      {/* Hero Section */}
      <section className="relative h-screen flex flex-col items-center justify-center px-6 pt-20 overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_50%_50%,_rgba(0,0,0,0.02)_0%,_transparent_50%)]" />
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center max-w-4xl"
        >
          <span className="text-xs uppercase tracking-[0.3em] text-neutral-400 mb-6 block font-medium">
            AI-Powered Personal Styling
          </span>
          <h1 className="font-serif text-6xl md:text-8xl lg:text-9xl leading-[0.9] mb-8 tracking-tighter">
            Your Style, <br />
            <span className="italic">Reimagined.</span>
          </h1>
          <p className="text-neutral-500 text-lg md:text-xl max-w-xl mx-auto mb-12 font-light leading-relaxed">
            Upload a photo to discover your perfect color palette, outfit combinations, and hairstyle tips tailored to your unique features.
          </p>
          
          <div className="flex flex-col md:flex-row gap-4 justify-center items-center">
            <button 
              onClick={() => document.getElementById('upload')?.scrollIntoView({ behavior: 'smooth' })}
              className="group flex items-center gap-2 px-8 py-4 bg-neutral-900 text-white rounded-full hover:scale-105 transition-all duration-300"
            >
              Get Started
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <button className="px-8 py-4 border border-neutral-200 rounded-full hover:bg-neutral-50 transition-all">
              View Gallery
            </button>
          </div>
        </motion.div>

        {/* Decorative elements */}
        <div className="absolute bottom-10 left-10 hidden lg:block">
          <div className="flex items-center gap-4">
            <div className="w-12 h-[1px] bg-neutral-200" />
            <span className="text-[10px] uppercase tracking-widest text-neutral-400 font-mono">01 / Analysis</span>
          </div>
        </div>
      </section>

      {/* Upload Section */}
      <section id="upload" className="py-32 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <div>
              <h2 className="font-serif text-5xl mb-6">The Analysis</h2>
              <p className="text-neutral-500 mb-10 leading-relaxed">
                Our AI analyzes your skin tone, undertones, and facial structure to curate a styling guide that enhances your natural beauty.
              </p>
              
              <div className="space-y-8">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-neutral-100 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-5 h-5 text-neutral-900" />
                  </div>
                  <div>
                    <h3 className="font-medium mb-1">Skin Tone Detection</h3>
                    <p className="text-sm text-neutral-400">Precise categorization into Fair, Medium, Olive, or Deep.</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-neutral-100 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-5 h-5 text-neutral-900" />
                  </div>
                  <div>
                    <h3 className="font-medium mb-1">Color Palette</h3>
                    <p className="text-sm text-neutral-400">Custom hex codes for clothing that complements you.</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-neutral-100 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-5 h-5 text-neutral-900" />
                  </div>
                  <div>
                    <h3 className="font-medium mb-1">Curated Shopping</h3>
                    <p className="text-sm text-neutral-400">Direct links to items from top global retailers.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex gap-2 p-1 bg-neutral-100 rounded-xl w-fit">
                {(['female', 'male', 'other'] as const).map((g) => (
                  <button
                    key={g}
                    onClick={() => setGender(g)}
                    className={cn(
                      "px-6 py-2 text-xs uppercase tracking-widest font-medium rounded-lg transition-all",
                      gender === g ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-400 hover:text-neutral-600"
                    )}
                  >
                    {g}
                  </button>
                ))}
              </div>

              <div 
                {...getRootProps()} 
                className={cn(
                  "relative aspect-square rounded-3xl border-2 border-dashed transition-all flex flex-col items-center justify-center text-center p-12 cursor-pointer overflow-hidden",
                  isDragActive ? "border-neutral-900 bg-neutral-50" : "border-neutral-200 hover:border-neutral-400",
                  image ? "border-none" : ""
                )}
              >
                <input {...getInputProps()} />
                {image ? (
                  <>
                    <img src={image} alt="Upload" className="absolute inset-0 w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                      <p className="text-white text-sm font-medium">Change Photo</p>
                    </div>
                  </>
                ) : (
                  <div className="space-y-4">
                    <div className="w-16 h-16 bg-neutral-50 rounded-full flex items-center justify-center mx-auto">
                      <Upload className="w-6 h-6 text-neutral-400" />
                    </div>
                    <div>
                      <p className="font-medium">Drop your photo here</p>
                      <p className="text-sm text-neutral-400 mt-1">or click to browse</p>
                    </div>
                  </div>
                )}
              </div>

              <button
                disabled={!image || isAnalyzing}
                onClick={handleAnalyze}
                className={cn(
                  "w-full py-5 rounded-2xl font-medium tracking-widest uppercase text-xs flex items-center justify-center gap-3 transition-all",
                  !image ? "bg-neutral-100 text-neutral-400 cursor-not-allowed" : "bg-neutral-900 text-white hover:bg-neutral-800"
                )}
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Analyzing your features...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Generate My Style Guide
                  </>
                )}
              </button>
              {error && <p className="text-red-500 text-xs text-center">{error}</p>}
            </div>
          </div>
        </div>
      </section>

      {/* Results Section */}
      <AnimatePresence>
        {result && (
          <motion.section 
            id="results"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            className="py-32 px-6 bg-neutral-50"
          >
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-20">
                <span className="text-xs uppercase tracking-[0.3em] text-neutral-400 mb-4 block font-medium">Your Personal Guide</span>
                <h2 className="font-serif text-6xl">The Verdict</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
                <div className="bg-white p-10 rounded-3xl shadow-sm border border-neutral-100">
                  <User className="w-6 h-6 mb-6 text-neutral-400" />
                  <h3 className="text-xs uppercase tracking-widest font-bold text-neutral-400 mb-2">Skin Tone</h3>
                  <p className="text-2xl font-serif">{result.skinTone}</p>
                  <p className="text-sm text-neutral-400 mt-2">{result.undertone} Undertone</p>
                </div>
                <div className="bg-white p-10 rounded-3xl shadow-sm border border-neutral-100 md:col-span-2">
                  <Palette className="w-6 h-6 mb-6 text-neutral-400" />
                  <h3 className="text-xs uppercase tracking-widest font-bold text-neutral-400 mb-4">Recommended Palette</h3>
                  <div className="flex flex-wrap gap-4">
                    {result.colorPalette.map((color, i) => (
                      <div key={i} className="group relative">
                        <div 
                          className="w-16 h-16 rounded-2xl shadow-inner border border-black/5" 
                          style={{ backgroundColor: color }}
                        />
                        <span className="absolute -bottom-6 left-0 text-[10px] font-mono opacity-0 group-hover:opacity-100 transition-opacity uppercase">{color}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-20">
                <div className="space-y-12">
                  <div>
                    <div className="flex items-center gap-3 mb-6">
                      <Scissors className="w-5 h-5 text-neutral-400" />
                      <h3 className="font-serif text-2xl">Hair & Grooming</h3>
                    </div>
                    <ul className="space-y-4">
                      {result.hairstyleTips.map((tip, i) => (
                        <li key={i} className="flex gap-4 text-neutral-600 leading-relaxed">
                          <span className="text-neutral-300 font-mono text-xs mt-1">0{i+1}</span>
                          {tip}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <div className="flex items-center gap-3 mb-6">
                      <Watch className="w-5 h-5 text-neutral-400" />
                      <h3 className="font-serif text-2xl">Accessories</h3>
                    </div>
                    <ul className="space-y-4">
                      {result.accessories.map((item, i) => (
                        <li key={i} className="flex gap-4 text-neutral-600 leading-relaxed">
                          <span className="text-neutral-300 font-mono text-xs mt-1">0{i+1}</span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="bg-neutral-900 text-white p-12 rounded-[2rem] relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                  <h3 className="font-serif text-3xl mb-10">Outfit Combinations</h3>
                  <div className="space-y-10">
                    {result.outfitSuggestions.map((outfit, i) => (
                      <div key={i}>
                        <h4 className="text-xs uppercase tracking-widest font-bold text-neutral-500 mb-4">{outfit.category}</h4>
                        <div className="flex flex-wrap gap-2 mb-3">
                          {outfit.items.map((item, j) => (
                            <span key={j} className="px-3 py-1 bg-white/10 rounded-full text-[10px] uppercase tracking-wider">{item}</span>
                          ))}
                        </div>
                        <p className="text-sm text-neutral-400 leading-relaxed">{outfit.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-10">
                  <h3 className="font-serif text-4xl">Curated Pieces</h3>
                  <div className="flex gap-2">
                    <div className="w-10 h-[1px] bg-neutral-200 self-center" />
                    <span className="text-[10px] uppercase tracking-widest text-neutral-400 font-mono">Shop the look</span>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {result.shoppingLinks.map((item, i) => (
                    <div key={i} className="group bg-white p-8 rounded-3xl border border-neutral-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-500">
                      <div className="w-12 h-12 bg-neutral-50 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-neutral-900 group-hover:text-white transition-colors">
                        <ShoppingBag className="w-5 h-5" />
                      </div>
                      <h4 className="font-serif text-xl mb-2">{item.name}</h4>
                      <p className="text-xs uppercase tracking-widest text-neutral-400 mb-4">{item.retailer}</p>
                      <p className="text-sm text-neutral-500 mb-6 leading-relaxed line-clamp-2">{item.description}</p>
                      <a 
                        href={item.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-xs uppercase tracking-widest font-bold group-hover:gap-4 transition-all"
                      >
                        View Item <ChevronRight className="w-4 h-4" />
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Recent History Section */}
      {history.length > 0 && (
        <section className="py-20 px-6 bg-white border-t border-neutral-100">
          <div className="max-w-6xl mx-auto">
            <h3 className="font-serif text-3xl mb-10">Recent Analyses</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {history.map((item) => (
                <button 
                  key={item.id}
                  onClick={() => {
                    setResult(item.result);
                    setGender(item.gender);
                    setTimeout(() => {
                      document.getElementById('results')?.scrollIntoView({ behavior: 'smooth' });
                    }, 100);
                  }}
                  className="p-6 bg-neutral-50 rounded-2xl text-left hover:bg-neutral-100 transition-all border border-transparent hover:border-neutral-200"
                >
                  <p className="text-[10px] uppercase tracking-widest text-neutral-400 mb-2">
                    {new Date(item.created_at).toLocaleDateString()}
                  </p>
                  <p className="font-medium">{item.skin_tone}</p>
                  <p className="text-xs text-neutral-400">{item.undertone} • {item.gender}</p>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="py-20 px-6 border-t border-neutral-100 bg-white">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-10">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-neutral-900 flex items-center justify-center rounded-full">
              <Sparkles className="w-3 h-3 text-white" />
            </div>
            <span className="font-serif italic text-lg tracking-tight">StyleAI</span>
          </div>
          <p className="text-neutral-400 text-xs tracking-widest uppercase">© 2026 StyleAI. All rights reserved.</p>
          <div className="flex gap-8 text-[10px] uppercase tracking-widest font-medium text-neutral-400">
            <a href="#" className="hover:text-neutral-900 transition-colors">Privacy</a>
            <a href="#" className="hover:text-neutral-900 transition-colors">Terms</a>
            <a href="#" className="hover:text-neutral-900 transition-colors">Instagram</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
