import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { signInWithGoogle } from "../lib/firebase";
import { LogIn, PlayCircle, ShieldCheck, Zap, Globe } from "lucide-react";
import { motion } from "motion/react";

export default function Auth() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      await signInWithGoogle();
      navigate("/");
    } catch (err: any) {
      console.error("Login error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[80vh] px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-zinc-900/50 backdrop-blur-2xl p-12 rounded-3xl border border-white/10 shadow-2xl space-y-12 text-center"
      >
        <div className="space-y-4">
          <div className="flex justify-center">
            <PlayCircle className="w-20 h-20 text-red-600 drop-shadow-2xl" />
          </div>
          <h1 className="text-4xl font-black tracking-tighter">Welcome to ANIRAIL</h1>
          <p className="text-zinc-500 font-medium">Your ultimate destination for high-quality anime streaming.</p>
        </div>

        <div className="grid grid-cols-3 gap-4 text-xs font-bold text-zinc-500 uppercase tracking-widest">
          <div className="flex flex-col items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-red-600" />
            Secure
          </div>
          <div className="flex flex-col items-center gap-2">
            <Zap className="w-6 h-6 text-red-600" />
            Fast
          </div>
          <div className="flex flex-col items-center gap-2">
            <Globe className="w-6 h-6 text-red-600" />
            Global
          </div>
        </div>

        <div className="space-y-4">
          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 bg-white text-black hover:bg-zinc-200 px-8 py-4 rounded-full font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-white/5"
          >
            {loading ? (
              <div className="w-6 h-6 border-2 border-black border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <img
                  src="https://www.gstatic.com/firebase/builtins/external/google_logo.svg"
                  alt="Google"
                  className="w-6 h-6"
                />
                Continue with Google
              </>
            )}
          </button>
          {error && <p className="text-red-500 text-sm font-medium">{error}</p>}
        </div>

        <p className="text-xs text-zinc-600 font-medium">
          By continuing, you agree to our Terms of Service and Privacy Policy.
        </p>
      </motion.div>
    </div>
  );
}
