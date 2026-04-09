import { Tv2, Zap } from "lucide-react";

interface HeaderProps {
  totalQuotes: number;
  connected: boolean;
}

export function Header({ totalQuotes, connected }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 flex items-center justify-between px-6 py-4 bg-gray-950/90 backdrop-blur-md border-b border-gray-800">
      {/* Logo */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/30">
          <Tv2 className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-base font-bold text-gray-100 leading-none">AnimeQuotes</h1>
          <p className="text-xs text-gray-500 leading-none mt-0.5">Dashboard</p>
        </div>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-4">
        {/* Total count */}
        <div className="hidden sm:flex items-center gap-1.5 text-sm text-gray-400">
          <span className="font-medium text-gray-200">{totalQuotes}</span>
          <span>quotes</span>
        </div>

        {/* Connection indicator */}
        <div className="flex items-center gap-1.5">
          <div
            className={`w-2 h-2 rounded-full ${
              connected ? "bg-emerald-400 shadow-sm shadow-emerald-400/50" : "bg-red-400"
            }`}
          />
          <span className="text-xs text-gray-500 hidden sm:block">
            {connected ? "Conectado" : "Sin conexión"}
          </span>
        </div>

        {/* Real-time badge */}
        <div className="hidden md:flex items-center gap-1 text-xs text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 rounded-full px-2.5 py-1">
          <Zap className="w-3 h-3" />
          Tiempo real
        </div>
      </div>
    </header>
  );
}
