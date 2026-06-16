import React, { useState } from "react";
import { CHARACTERS, COURSES, TEAMS, Character } from "../data/initialDData";
import { User, ShieldAlert, Sparkles, MapPin, Users, Compass, Milestone, Settings } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function CharactersPage({
  initialId,
  onSelectTeam
}: {
  initialId: string | null;
  onSelectTeam: (id: string) => void;
}) {
  const [selectedCharId, setSelectedCharId] = useState<string>(initialId || "takumi");
  const [filterCourse, setFilterCourse] = useState<string>("all");

  const activeChar = CHARACTERS.find((c) => c.id === selectedCharId) || CHARACTERS[0];

  // Helper to resolve team details
  const getTeamName = (teamId: string) => {
    const t = TEAMS.find((team) => team.id === teamId);
    return t ? t.nameUk : "Вільний гонщик";
  };

  // Helper to resolve course details
  const getCourseName = (courseId: string) => {
    const c = COURSES.find((course) => course.id === courseId);
    return c ? c.nameUk.split(" (")[0] : "Невідомий перевал";
  };

  // Filter list
  const filteredCharacters = filterCourse === "all"
    ? CHARACTERS
    : CHARACTERS.filter((c) => c.homeCourseId === filterCourse);

  return (
    <div className="space-y-6">
      {/* Intro Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#1a1a1a] pb-6">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-tight text-white flex items-center gap-2">
            <User className="text-[#ff3e3e] w-8 h-8" /> Персонажі & Специфікації Машин
          </h1>
          <p className="text-xs text-zinc-400 mt-2 max-w-xl font-sans">
            Дізнайтеся детальну автобіографію, модифікації машин, об'єми двигунів і унікальні стилі дрифту кожного легендарного стрітрейсера.
          </p>
        </div>
        <div className="font-mono text-[10px] tracking-widest text-[#ff3e3e] bg-[#0a0a0a] border border-[#222] px-3 py-2 rounded-lg shrink-0">
          ⚙️ Drivers & Vehicles Technical Spec Sheet
        </div>
      </div>

      {/* Filter and Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Side: Category Filter + Grid Selector (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="space-y-2">
            <label className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 block">Фільтр за домашньою трасою</label>
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              <button
                onClick={() => setFilterCourse("all")}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono uppercase shrink-0 border cursor-pointer transition-all ${
                  filterCourse === "all"
                    ? "bg-[#111] border-[#ff3e3e]/30 text-[#ff3e3e] font-bold"
                    : "bg-[#0c0c0c] border-[#1a1a1a] text-zinc-500 hover:text-zinc-300"
                }`}
              >
                Усі
              </button>
              {COURSES.map((course) => (
                <button
                  key={course.id}
                  onClick={() => setFilterCourse(course.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono uppercase shrink-0 border cursor-pointer transition-all ${
                    filterCourse === course.id
                      ? "bg-[#111] border-[#ff3e3e]/30 text-[#ff3e3e] font-bold"
                      : "bg-[#0c0c0c] border-[#1a1a1a] text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  {course.nameEn.replace("Mt. ", "")}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 max-h-[480px] overflow-y-auto pr-1">
            {filteredCharacters.length === 0 ? (
              <div className="text-zinc-600 font-mono text-xs p-8 text-center bg-[#0a0a0a] rounded-xl border border-dashed border-[#1a1a1a]">
                Немає персонажів для цієї траси
              </div>
            ) : (
              filteredCharacters.map((char) => {
                const isSelected = char.id === selectedCharId;
                return (
                  <button
                    key={char.id}
                    onClick={() => setSelectedCharId(char.id)}
                    className={`w-full text-left p-3.5 rounded-xl border flex items-center gap-3.5 transition-all cursor-pointer relative ${
                      isSelected
                        ? "bg-[#0a0a0a] border-[#ff3e3e]/50 shadow-md translate-x-1"
                        : "bg-[#080808]/60 border-[#1a1a1a] hover:border-[#222] hover:bg-[#0c0c0c]"
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full bg-black border border-[#1a1a1a] flex justify-center items-center text-xl shrink-0">
                      {char.avatarUrl}
                    </div>
                    <div className="truncate flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="font-extrabold text-white text-sm truncate">{char.nameUk}</h4>
                      </div>
                      <p className="text-[10px] font-mono text-zinc-500 truncate mt-0.5 uppercase">
                        {char.carName.split(" ").slice(0, 3).join(" ")}
                      </p>
                    </div>
                    {isSelected && (
                      <span className="w-2 h-2 rounded-full bg-[#ff3e3e] shadow-[0_0_8px_rgba(255,62,62,0.8)] shrink-0" />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Side: High-End Interactive Dashboard (8 cols) */}
        <div className="lg:col-span-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeChar.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
              className="bg-[#0a0a0a] rounded-2xl border border-[#1a1a1a] p-6 md:p-8 space-y-8 relative overflow-hidden"
            >
              {/* Top gradient strip */}
              <div className="absolute top-0 inset-x-0 h-[3px] bg-linear-to-r from-[#ff3e3e] via-neutral-200 to-zinc-900" />

              {/* Character Header Info */}
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-[#080808] border border-[#1a1a1a] flex justify-center items-center text-3xl shrink-0 select-none">
                    {activeChar.avatarUrl}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl font-black text-white italic tracking-tight">{activeChar.nameUk}</h2>
                      <span className="text-zinc-600 text-[10px] font-bold font-mono tracking-wider hidden sm:inline">
                        {activeChar.nameJp}
                      </span>
                    </div>
                    <p className="text-[10px] font-mono text-[#ff3e3e] uppercase tracking-widest mt-1">
                      {activeChar.nickname}
                    </p>
                  </div>
                </div>

                {/* Team & Home Course Badges */}
                <div className="flex flex-wrap gap-2 md:self-center">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#0b0b0b] border border-[#222] text-[10px] font-mono text-zinc-300">
                    <MapPin className="w-3.5 h-3.5 text-[#ff3e3e]" /> {getCourseName(activeChar.homeCourseId)}
                  </span>
                  <button
                    onClick={() => onSelectTeam(activeChar.teamId)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#ff3e3e]/10 hover:bg-[#ff3e3e]/20 border border-[#ff3e3e]/20 text-[10px] font-mono text-[#ff3e3e] uppercase cursor-pointer transition-colors"
                  >
                    <Users className="w-3.5 h-3.5" /> {getTeamName(activeChar.teamId)}
                  </button>
                </div>
              </div>

              {/* Bio description */}
              <div className="space-y-2.5">
                <h3 className="text-[10px] uppercase font-mono tracking-widest text-[#222] font-black border-b border-[#1a1a1a] pb-1">Автобіографія персонажа</h3>
                <p className="text-xs text-gray-400 font-sans leading-relaxed">
                  {activeChar.bio}
                </p>
              </div>

              {/* Car Tuning Sheet Widget (The real highlight!) */}
              <div className="border border-[#1a1a1a] bg-[#111] p-5 md:p-6 rounded-2xl relative overflow-hidden space-y-4">
                <div className="absolute top-0 right-0 p-4 opacity-5 text-white pointer-events-none">
                  <Settings className="w-24 h-24 animate-spin" style={{ animationDuration: "12s" }} />
                </div>

                <div className="flex justify-between items-center pb-3 border-b border-[#222]">
                  <span className="font-mono text-xs uppercase tracking-widest text-[#ff3e3e] font-extrabold flex items-center gap-1.5">
                    <Milestone className="w-4 h-4" /> Технічний паспорт машини
                  </span>
                  <span className="text-[8px] font-mono text-zinc-600 font-bold uppercase tracking-widest">SPEC SHEET ver. 86.4</span>
                </div>

                <div className="space-y-1">
                  <span className="text-[9px] font-mono text-zinc-500 uppercase">Модель автомобіля</span>
                  <p className="text-base font-black text-white italic tracking-tight">{activeChar.carName}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-[#222] pt-3 text-xs font-mono">
                  <div className="space-y-0.5">
                    <span className="text-zinc-500 uppercase text-[9px]">Двигун (Engine)</span>
                    <p className="text-[#ff3e3e] font-bold text-[11px]">{activeChar.carSpecs.engine}</p>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-zinc-500 uppercase text-[9px]">Потужність (Power)</span>
                    <p className="text-zinc-200 font-bold text-[11px]">{activeChar.carSpecs.power}</p>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-zinc-500 uppercase text-[9px]">Трансмісія (Drive)</span>
                    <p className="text-zinc-200 font-bold text-[11px]">{activeChar.carSpecs.drivetrain} • {activeChar.carSpecs.color}</p>
                  </div>
                </div>

                <div className="border-t border-[#222] pt-3 space-y-1">
                  <span className="text-[9px] font-mono text-zinc-500 uppercase block mb-1">Специфічні Модифікації / Тюнінг</span>
                  <p className="text-xs text-gray-400 font-sans leading-relaxed">
                    {activeChar.carSpecs.customMods}
                  </p>
                </div>
              </div>

              {/* Racing style and technique details */}
              <div className="p-4 rounded-xl bg-[#ff3e3e]/5 border border-[#ff3e3e]/10 space-y-2">
                <h4 className="text-xs uppercase font-mono tracking-widest text-[#ff3e3e] font-bold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 animate-pulse" /> Стиль їзди та унікальні трюки
                </h4>
                <p className="text-xs text-gray-400 font-sans leading-relaxed">
                  {activeChar.racingStyle}
                </p>
              </div>

            </motion.div>
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
