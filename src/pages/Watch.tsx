import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import ReactPlayer from "react-player";
import Hls from "hls.js";
import { ArrowLeft, Loader2, AlertCircle, Play, Settings, Maximize, Volume2 } from "lucide-react";
import { motion } from "motion/react";

export default function Watch() {
  const { episodeId } = useParams<{ episodeId: string }>();
  const navigate = useNavigate();
  const [stream, setStream] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const fetchStream = async () => {
      if (!episodeId) return;
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`/api/episode/${encodeURIComponent(episodeId)}`);
        if (!response.ok) {
          const err = await response.json();
          throw new Error(err.error || "Failed to fetch stream");
        }
        const data = await response.json();
        setStream(data);
      } catch (err: any) {
        console.error("Stream error:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchStream();
  }, [episodeId]);

  useEffect(() => {
    if (stream?.isM3U8 && videoRef.current) {
      if (Hls.isSupported()) {
        const hls = new Hls({
          xhrSetup: (xhr) => {
            if (stream.headers) {
              Object.entries(stream.headers).forEach(([key, value]) => {
                xhr.setRequestHeader(key, value as string);
              });
            }
          },
        });
        hls.loadSource(stream.url);
        hls.attachMedia(videoRef.current);
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          videoRef.current?.play().catch(() => {});
        });
        return () => hls.destroy();
      } else if (videoRef.current.canPlayType("application/vnd.apple.mpegurl")) {
        videoRef.current.src = stream.url;
      }
    }
  }, [stream]);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 space-y-8">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors group"
      >
        <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
        Back to Details
      </button>

      <div className="relative aspect-video bg-zinc-900 rounded-3xl overflow-hidden shadow-2xl border border-white/5 group">
        {loading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-20 space-y-4">
            <Loader2 className="w-16 h-16 text-red-600 animate-spin" />
            <p className="text-xl font-bold tracking-tighter animate-pulse">FETCHING STREAM...</p>
          </div>
        )}

        {error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-20 p-8 text-center space-y-4">
            <AlertCircle className="w-16 h-16 text-red-600" />
            <div className="space-y-2">
              <h3 className="text-2xl font-bold">Playback Error</h3>
              <p className="text-zinc-400 max-w-md">{error}</p>
            </div>
            <button
              onClick={() => window.location.reload()}
              className="bg-red-600 hover:bg-red-700 px-8 py-3 rounded-full font-bold transition-all"
            >
              Try Again
            </button>
          </div>
        )}

        {stream && (
          <>
            {stream.isM3U8 ? (
              <video
                ref={videoRef}
                controls
                className="w-full h-full"
                poster="https://picsum.photos/seed/anime/1920/1080?blur=10"
              />
            ) : (
              <ReactPlayer
                {...({
                  url: stream.url,
                  controls: true,
                  width: "100%",
                  height: "100%",
                  playing: true,
                } as any)}
              />
            )}
          </>
        )}
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start gap-8">
        <div className="flex-1 space-y-4">
          <h1 className="text-3xl font-black tracking-tighter flex items-center gap-3">
            <Play className="w-8 h-8 text-red-600 fill-red-600" />
            Now Watching: {episodeId?.split("-").join(" ").toUpperCase()}
          </h1>
          <div className="flex flex-wrap gap-4 text-sm font-bold text-zinc-500">
            <div className="flex items-center gap-2 bg-zinc-900 px-4 py-2 rounded-full border border-white/5">
              <Settings className="w-4 h-4" />
              Auto Quality
            </div>
            <div className="flex items-center gap-2 bg-zinc-900 px-4 py-2 rounded-full border border-white/5">
              <Maximize className="w-4 h-4" />
              Full HD
            </div>
            <div className="flex items-center gap-2 bg-zinc-900 px-4 py-2 rounded-full border border-white/5">
              <Volume2 className="w-4 h-4" />
              Stereo
            </div>
          </div>
        </div>

        <div className="w-full md:w-80 bg-zinc-900/50 p-6 rounded-2xl border border-white/5 space-y-4">
          <h3 className="font-bold text-zinc-400 uppercase tracking-widest text-xs">Streaming Info</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-zinc-500">Provider</span>
              <span className="font-medium">Gogoanime</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Format</span>
              <span className="font-medium">{stream?.isM3U8 ? "HLS (.m3u8)" : "MP4"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Status</span>
              <span className="text-green-500 font-bold">Stable</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
