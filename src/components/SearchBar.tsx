import React, { useState, useEffect, useRef } from 'react';
import { Search, Clock, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SearchBarProps {
  onSearch: (city: string) => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({ onSearch }) => {
  const [query, setQuery] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('weather_search_history');
    if (saved) {
      setHistory(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowHistory(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const saveToHistory = (city: string) => {
    const newHistory = [city, ...history.filter(h => h.toLowerCase() !== city.toLowerCase())].slice(0, 5);
    setHistory(newHistory);
    localStorage.setItem('weather_search_history', JSON.stringify(newHistory));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
      saveToHistory(query.trim());
      setQuery('');
      setShowHistory(false);
    }
  };

  const handleHistoryClick = (city: string) => {
    onSearch(city);
    saveToHistory(city);
    setShowHistory(false);
  };

  const removeHistoryItem = (e: React.MouseEvent, city: string) => {
    e.stopPropagation();
    const newHistory = history.filter(h => h !== city);
    setHistory(newHistory);
    localStorage.setItem('weather_search_history', JSON.stringify(newHistory));
  };

  return (
    <div ref={containerRef} className="relative z-[2000]">
      <form onSubmit={handleSubmit} className="relative">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setShowHistory(true)}
          placeholder="Search for a city..."
          className="w-full bg-white/10 backdrop-blur-md border border-white/10 rounded-full py-4 px-14 shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-white placeholder-white/40 transition-all"
        />
        <Search className="absolute left-5 top-1/2 transform -translate-y-1/2 text-white/50 w-5 h-5" />
      </form>

      <AnimatePresence>
        {showHistory && history.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full left-0 right-0 mt-2 bg-[#1E293B]/90 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-2xl"
          >
            <div className="p-2">
              <div className="text-xs font-medium text-white/40 px-3 py-2 uppercase tracking-wider">Recent Searches</div>
              {history.map((city, index) => (
                <div
                  key={index}
                  onClick={() => handleHistoryClick(city)}
                  className="flex items-center justify-between px-3 py-3 hover:bg-white/5 rounded-xl cursor-pointer group transition-colors"
                >
                  <div className="flex items-center text-white/80">
                    <Clock className="w-4 h-4 mr-3 text-white/40" />
                    <span className="capitalize">{city}</span>
                  </div>
                  <button
                    onClick={(e) => removeHistoryItem(e, city)}
                    className="p-1 hover:bg-white/10 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-3 h-3 text-white/40" />
                  </button>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
