import { Link } from "react-router-dom";
import { Star, PlayCircle } from "lucide-react";
import { motion } from "motion/react";

interface AnimeCardProps {
  id: number;
  title: string;
  image: string;
  score?: number;
  episodes?: number;
}

export default function AnimeCard({ id, title, image, score, episodes }: AnimeCardProps) {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className="relative group overflow-hidden rounded-xl bg-zinc-900 shadow-lg border border-white/5"
    >
      <Link to={`/anime/${id}`} className="block">
        <div className="aspect-[2/3] relative overflow-hidden">
          <img
            src={image}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <PlayCircle className="w-16 h-16 text-red-600 drop-shadow-2xl" />
          </div>
          {score && (
            <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md px-2 py-1 rounded-md flex items-center gap-1 text-xs font-bold text-yellow-400 border border-yellow-400/20">
              <Star className="w-3 h-3 fill-yellow-400" />
              {score / 10}
            </div>
          )}
        </div>
        <div className="p-3">
          <h3 className="font-semibold text-sm line-clamp-2 group-hover:text-red-500 transition-colors">
            {title}
          </h3>
          {episodes && (
            <p className="text-xs text-zinc-500 mt-1">{episodes} Episodes</p>
          )}
        </div>
      </Link>
    </motion.div>
  );
}
