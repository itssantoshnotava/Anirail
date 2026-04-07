import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { getAnimeDetails } from "../services/anilist";
import { getConsumetIdFromCache, saveConsumetIdToCache } from "../lib/firebase";
import { Play, Info, Star, Calendar, Layers, Loader2 } from "lucide-react";
import { motion } from "motion/react";

export default function Details() {
  const { id } = useParams<{ id: string }>();
  const [anime, setAnime] = useState<any>(null);
  const [episodes, setEpisodes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [mappingLoading, setMappingLoading] = useState(false);
  const [consumetId, setConsumetId] = useState<string | null>(null);

  useEffect(() => {
    const fetchDetails = async () => {
      if (!id) return;
      try {
        const data = await getAnimeDetails(parseInt(id));
        setAnime(data.Media);

        // Try to get Consumet ID
        setMappingLoading(true);
        let cId = await getConsumetIdFromCache(id);
        
        if (!cId) {
          // Map ID via backend
          const titles = [
            data.Media.title.romaji,
            data.Media.title.english,
            data.Media.title.native
          ].filter(Boolean);

          const response = await fetch("/api/map", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ titles })
          });

          if (response.ok) {
            const { consumetId: mappedId } = await response.json();
            await saveConsumetIdToCache(id, mappedId);
            cId = mappedId;
          }
        }

        setConsumetId(cId);

        if (cId) {
          const infoRes = await fetch(`/api/info/${cId}`);
          if (infoRes.ok) {
            const info = await infoRes.json();
            setEpisodes(info.episodes || []);
          }
        }
      } catch (error) {
        console.error("Error fetching details:", error);
      } finally {
        setLoading(false);
        setMappingLoading(false);
      }
    };
    fetchDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-12 h-12 text-red-600 animate-spin" />
      </div>
    );
  }

  if (!anime) return <div className="text-center py-20">Anime not found</div>;

  return (
    <div className="space-y-12">
      {/* Banner */}
      <div className="relative h-[40vh] md:h-[60vh] overflow-hidden">
        <img
          src={anime.bannerImage || anime.coverImage.extraLarge}
          alt={anime.title.english || anime.title.romaji}
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 -mt-32 relative z-10 space-y-12">
        <div className="flex flex-col md:flex-row gap-8 items-start">
          <motion.img
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            src={anime.coverImage.extraLarge}
            alt={anime.title.english || anime.title.romaji}
            className="w-64 rounded-2xl shadow-2xl border border-white/10"
            referrerPolicy="no-referrer"
          />
          <div className="flex-1 space-y-6">
            <h1 className="text-4xl md:text-6xl font-black tracking-tighter">
              {anime.title.english || anime.title.romaji}
            </h1>
            <div className="flex flex-wrap gap-4 text-sm font-bold">
              <div className="flex items-center gap-1 text-yellow-400 bg-yellow-400/10 px-3 py-1 rounded-full border border-yellow-400/20">
                <Star className="w-4 h-4 fill-yellow-400" />
                {anime.averageScore / 10}
              </div>
              <div className="flex items-center gap-1 text-blue-400 bg-blue-400/10 px-3 py-1 rounded-full border border-blue-400/20">
                <Calendar className="w-4 h-4" />
                {anime.seasonYear} {anime.season}
              </div>
              <div className="flex items-center gap-1 text-green-400 bg-green-400/10 px-3 py-1 rounded-full border border-green-400/20">
                <Layers className="w-4 h-4" />
                {anime.status}
              </div>
            </div>
            <p
              className="text-zinc-400 text-lg leading-relaxed max-w-4xl"
              dangerouslySetInnerHTML={{ __html: anime.description }}
            />
            <div className="flex flex-wrap gap-2">
              {anime.genres.map((genre: string) => (
                <span
                  key={genre}
                  className="bg-zinc-900 px-4 py-1 rounded-full text-sm font-medium border border-white/5"
                >
                  {genre}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Episodes Section */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <Play className="w-6 h-6 text-red-600 fill-red-600" />
              Episodes
            </h2>
            {mappingLoading && <Loader2 className="w-5 h-5 animate-spin text-zinc-500" />}
          </div>

          {!consumetId && !mappingLoading ? (
            <div className="bg-zinc-900/50 p-8 rounded-2xl text-center border border-white/5">
              <p className="text-zinc-500">Streaming sources not available for this title yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4">
              {episodes.map((ep: any) => (
                <Link
                  key={ep.id}
                  to={`/watch/${ep.id}`}
                  className="group relative aspect-video bg-zinc-900 rounded-lg overflow-hidden border border-white/5 hover:border-red-600/50 transition-all"
                >
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 group-hover:bg-black/20 transition-colors">
                    <span className="text-2xl font-black group-hover:scale-110 transition-transform">
                      {ep.number}
                    </span>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-1 bg-black/60 text-[10px] text-center opacity-0 group-hover:opacity-100 transition-opacity">
                    Episode {ep.number}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Characters */}
        <section className="space-y-6">
          <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Info className="w-6 h-6 text-red-600" />
            Characters
          </h2>
          <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide">
            {anime.characters.nodes.map((char: any) => (
              <div key={char.id} className="flex-shrink-0 w-32 space-y-2">
                <img
                  src={char.image.large}
                  alt={char.name.full}
                  className="w-full aspect-square object-cover rounded-xl border border-white/10"
                  referrerPolicy="no-referrer"
                />
                <p className="text-xs font-medium text-center line-clamp-1">{char.name.full}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
