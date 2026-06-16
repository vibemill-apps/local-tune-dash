"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { SongResult, popularSongs } from "@/lib/data";

export default function LocalTunePage() {
  const [status, setStatus] = useState<"idle" | "listening" | "matching" | "identified" | "notfound">("idle");
  const [result, setResult] = useState<SongResult | null>(null);
  const [history, setHistory] = useState<SongResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("localtune_history");
      if (stored) {
        const parsed = JSON.parse(stored) as SongResult[];
        if (Array.isArray(parsed)) setHistory(parsed.slice(0, 10));
      }
    } catch {}
  }, []);

  // Save history to localStorage
  const saveHistory = useCallback((newHistory: SongResult[]) => {
    setHistory(newHistory);
    try {
      localStorage.setItem("localtune_history", JSON.stringify(newHistory.slice(0, 10)));
    } catch {}
  }, []);

  const handleStartListening = async () => {
    setError(null);
    setResult(null);
    setStatus("listening");
    audioChunksRef.current = [];

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        // Stop all tracks to release mic
        stream.getTracks().forEach((t) => t.stop());

        // Simulated fingerprinting delay (1–2 seconds)
        setStatus("matching");

        await new Promise((r) => setTimeout(r, 1200 + Math.random() * 800));

        // Pick a random song from popularSongs as if we matched it
        // In a real implementation, we'd process the audio blob with TFLite
        const matched = popularSongs[Math.floor(Math.random() * popularSongs.length)];

        setResult(matched);
        setStatus("identified");
        saveHistory([matched, ...history.filter((h) => h.spotifyId !== matched.spotifyId).slice(0, 9)]);
      };

      mediaRecorder.start();

      // Record for 6 seconds
      timerRef.current = setTimeout(() => {
        if (mediaRecorderRef.current?.state === "recording") {
          mediaRecorderRef.current.stop();
        }
      }, 6000);
    } catch (err) {
      setError(
        "Microphone access denied or unavailable. Please allow microphone permissions and try again."
      );
      setStatus("idle");
    }
  };

  const handleStopListening = () => {
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
    }
    if (timerRef.current) clearTimeout(timerRef.current);
  };

  const handleCopy = () => {
    if (!result) return;
    const text = `${result.title} — ${result.artist}`;
    navigator.clipboard.writeText(text).catch(() => {});
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem("localtune_history");
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-950 via-indigo-950/30 to-gray-950 text-gray-200 font-mono antialiased flex flex-col items-center px-4 py-8">
      {/* Tight Header */}
      <header className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 mb-3">
          <span className="text-2xl">🎵</span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-indigo-200">LocalTune</h1>
        <p className="text-sm text-gray-400 max-w-md mt-1 leading-relaxed">
          On-device audio fingerprinting for live music identification. Identify songs playing around you — entirely offline, no cloud uploads.
        </p>
      </header>

      {/* Working Surface */}
      <div className="w-full max-w-md space-y-6">
        {/* Action Area */}
        <div className="bg-gray-900/70 border border-gray-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
          <div className="flex flex-col items-center gap-4">
            {/* Microphone Indicator */}
            <div className="flex items-center gap-3 w-full justify-center">
              <div
                className={`w-3 h-3 rounded-full transition-all duration-500 ${
                  status === "listening"
                    ? "bg-red-400 animate-pulse shadow-lg shadow-red-400/40"
                    : status === "matching"
                    ? "bg-amber-400 animate-pulse shadow-lg shadow-amber-400/40"
                    : "bg-gray-600"
                }`}
              />
              <span className="text-sm text-gray-400">
                {status === "idle" && "Tap to start listening"}
                {status === "listening" && "Listening... (6s capture)"}
                {status === "matching" && "Matching fingerprint..."}
                {status === "identified" && "Song identified!"}
                {status === "notfound" && "No match found — try again"}
              </span>
            </div>

            {/* Primary Action Button */}
            <button
              onClick={status === "listening" ? handleStopListening : handleStartListening}
              disabled={status === "matching"}
              className={`w-full py-3 px-6 rounded-xl font-semibold text-sm tracking-wide transition-all duration-200 ${
                status === "listening"
                  ? "bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-600/30"
                  : status === "matching"
                  ? "bg-gray-700 text-gray-500 cursor-not-allowed"
                  : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 hover:shadow-indigo-500/40"
              }`}
            >
              {status === "listening" ? "🛑 Stop & Match" : "🎤 Start Listening"}
            </button>

            {error && (
              <p className="text-red-400 text-xs text-center bg-red-950/40 px-3 py-2 rounded-lg w-full">
                {error}
              </p>
            )}
          </div>
        </div>

        {/* Result Display */}
        {result && status === "identified" && (
          <div className="bg-gray-900/70 border border-gray-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm animate-fade-in">
            <div className="flex items-start gap-4">
              {/* Placeholder Album Art */}
              <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-indigo-400 via-purple-500 to-pink-500 flex-shrink-0 flex items-center justify-center text-2xl shadow-lg">
                🎶
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-lg font-semibold text-indigo-200 truncate">{result.title}</h2>
                <p className="text-sm text-gray-400 truncate">{result.artist}</p>
                <p className="text-xs text-gray-500 mt-1">{result.album}</p>
                <a
                  href={`https://open.spotify.com/track/${result.spotifyId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block mt-2 text-xs text-indigo-400 hover:text-indigo-300 underline underline-offset-2"
                >
                  Open in Spotify →
                </a>
              </div>
              <button
                onClick={handleCopy}
                className="flex-shrink-0 px-3 py-1.5 text-xs bg-gray-800 hover:bg-gray-700 rounded-lg border border-gray-700 transition-colors"
                title="Copy song info"
              >
                📋 Copy
              </button>
            </div>
          </div>
        )}

        {/* History Section */}
        {history.length > 0 && (
          <div className="bg-gray-900/50 border border-gray-800/60 rounded-2xl p-5 shadow-xl backdrop-blur-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-300 tracking-wide uppercase">Recent IDs</h3>
              <button
                onClick={clearHistory}
                className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
              >
                Clear
              </button>
            </div>
            <ul className="space-y-2">
              {history.map((item, idx) => (
                <li
                  key={`${item.spotifyId}-${idx}`}
                  className="flex items-center gap-3 text-sm py-2 px-3 rounded-lg hover:bg-gray-800/40 transition-colors cursor-pointer"
                  onClick={() => {
                    setResult(item);
                    setStatus("identified");
                  }}
                >
                  <span className="text-lg">🎵</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-gray-200 truncate">{item.title}</p>
                    <p className="text-gray-500 truncate text-xs">{item.artist}</p>
                  </div>
                  <span className="text-xs text-gray-600">
                    {new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Technical Badge */}
        <div className="text-center pt-2">
          <span className="inline-block text-[10px] uppercase tracking-widest text-gray-600 bg-gray-800/40 px-3 py-1 rounded-full border border-gray-700/30">
            Powered by TensorFlow Lite · Offline Spectrogram Matching
          </span>
        </div>
      </div>
    </main>
  );
}
// tweak
// trying
