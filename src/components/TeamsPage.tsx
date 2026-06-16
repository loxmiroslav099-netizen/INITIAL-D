import React, { useState } from "react";
import { TEAMS, Team } from "../data/initialDData";
import { Users, Crosshair, MapPin, Award, ShieldAlert, Sparkles, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function TeamsPage({ onSelectCharacter, initialTeamId }: {
  onSelectCharacter: (id: string) => void;
  initialTeamId?: string | null;
}) {
  const [selectedTeamId, setSelectedTeamId] = useState<string>(initialTeamId || "projectd");

  React.useEffect(() => {
    if (initialTeamId) {
      setSelectedTeamId(initialTeamId);
    }
  }, [initialTeamId]);

  const activeTeam = TEAMS.find((t) => t.id === selectedTeamId) || TEAMS[0];

  return (
    <div className="space-y-6">
      {/* Header design */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#1a1a1a] pb-6">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-tight text-white flex items-center gap-2">
            <Users className="text-[#ff3e3e] w-8 h-8" /> Легендарні Команди (Teams)
          </h1>
          <p className="text-xs text-zinc-400 mt-2 max-w-xl font-sans leading-relaxed">
            Вуличний стрітрейсинг у префектурі Гумма та Канто поділений між офіційними та аматорськими угрупованнями, кожне з яких має свій кодекс честі та домінуючий стиль гонок.
          </p>
        </div>
        <div className="font-mono text-[10px] tracking-widest text-[#ff3e3e] uppercase hidden md:block">
          Усього команд: {TEAMS.length}
        </div>
      </div>

      {/* Grid of Team cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Side: Team Selector Nodes (4 cols) */}
        <div className="lg:col-span-4 space-y-3">
          {TEAMS.map((team) => {
            const isSelected = team.id === selectedTeamId;
            return (
              <button
                key={team.id}
                onClick={() => setSelectedTeamId(team.id)}
                className={`w-full text-left p-4 rounded-xl border transition-all duration-300 flex items-center gap-4 relative overflow-hidden group cursor-pointer ${
                  isSelected
                    ? "bg-[#0a0a0a] border-[#ff3e3e]/50 shadow-lg"
                    : "bg-[#080808]/60 border-[#1a1a1a] hover:border-[#222] hover:bg-[#0c0c0c]"
                }`}
              >
                {/* Visual colored pill indicator */}
                <div className={`absolute top-0 bottom-0 left-0 w-[4px] bg-gradient-to-b ${team.colorScheme}`} />

                {/* Team stylized logo badge */}
                <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${team.colorScheme} flex justify-center items-center font-black text-xl text-white italic tracking-tighter shrink-0 select-none shadow-md group-hover:scale-105 transition-transform duration-300`}>
                  {team.iconText}
                </div>

                <div className="truncate flex-1">
                  <h3 className="font-extrabold text-white text-base tracking-tight truncate group-hover:text-[#ff3e3e] transition-colors">
                    {team.nameUk}
                  </h3>
                  <p className="text-[10px] font-mono text-zinc-500 truncate mt-0.5 uppercase">
                    {team.nameEn} • {team.leader}
                  </p>
                </div>
                <ChevronRight className={`w-4 h-4 text-zinc-650 transition-transform ${isSelected ? "text-[#ff3e3e] translate-x-1" : "group-hover:translate-x-0.5"}`} />
              </button>
            );
          })}
        </div>

        {/* Right Side: Detailed Dashboard Card (8 cols) */}
        <div className="lg:col-span-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTeam.id}
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              transition={{ duration: 0.2 }}
              className="bg-[#0a0a0a] rounded-2xl border border-[#1a1a1a] p-6 md:p-8 space-y-8 overflow-hidden relative"
            >
              {/* Giant background faded initial */}
              <div className="absolute top-0 right-0 -mr-16 -mt-16 text-[18vw] font-black italic select-none text-zinc-950 pointer-events-none line-height-none font-sans">
                {activeTeam.iconText}
              </div>

              {/* Header Title with Custom Team Color Background Banner */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <span className={`px-3 py-1 bg-gradient-to-r ${activeTeam.colorScheme} text-white font-black italic rounded text-xs select-none shadow-sm`}>
                    TEAM {activeTeam.iconText}
                  </span>
                  <span className="font-mono text-[9px] text-zinc-500 uppercase tracking-widest">{activeTeam.nameEn}</span>
                </div>
                <h2 className="text-2xl font-black text-white italic tracking-tight">{activeTeam.nameUk}</h2>
              </div>

              {/* Key Quick Stats */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-[#0d0d0d] border border-[#1a1a1a] space-y-2">
                  <div className="flex items-center gap-2 text-zinc-500 text-[10px] font-mono uppercase tracking-widest font-bold">
                    <Award className="w-4 h-4 text-[#ff3e3e]" /> Лідер Команди
                  </div>
                  <p className="text-base font-extrabold text-white">{activeTeam.leader}</p>
                </div>

                <div className="p-4 rounded-xl bg-[#0d0d0d] border border-[#1a1a1a] space-y-2">
                  <div className="flex items-center gap-2 text-zinc-500 text-[10px] font-mono uppercase tracking-widest font-bold">
                    <MapPin className="w-4 h-4 text-[#ff3e3e]" /> Домашній Перевал (Touge)
                  </div>
                  <p className="text-base font-extrabold text-white">{activeTeam.homeCourse}</p>
                </div>
              </div>

              {/* Detailed Description */}
              <div className="space-y-3">
                <h3 className="text-[10px] uppercase font-mono tracking-widest text-[#222] font-black border-b border-[#1a1a1a] pb-1">Про коаліцію гонщиків</h3>
                <p className="text-xs text-gray-400 font-sans leading-relaxed">
                  {activeTeam.description}
                </p>
              </div>

              {/* Team Philosophy */}
              <div className="p-4 rounded-xl bg-[#ff3e3e]/5 border border-[#ff3e3e]/10 space-y-2 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-3 text-[#ff3e3e]/5">
                  <Crosshair className="w-12 h-12" />
                </div>
                <h4 className="text-xs uppercase font-mono tracking-widest text-[#ff3e3e] flex items-center gap-1.5 font-bold">
                  <Sparkles className="w-3.5 h-3.5" /> Філософія та Тактика Перегонів
                </h4>
                <p className="text-xs text-gray-400 font-sans leading-relaxed relative z-10 font-medium">
                  {activeTeam.philosophy}
                </p>
              </div>

              {/* Roster & Members */}
              <div className="space-y-4">
                <h3 className="text-[10px] uppercase font-mono tracking-widest text-zinc-500 font-bold border-b border-[#1a1a1a] pb-1">Учасники команди</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {activeTeam.members.map((member, idx) => {
                    // Try to match with our CHARACTERS list to make interactive links!
                    const matchedChar = [
                      { sub: "Такумі", id: "takumi" },
                      { sub: "Рьоске", id: "ryosuke" },
                      { sub: "Кейске", id: "keisuke" },
                      { sub: "Бунта", id: "bunta" },
                      { sub: "Наказато", id: "nakazato" },
                      { sub: "Шінго", id: "shingo" },
                      { sub: "Мако", id: "mako" },
                      { sub: "Ватару", id: "wataru" },
                      { sub: "Кьоко", id: "kyoko" },
                      { sub: "Томоюкі", id: "tomoyuki" },
                      { sub: "Го", id: "go" },
                      { sub: "Шінджі", id: "shinji" },
                    ].find((item) => member.includes(item.sub));

                    return (
                      <div
                        key={idx}
                        className={`p-3 rounded-lg border flex items-center justify-between text-xs font-sans ${
                          matchedChar
                            ? "bg-[#111] border-[#1a1a1a] hover:border-[#ff3e3e]/40 cursor-pointer text-[#ff3e3e] font-bold transition-all hover:-translate-y-[1px]"
                            : "bg-[#0d0d0d]/30 border-transparent text-gray-500 font-medium"
                        }`}
                        onClick={() => {
                          if (matchedChar) {
                            onSelectCharacter(matchedChar.id);
                          }
                        }}
                      >
                        <span className="truncate">{member}</span>
                        {matchedChar && (
                          <span className="text-[8px] font-black uppercase font-mono bg-[#ff3e3e]/10 text-[#ff3e3e] px-1.5 py-0.5 rounded border border-[#ff3e3e]/20 shrink-0 ml-1">
                            ПРОФІЛЬ
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

            </motion.div>
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
