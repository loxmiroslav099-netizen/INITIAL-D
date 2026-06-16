import React, { useState, useEffect } from "react";
import MainWikiPage from "./components/MainWikiPage";
import CharactersPage from "./components/CharactersPage";
import TeamsPage from "./components/TeamsPage";
import InteractiveMapPage from "./components/InteractiveMapPage";
import DriftSimulatorPage from "./components/DriftSimulatorPage";
import { BookOpen, Users, Compass, User, AlertTriangle, Radio, Flame } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

type Tab = "wiki" | "characters" | "teams" | "map" | "simulator";

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("wiki");
  const [selectedCharacterId, setSelectedCharacterId] = useState<string | null>("takumi");
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>("projectd");

  // State to simulate fluctuating RPM/Speedometer for arcade vibe
  const [mockSpeed, setMockSpeed] = useState<number>(104);
  const [mockRPM, setMockRPM] = useState<number>(8400);

  useEffect(() => {
    const timer = setInterval(() => {
      // Simulate fluctuation of performance dashboard values
      setMockSpeed((prev) => {
        const delta = Math.floor(Math.random() * 9) - 4;
        const newSpeed = prev + delta;
        return newSpeed < 80 ? 80 : newSpeed > 130 ? 130 : newSpeed;
      });
      setMockRPM((prev) => {
        const delta = Math.floor(Math.random() * 401) - 200;
        const newRpm = prev + delta;
        return newRpm < 6000 ? 6000 : newRpm > 9800 ? 9800 : newRpm;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Handler functions for crosslinks
  const handleSelectCharacter = (id: string) => {
    setSelectedCharacterId(id);
    setActiveTab("characters");
  };

  const handleSelectTeam = (id: string) => {
    setSelectedTeamId(id);
    setActiveTab("teams");
  };

  // Helper render view
  const renderTabContent = () => {
    switch (activeTab) {
      case "wiki":
        return (
          <MainWikiPage
            onSelectCharacter={handleSelectCharacter}
            onSelectTeam={handleSelectTeam}
          />
        );
      case "characters":
        return (
          <CharactersPage
            initialId={selectedCharacterId}
            onSelectTeam={handleSelectTeam}
          />
        );
      case "teams":
        return (
          <TeamsPage
            onSelectCharacter={handleSelectCharacter}
            initialTeamId={selectedTeamId}
          />
        );
      case "map":
        return (
          <InteractiveMapPage
            onSelectCharacter={handleSelectCharacter}
            onSelectTeam={handleSelectTeam}
          />
        );
      case "simulator":
        return (
          <DriftSimulatorPage
            onSelectCharacter={handleSelectCharacter}
            onSelectTeam={handleSelectTeam}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#e0e0e0] flex flex-col font-sans selection:bg-[#ff3e3e] selection:text-white pb-12">
      
      {/* Visual Street Header Ribbon / License info */}
      <div className="bg-linear-to-r from-[#ff3e3e] via-red-650 to-zinc-900 h-1 w-full shrink-0" />

      {/* Main Container Wrapper */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 pt-6 flex-1">
        
        {/* Interactive Header Dashboard - Bento Designed */}
        <header className="bg-[#0a0a0a] rounded-2xl border border-[#1a1a1a] p-5 flex flex-col md:flex-row justify-between items-center gap-6 shadow-xl relative overflow-hidden">
          
          {/* Tofu shop classic writing detail & Branding name */}
          <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
            {/* Retro Japanese Car Emblem Badge */}
            <div className="px-4 py-3 bg-white font-black text-black tracking-widest text-sm rounded-lg shadow-md flex flex-col leading-none border-2 border-[#1a1a1a] pr-5 select-none font-mono">
              <span className="text-[9px] uppercase tracking-wide text-zinc-500 mb-0.5">群馬 55</span>
              <span className="text-xl font-bold font-sans italic tracking-tighter text-black">た 13-95</span>
            </div>

            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <span className="text-[10px] bg-[#111] text-gray-400 px-2 py-0.5 rounded border border-[#222] font-mono tracking-widest uppercase">藤原とうふ店 (自家用)</span>
                <span className="bg-[#ff3e3e]/10 text-[#ff3e3e] text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border border-[#ff3e3e]/20 uppercase tracking-wider animate-pulse">
                  ACTiVE
                </span>
              </div>
              <h1 className="text-2xl font-black tracking-tighter text-white uppercase italic">
                INITIAL <span className="text-[#ff3e3e]">D</span> <span className="text-glow-red font-normal text-zinc-400 text-sm italic tracking-normal ml-1">Project D Database</span>
              </h1>
            </div>
          </div>

          {/* Electronic dashboard telemetry (Adds incredible arcade immersive vibe) */}
          <div className="hidden lg:flex items-center gap-6 bg-[#0d0d0d] border border-[#1a1a1a] p-3 rounded-xl text-xs font-mono select-none shrink-0">
            <div className="space-y-1">
              <span className="text-gray-500 uppercase text-[9px] font-bold block">ШВИДКІСТЬ (SPEED)</span>
              <div className="flex items-baseline gap-1 text-white">
                <span className="text-2xl font-extrabold text-[#ff3e3e] text-glow-red">{mockSpeed}</span>
                <span className="text-neutral-500 text-[9px]">км/год</span>
              </div>
            </div>

            <div className="h-8 w-[1px] bg-[#1a1a1a]" />

            <div className="space-y-1">
              <span className="text-gray-500 uppercase text-[9px] font-bold block">ОБЕРТИ (TACHOMETER)</span>
              <div className="flex items-baseline gap-1 text-white">
                <span className={`text-2xl font-extrabold tracking-tighter transition-colors ${mockRPM > 8800 ? 'text-[#ff3e3e] animate-pulse' : 'text-zinc-200'}`}>
                  {mockRPM}
                </span>
                <span className="text-neutral-500 text-[9px]">об/хв</span>
              </div>
            </div>

            <div className="h-8 w-[1px] bg-[#1a1a1a]" />

            {/* Redline warning indicator light */}
            <div className="flex flex-col items-center justify-center gap-1">
              <span className="text-gray-500 uppercase text-[8px] font-bold block">REDLiNE</span>
              <div className={`w-3 h-3 rounded-full border border-black ${mockRPM > 8850 ? 'bg-[#ff3e3e] animate-ping shadow-[0_0_8px_rgba(255,62,62,0.8)]' : 'bg-neutral-800'}`} />
            </div>
          </div>

        </header>

        {/* Dynamic Tab Navigation Bar - Bento Styled */}
        <nav className="flex justify-center bg-[#0a0a0a] p-2 rounded-2xl border border-[#1a1a1a] shadow-lg select-none">
          <div className="grid grid-cols-5 w-full max-w-3xl gap-1">
            
            <button
              onClick={() => setActiveTab("wiki")}
              className={`py-3.5 rounded-xl text-center flex flex-col sm:flex-row items-center justify-center gap-1.5 font-bold transition-all relative border cursor-pointer ${
                activeTab === "wiki"
                  ? "bg-[#ff3e3e]/10 text-white border-[#ff3e3e]/40 border-b-2"
                  : "bg-transparent border-transparent text-gray-500 hover:text-white"
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span className="text-xs sm:text-xs uppercase tracking-widest font-bold">Головна</span>
            </button>

            <button
              onClick={() => setActiveTab("characters")}
              className={`py-3.5 rounded-xl text-center flex flex-col sm:flex-row items-center justify-center gap-1.5 font-bold transition-all relative border cursor-pointer ${
                activeTab === "characters"
                  ? "bg-[#ff3e3e]/10 text-white border-[#ff3e3e]/40 border-b-2"
                  : "bg-transparent border-transparent text-gray-500 hover:text-white"
              }`}
            >
              <User className="w-4 h-4" />
              <span className="text-xs sm:text-xs uppercase tracking-widest font-bold">Персонажі</span>
            </button>

            <button
              onClick={() => setActiveTab("teams")}
              className={`py-3.5 rounded-xl text-center flex flex-col sm:flex-row items-center justify-center gap-1.5 font-bold transition-all relative border cursor-pointer ${
                activeTab === "teams"
                  ? "bg-[#ff3e3e]/10 text-white border-[#ff3e3e]/40 border-b-2"
                  : "bg-transparent border-transparent text-gray-500 hover:text-white"
              }`}
            >
              <Users className="w-4 h-4" />
              <span className="text-xs sm:text-xs uppercase tracking-widest font-bold">Команди</span>
            </button>

            <button
              onClick={() => setActiveTab("map")}
              className={`py-3.5 rounded-xl text-center flex flex-col sm:flex-row items-center justify-center gap-1.5 font-bold transition-all relative border cursor-pointer ${
                activeTab === "map"
                  ? "bg-[#ff3e3e]/10 text-white border-[#ff3e3e]/40 border-b-2"
                  : "bg-transparent border-transparent text-gray-500 hover:text-white"
              }`}
            >
              <Compass className="w-4 h-4" />
              <span className="text-xs sm:text-xs uppercase tracking-widest font-bold">Траси</span>
            </button>

            <button
              onClick={() => setActiveTab("simulator")}
              className={`py-3.5 rounded-xl text-center flex flex-col sm:flex-row items-center justify-center gap-1.5 font-bold transition-all relative border cursor-pointer ${
                activeTab === "simulator"
                  ? "bg-[#ff3e3e]/10 text-white border-[#ff3e3e]/40 border-b-2"
                  : "bg-transparent border-transparent text-gray-500 hover:text-white"
              }`}
            >
              <Flame className="w-4 h-4" />
              <span className="text-xs sm:text-xs uppercase tracking-widest font-bold">Симулятор</span>
            </button>

          </div>
        </nav>

        {/* Interactive Tab View Box with animations */}
        <main className="min-h-[500px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              {renderTabContent()}
            </motion.div>
          </AnimatePresence>
        </main>

      </div>

      {/* Decorative Footer */}
      <footer className="w-full text-center py-8 mt-16 border-t border-[#1a1a1a] bg-[#020202] text-zinc-600 font-mono text-xs space-y-2">
        <p className="uppercase tracking-widest font-black text-gray-500">
          藤原とうふ店 (自家用) • INITIAL D STREET RACiNG DATABASE
        </p>
        <p className="text-[10px] text-gray-600">
          Створено для фанатів аніме. Всі права належать Шуїчі Шіґено, Kodansha & Avex Group. • 2026
        </p>
      </footer>

    </div>
  );
}
