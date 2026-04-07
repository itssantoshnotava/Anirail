import { Link, useNavigate } from "react-router-dom";
import { User, signOut } from "firebase/auth";
import { auth } from "../lib/firebase";
import { Search, Home, LogIn, LogOut, Image as ImageIcon, PlayCircle } from "lucide-react";
import { motion } from "motion/react";

interface NavbarProps {
  user: User | null;
}

export default function Navbar({ user }: NavbarProps) {
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut(auth);
    navigate("/");
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-md border-b border-white/10 px-4 md:px-8 h-16 flex items-center justify-between">
      <Link to="/" className="flex items-center gap-2 text-2xl font-bold text-red-600 tracking-tighter">
        <PlayCircle className="w-8 h-8" />
        <span>ANIRAIL</span>
      </Link>

      <div className="flex items-center gap-6">
        <Link to="/" className="flex items-center gap-1 hover:text-red-500 transition-colors">
          <Home className="w-5 h-5" />
          <span className="hidden md:inline">Home</span>
        </Link>
        <Link to="/search" className="flex items-center gap-1 hover:text-red-500 transition-colors">
          <Search className="w-5 h-5" />
          <span className="hidden md:inline">Search</span>
        </Link>
        <Link to="/generate" className="flex items-center gap-1 hover:text-red-500 transition-colors">
          <ImageIcon className="w-5 h-5" />
          <span className="hidden md:inline">Generate</span>
        </Link>

        {user ? (
          <div className="flex items-center gap-4">
            <img
              src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}`}
              alt={user.displayName || "User"}
              className="w-8 h-8 rounded-full border border-white/20"
              referrerPolicy="no-referrer"
            />
            <button
              onClick={handleSignOut}
              className="flex items-center gap-1 hover:text-red-500 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span className="hidden md:inline">Sign Out</span>
            </button>
          </div>
        ) : (
          <Link
            to="/auth"
            className="flex items-center gap-1 bg-red-600 hover:bg-red-700 px-4 py-2 rounded-full transition-colors font-medium"
          >
            <LogIn className="w-5 h-5" />
            <span>Login</span>
          </Link>
        )}
      </div>
    </nav>
  );
}
