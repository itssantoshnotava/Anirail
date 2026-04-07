import { useState, useEffect, useCallback } from "react";
import { searchAnime } from "../services/anilist";
import AnimeCard from "../components/AnimeCard";
import { Search as SearchIcon, Loader2 } from "lucide-react";
import { motion } from "motion/react";

export default function Search() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([]);
      return;
    }
    setLoading(true);
    try {
      const data = await searchAnime(searchQuery);
      setResults(data.Page.media);
    } catch (error) {
      console.error("Search error:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      handleSearch(query);
    }, 500);
    return () => clearTimeout(timer);
  }, [query, handleSearch]);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 space-y-12">
      <div className="relative group max-w-2xl mx-auto">
        <SearchIcon className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-zinc-500 group-focus-within:text-red-600 transition-colors" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for anime..."
          className="w-full bg-zinc-900/50 backdrop-blur-md border-2 border-white/5 focus:border-red-600/50 outline-none rounded-full py-5 pl-16 pr-8 text-xl font-medium transition-all shadow-2xl focus:shadow-red-600/10"
        />
        {loading && (
          <Loader2 className="absolute right-6 top-1/2 -translate-y-1/2 w-6 h-6 text-red-600 animate-spin" />
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
        {results.map((anime) => (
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

      {!loading && query && results.length === 0 && (
        <div className="text-center py-20">
          <p className="text-2xl font-bold text-zinc-500">No results found for "{query}"</p>
        </div>
      )}
    </div>
  );
}
