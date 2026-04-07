import { useState } from "react";
import { generateAnimeImage } from "../services/gemini";
import { Image as ImageIcon, Sparkles, Download, Loader2, Send, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function ImageGenerator() {
  const [prompt, setPrompt] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const imageUrl = await generateAnimeImage(prompt);
      setImage(imageUrl);
    } catch (err: any) {
      console.error("Generation error:", err);
      setError(err.message || "Failed to generate image. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!image) return;
    const link = document.createElement("a");
    link.href = image;
    link.download = `anirail-gen-${Date.now()}.png`;
    link.click();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 space-y-12">
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 bg-red-600/10 text-red-600 px-4 py-2 rounded-full text-sm font-bold border border-red-600/20"
        >
          <Sparkles className="w-4 h-4" />
          AI Powered Anime Art
        </motion.div>
        <h1 className="text-4xl md:text-6xl font-black tracking-tighter">Create Your Own Anime Art</h1>
        <p className="text-zinc-500 text-lg font-medium">
          Describe your vision and let our AI bring it to life in stunning anime style.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-12 items-start">
        <div className="space-y-8">
          <div className="relative group">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe your anime character or scene... (e.g., 'A futuristic samurai in a neon-lit Tokyo street')"
              className="w-full bg-zinc-900/50 backdrop-blur-md border-2 border-white/5 focus:border-red-600/50 outline-none rounded-3xl p-8 text-xl font-medium transition-all shadow-2xl h-64 resize-none"
            />
            <button
              onClick={handleGenerate}
              disabled={loading || !prompt.trim()}
              className="absolute bottom-6 right-6 bg-red-600 hover:bg-red-700 text-white px-8 py-4 rounded-full font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-xl shadow-red-600/20"
            >
              {loading ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  Generate
                </>
              )}
            </button>
          </div>

          <div className="space-y-4">
            <h3 className="font-bold text-zinc-400 uppercase tracking-widest text-xs">Try these prompts:</h3>
            <div className="flex flex-wrap gap-2">
              {[
                "Cyberpunk girl with glowing blue eyes",
                "Peaceful mountain temple at sunset",
                "Magical school library with floating books",
                "Mecha robot in a desert storm",
              ].map((p) => (
                <button
                  key={p}
                  onClick={() => setPrompt(p)}
                  className="bg-zinc-900 hover:bg-zinc-800 px-4 py-2 rounded-full text-xs font-bold border border-white/5 transition-colors"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="relative aspect-square bg-zinc-900 rounded-3xl overflow-hidden border border-white/5 shadow-2xl group">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-20 space-y-4"
              >
                <Loader2 className="w-16 h-16 text-red-600 animate-spin" />
                <p className="text-xl font-bold tracking-tighter animate-pulse">GENERATING ART...</p>
              </motion.div>
            ) : error ? (
              <motion.div
                key="error"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-20 p-8 text-center space-y-4"
              >
                <AlertCircle className="w-16 h-16 text-red-600" />
                <p className="text-zinc-400 font-medium">{error}</p>
              </motion.div>
            ) : image ? (
              <motion.div
                key="image"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full h-full relative"
              >
                <img src={image} alt="Generated Art" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <button
                    onClick={handleDownload}
                    className="bg-white text-black px-8 py-4 rounded-full font-bold flex items-center gap-2 hover:scale-105 transition-transform"
                  >
                    <Download className="w-5 h-5" />
                    Download Image
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="placeholder"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="w-full h-full flex flex-col items-center justify-center text-zinc-600 space-y-4"
              >
                <ImageIcon className="w-24 h-24" />
                <p className="font-bold uppercase tracking-widest text-sm">Your creation will appear here</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
