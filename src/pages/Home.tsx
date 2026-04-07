import { useState, useEffect } from "react";
import { getTrendingAnime } from "../services/anilist";
import AnimeCard from "../components/AnimeCard";
import { motion } from "motion/react";
import { TrendingUp, PlayCircle } from "lucide-react";
import { Link } from "react-router-dom";

export default function Home() {
  const [trending, setTrending] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTrending = async () => {
      try {
        const data = await getTrendingAnime();
        setTrending(data.Page.media);
      } catch (error) {
        console.error("Error fetching trending anime:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchTrending();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const heroAnime = trending[0];

  return (
    <div className="space-y-12 px-4 md:px-8">
      {/* Hero Section */}
      {heroAnime && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative h-[60vh] md:h-[80vh] rounded-3xl overflow-hidden group"
        >
          <img
            src={heroAnime.bannerImage || heroAnime.coverImage.extraLarge}
            alt={heroAnime.title.english || heroAnime.title.romaji}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
          <div className="absolute bottom-0 left-0 p-8 md:p-16 space-y-4 max-w-3xl">
            <motion.h1
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="text-4xl md:text-7xl font-black tracking-tighter text-white drop-shadow-2xl"
            >
              {heroAnime.title.english || heroAnime.title.romaji}
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="text-zinc-300 text-sm md:text-lg line-clamp-3 drop-shadow-md"
              dangerouslySetInnerHTML={{ __html: heroAnime.description }}
            />
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex items-center gap-4 pt-4"
            >
              <Link
                to={`/anime/${heroAnime.id}`}
                className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-8 py-4 rounded-full font-bold transition-all hover:scale-105 shadow-xl shadow-red-600/20"
              >
                <PlayCircle className="w-6 h-6" />
                Watch Now
              </Link>
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-6 py-4 rounded-full font-bold border border-white/10">
                {heroAnime.averageScore / 10} / 10
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}

      {/* Trending Section */}
      <section className="space-y-6">
        <div className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <TrendingUp className="w-8 h-8 text-red-600" />
          <h2>Trending Now</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
          {trending.slice(1).map((anime) => (
            <AnimeCard
              key={anime.id}
              id={anime.id}
              title={anime.title.english || anime.title.romaji}
              image={anime.coverImage.large}
              score={anime.averageScore}
              episodes={anime.episodes}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
