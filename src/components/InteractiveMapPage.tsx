import React, { useState } from "react";
import { COURSES, CHARACTERS, TEAMS, Course } from "../data/initialDData";
import { Map, Flag, Compass, Sparkles, TrendingDown, Star, Milestone, RefreshCw, Layers } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function InteractiveMapPage({
  onSelectCharacter,
  onSelectTeam
}: {
  onSelectCharacter: (id: string) => void;
  onSelectTeam: (id: string) => void;
}) {
  const [selectedCourseId, setSelectedCourseId] = useState<string>("akina");

  const activeCourse = COURSES.find((c) => c.id === selectedCourseId) || COURSES[0];

  // Helper to find associated local legends/characters
  const getLocalsForCourse = (courseId: string) => {
    return CHARACTERS.filter((char) => char.homeCourseId === courseId);
  };

  // Helper to find associated teams
  const getTeamsForCourse = (courseId: string) => {
    return TEAMS.filter((team) => team.homeCourse.toLowerCase().includes(activeCourse.nameEn.toLowerCase()) || 
                                  team.homeCourse.toLowerCase().includes(activeCourse.nameUk.toLowerCase()) ||
                                  team.id === "projectd" && courseId === "akina" // fallback link for Takumi
    );
  };

  const localDrivers = getLocalsForCourse(activeCourse.id);
  const localTeams = getTeamsForCourse(activeCourse.id);

  return (
    <div className="space-y-6">
      {/* Intro Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#1a1a1a] pb-6">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-tight text-white flex items-center gap-2">
            <Map className="text-[#ff3e3e] w-8 h-8" /> Траси та Інтерактивна Карта (Touge Passes)
          </h1>
          <p className="text-xs text-zinc-400 mt-2 max-w-xl font-sans leading-relaxed">
            Перевали префектури Гумма — легендарні гірські дороги (touges) з численними небезпечними поворотами типу шпилька, де зароджується досконалий дрифт і проходять нічні баталії.
          </p>
        </div>
        <div className="font-mono text-[10px] tracking-widest text-[#ff3e3e] bg-[#0a0a0a] border border-[#222] px-3 py-2 rounded-lg shrink-0">
          📍 TOUGE MAP: SECTOR KANTO
        </div>
      </div>

      {/* Grid: Map + Side Details Dashboard */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        
        {/* Left Hand: Interactive Map Layout (7 cols) */}
        <div className="xl:col-span-7 bg-[#0a0a0a] rounded-2xl border border-[#1a1a1a] p-6 flex flex-col space-y-4">
          <div className="flex justify-between items-center bg-[#0d0d0d] p-3 rounded-xl border border-[#1a1a1a] flex-wrap gap-2 text-xs">
            <span className="font-mono text-zinc-400 uppercase tracking-widest text-[10px] flex items-center gap-2 font-bold">
              <Compass className="text-[#ff3e3e] animate-spin w-4 h-4" style={{ animationDuration: "14s" }} /> Радарна Карта Перевалів Канто
            </span>
            <span className="text-zinc-600 font-mono text-[9px] font-bold">ОБЕРІТЬ ТРАСУ НА КАРТІ ДЛЯ ПЕРЕГЛЯДУ</span>
          </div>

          {/* Sizing box containing absolute layout of map nodes */}
          <div className="relative w-full aspect-[4/3] bg-black rounded-xl border border-[#1a1a1a] overflow-hidden min-h-[300px] md:min-h-[400px]">
            {/* Background topographic mesh simulation or grid lines */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#111_1px,transparent_1px),linear-gradient(to_bottom,#111_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_75%,transparent_100%)] opacity-35 pointer-events-none" />

            {/* Custom stylized vector routes connecting cities/passes */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
              {/* Usui (12, 52) to Myogi (18, 62) */}
              <line x1="12" y1="52" x2="18" y2="62" stroke="#ff3e3e" strokeWidth="0.4" strokeDasharray="1 2" className="opacity-40" />
              {/* Myogi (18, 62) to Akina (30, 45) */}
              <line x1="18" y1="62" x2="30" y2="45" stroke="#ff3e3e" strokeWidth="0.4" strokeDasharray="1 2" className="opacity-40" />
              {/* Usui (12, 52) to Akina (30, 45) */}
              <line x1="12" y1="52" x2="30" y2="45" stroke="#ff3e3e" strokeWidth="0.4" strokeDasharray="1 2" className="opacity-30" />
              {/* Akina (30, 45) to Akagi (50, 38) */}
              <line x1="30" y1="45" x2="50" y2="38" stroke="#ff3e3e" strokeWidth="0.4" strokeDasharray="1 2" className="opacity-40" />
              {/* Akina (30, 45) to Sadamine (34, 72) */}
              <line x1="30" y1="45" x2="34" y2="72" stroke="#ff3e3e" strokeWidth="0.4" strokeDasharray="1 2" className="opacity-40" />
              {/* Sadamine (34, 72) to Shomaru (42, 82) */}
              <line x1="34" y1="72" x2="42" y2="82" stroke="#ff3e3e" strokeWidth="0.4" strokeDasharray="1 2" className="opacity-40" />
              {/* Shomaru (42, 82) to Tsubaki Line (25, 95) */}
              <line x1="42" y1="82" x2="25" y2="95" stroke="#ff3e3e" strokeWidth="0.4" strokeDasharray="1 2" className="opacity-30" />
              {/* Akagi (50, 38) to Irohazaka (78, 18) */}
              <line x1="50" y1="38" x2="78" y2="18" stroke="#ff3e3e" strokeWidth="0.4" strokeDasharray="1 2" className="opacity-40" />
              {/* Irohazaka (78, 18) to Happogahara (86, 25) */}
              <line x1="78" y1="18" x2="86" y2="25" stroke="#ff3e3e" strokeWidth="0.4" strokeDasharray="1 2" className="opacity-40" />
            </svg>

            {/* Simulated mountain peaks (Visual elements) */}
            <div className="absolute top-[48%] left-[28%] w-24 h-24 rounded-full bg-[#ff3e3e]/5 blur-2xl pointer-events-none" />
            <div className="absolute top-[35%] left-[50%] w-20 h-20 rounded-full bg-[#ff3e3e]/5 blur-xl pointer-events-none" />
            <div className="absolute top-[18%] left-[80%] w-24 h-24 rounded-full bg-[#ff3e3e]/5 blur-2xl pointer-events-none" />
            <div className="absolute top-[75%] left-[38%] w-20 h-20 rounded-full bg-[#ff3e3e]/5 blur-xl pointer-events-none" />
            <div className="absolute top-[90%] left-[24%] w-22 h-22 rounded-full bg-[#ff3e3e]/5 blur-xl pointer-events-none" />

            {/* Interactive Pass Markers */}
            {COURSES.map((course) => {
              const isSelected = course.id === selectedCourseId;
              return (
                <button
                  key={course.id}
                  onClick={() => setSelectedCourseId(course.id)}
                  style={{ left: `${course.mapCoords.x}%`, top: `${course.mapCoords.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 focus:outline-hidden transition-all duration-300 z-20 group"
                >
                  {/* Flashing Outer Wave */}
                  <span className={`absolute inline-flex h-8 w-8 rounded-full opacity-75 -left-2 -top-2 transition-all ${
                    isSelected ? "animate-ping bg-[#ff3e3e]/40" : "group-hover:animate-ping bg-zinc-650/10"
                  }`} />

                  {/* Pin core */}
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                    isSelected
                      ? "bg-[#ff3e3e] scale-125 border-4 border-black shadow-[0_0_12px_rgba(255,62,62,0.6)]"
                      : "bg-[#111] border-2 border-[#222] group-hover:bg-[#ff3e3e] group-hover:border-black"
                  }`}>
                    <div className="w-1.5 h-1.5 rounded-full bg-white" />
                  </div>

                  {/* Popup Tooltip Label */}
                  <div className={`absolute left-1/2 -translate-x-1/2 -top-9 px-2 py-1 rounded text-[10px] font-mono whitespace-nowrap border uppercase transition-all duration-200 pointer-events-none ${
                    isSelected
                      ? "bg-black text-[#ff3e3e] border-[#ff3e3e]/50 font-bold"
                      : "bg-[#0a0a0a] text-zinc-550 border-[#1a1a1a] group-hover:bg-[#111] group-hover:text-white"
                  }`}>
                    {course.nameUk.split(" (")[0]}
                  </div>
                </button>
              );
            })}

            {/* Compass rose or map metadata decorator */}
            <div className="absolute bottom-4 right-4 bg-zinc-950/95 border border-zinc-900 p-3 rounded-lg flex flex-col space-y-1 font-mono text-[9px] text-zinc-500 z-10">
              <span className="text-zinc-400 uppercase tracking-widest font-bold">Gunma Prefecture Grid</span>
              <span>SCALE: 1:120,000 KM</span>
              <span>SECTOR: MID-KANTO REGION</span>
              <span>WEATHER: DRY/NIGHT-TIMED</span>
            </div>
          </div>

          {/* Quick List under map for smaller screens */}
          <div className="flex flex-wrap gap-2 text-xs">
            {COURSES.map((course) => (
              <button
                key={course.id}
                onClick={() => setSelectedCourseId(course.id)}
                className={`px-3 py-1.5 rounded-lg border font-mono transition-all uppercase cursor-pointer ${
                  course.id === selectedCourseId
                    ? "bg-[#ff3e3e]/10 border-[#ff3e3e]/40 text-[#ff3e3e] font-bold"
                    : "bg-[#0c0c0c] border-[#1a1a1a] text-zinc-550 hover:border-[#222]"
                }`}
              >
                {course.nameEn.replace("Mt. ", "")}
              </button>
            ))}
          </div>
        </div>

        {/* Right Hand: Detailed Pass Dashboard (5 cols) */}
        <div className="xl:col-span-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCourse.id}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="rounded-2xl border border-[#1a1a1a] p-6 space-y-6 bg-[#0a0a0a]"
            >
              {/* Back to Gunma header */}
              <div className="flex justify-between items-center pb-4 border-b border-[#1a1a1a]">
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#ff3e3e] font-bold flex items-center gap-1.5">
                  <Flag className="w-3.5 h-3.5" /> ХАРАКТЕРИСТИКА ТРАСИ
                </span>
                <span className="font-mono text-[10px] text-zinc-500 font-bold uppercase tracking-widest">
                  {activeCourse.nameEn}
                </span>
              </div>

              {/* Title & Difficulty stars */}
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-white tracking-tight italic uppercase">
                  {activeCourse.nameUk}
                </h2>
                <div className="flex items-center gap-1 text-xs">
                  <span className="font-mono text-zinc-500 uppercase text-[10px] mr-2">Складність:</span>
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className={`w-3.5 h-3.5 ${
                        idx < activeCourse.difficulty ? "text-[#ff3e3e] fill-[#ff3e3e]" : "text-zinc-805 fill-zinc-900"
                      }`}
                    />
                  ))}
                  <span className="font-mono text-[10px] text-[#ff3e3e] font-black ml-2">({activeCourse.difficulty}/5)</span>
                </div>
              </div>

              {/* Course technical specs grids */}
              <div className="grid grid-cols-2 gap-3 font-mono text-xs">
                <div className="p-3 bg-[#0c0c0c] rounded-xl border border-[#1a1a1a]">
                  <span className="text-zinc-550 uppercase text-[9px] block mb-1 font-bold">Довжина траси</span>
                  <span className="font-extrabold text-white text-sm">{activeCourse.lengthKm} км</span>
                </div>
                <div className="p-3 bg-[#0c0c0c] rounded-xl border border-[#1a1a1a]">
                  <span className="text-zinc-550 uppercase text-[9px] block mb-1 font-bold">Всього шпильок</span>
                  <span className="font-extrabold text-white text-sm">{activeCourse.hairpins} шпильок</span>
                </div>
              </div>

              {/* Downhill & Uphill Records */}
              <div className="p-4 bg-[#0d0d0d] rounded-xl border border-[#1a1a1a]/80 space-y-3 font-mono text-xs">
                <div className="space-y-1">
                  <span className="text-zinc-400 uppercase text-[9px] flex items-center gap-1.5 font-bold">
                    <TrendingDown className="w-3.5 h-3.5 text-[#ff3e3e]" strokeWidth={3} /> Найшвидший Спуск (Downhill)
                  </span>
                  <p className="text-[#ff3e3e] font-black tracking-wide text-[11px]">{activeCourse.bestDownhill}</p>
                </div>
                <div className="border-t border-[#1a1a1a] pt-2 space-y-1">
                  <span className="text-zinc-400 uppercase text-[9px] flex items-center gap-1.5 font-bold">
                    <Milestone className="w-3.5 h-3.5 text-neutral-400" /> Найшвидший Підйом (Uphill)
                  </span>
                  <p className="text-white font-bold text-[11px]">{activeCourse.bestUphill}</p>
                </div>
              </div>

              {/* Geographic Overview Description */}
              <div className="space-y-2">
                <h4 className="text-[10px] font-mono uppercase tracking-widest text-[#555] font-black border-b border-[#1a1a1a] pb-1">Технічний Опис траси</h4>
                <p className="text-xs text-gray-400 font-sans leading-relaxed">
                  {activeCourse.description}
                </p>
              </div>

              {/* Course Special Tricks / Features */}
              <div className="space-y-3 pt-2">
                <h4 className="text-[10px] font-mono uppercase tracking-widest text-[#555] font-black border-b border-[#1a1a1a] pb-1">Унікальні приколи & тактики</h4>
                <div className="space-y-2">
                  {activeCourse.specialTricks.map((trick, idx) => (
                    <div key={idx} className="flex items-start gap-2 bg-[#0c0c0c]/70 p-2.5 rounded-lg border border-[#1a1a1a]">
                      <div className="bg-[#ff3e3e]/10 text-[#ff3e3e] text-[8px] font-mono px-1.5 py-0.5 rounded border border-[#ff3e3e]/20 shrink-0 mt-0.5 font-bold">
                        ТАКТИКА #{idx + 1}
                      </div>
                      <span className="text-xs text-gray-400 font-sans leading-relaxed">
                        {trick}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Dynamic Linked Locals: Home Drivers in this Pass */}
              {localDrivers.length > 0 && (
                <div className="space-y-3 pt-2">
                  <h4 className="text-[10px] font-mono uppercase tracking-widest text-zinc-550 font-bold border-b border-[#1a1a1a] pb-1">Головний На Цій Карті</h4>
                  <div className="space-y-2">
                    {localDrivers.map((driver) => (
                      <button
                        key={driver.id}
                        onClick={() => onSelectCharacter(driver.id)}
                        className="w-full p-2.5 rounded-xl bg-[#ff3e3e]/5 hover:bg-[#ff3e3e]/10 text-white border border-[#ff3e3e]/20 hover:border-[#ff3e3e]/50 transition-all font-sans text-xs flex justify-between items-center cursor-pointer font-bold group"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-base">{driver.avatarUrl}</span>
                          <span className="group-hover:text-[#ff3e3e] transition-colors uppercase font-black">{driver.nameUk}</span>
                        </div>
                        <span className="font-mono text-[8px] uppercase bg-[#ff3e3e]/10 text-[#ff3e3e] px-2 py-0.5 rounded border border-[#ff3e3e]/30">
                          {driver.nickname.split(" / ")[0]}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

            </motion.div>
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
