import React, { useState, useEffect } from "react";
import { GENERAL_WIKI_INFO, EUROBEAT_TRACKS, EurobeatTrack } from "../data/initialDData";
import { 
  Play, Pause, Disc, Sparkles, Flame, Volume2, ShieldAlert, BadgeInfo, Zap, 
  Trophy, HelpCircle, RotateCcw, ChevronRight, Award, Calendar, BookOpen, Map, Check, ChevronDown, ListFilter, Star, Clock, Compass
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import {
  extraRacingChronology,
  extraCarsComparison,
  extraInterestingFacts,
  extraTopDrivers,
  extraDriftGlossary,
  extraStoryTimeline,
  extraCharacterStats,
  extraStreetRacingHistory,
  extraCourseRecords,
  extraMfGhostDetails
} from "../data/extraWikiData";

// Web Audio synthesizer for genuine high-tempo chiptune Eurobeat arcade beats!
class WebEurobeatSynth {
  private ctx: AudioContext | null = null;
  private isRunning: boolean = false;
  private intervalId: any = null;
  private bpm: number = 158;
  private step: number = 0;
  private trackIndex: number = 0;

  stop() {
    this.isRunning = false;
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  getMelodyNote(trackIndex: number, step: number): number {
    // Frequencies mapping for retro lead key riffs
    // A4=440, B4=494, C5=523, D5=587, E5=659, F#5=740, G5=784, A5=880, B5=988, C6=1047, D6=1175, E6=1318
    const notes_90s = [
      659, 0, 587, 0, 523, 0, 494, 0, // E5, D5, C5, B4
      523, 0, 587, 0, 523, 0, 494, 440, // C5, D5, C5, B4, A4
      659, 659, 0, 587, 659, 0, 784, 0,
      880, 0, 784, 0, 659, 0, 587, 0
    ];
    
    const notes_dejavu = [
      587, 659, 698, 784, 880, 0, 784, 0, // D5, E5, F5, G5, A5, G5
      698, 0, 659, 0, 587, 587, 659, 698,
      587, 587, 659, 698, 880, 880, 784, 0,
      784, 698, 659, 0, 587, 0, 0, 0
    ];
    
    const notes_gas = [
      523, 523, 523, 587, 659, 659, 659, 523, // C5, C5, C5, D5, E5, E5, E5, C5
      587, 587, 587, 494, 523, 0, 0, 0,
      659, 659, 659, 784, 880, 880, 880, 659,
      784, 784, 784, 1047, 880, 0, 0, 0
    ];

    const notes_night = [
      440, 494, 523, 494, 440, 494, 523, 0, // A4, B4, C5, B4, A4, B4, C5
      587, 587, 587, 523, 440, 0, 0, 0,
      440, 494, 523, 494, 440, 494, 523, 0,
      784, 784, 784, 659, 440, 0, 0, 0
    ];

    const notes_heart = [
      523, 0, 587, 0, 659, 0, 784, 0, // C5, D5, E5, G5
      880, 880, 784, 0, 659, 0, 587, 0,
      523, 523, 587, 587, 659, 659, 784, 784,
      880, 0, 0, 0, 0, 0, 0, 0
    ];

    const list = [notes_90s, notes_dejavu, notes_gas, notes_night, notes_heart];
    const currentList = list[trackIndex % list.length];
    return currentList ? currentList[step % currentList.length] : 0;
  }

  getBassNote(trackIndex: number, step: number): number {
    // Progressive bass line in Am (110Hz / 130Hz)
    const stepInBar = step % 8;
    if (stepInBar < 4) return 110; // A2
    if (stepInBar < 6) return 130; // C3
    return 146; // D3
  }

  play(trackIndex: number, bpm: number) {
    this.stop();
    this.trackIndex = trackIndex;
    this.bpm = bpm;
    this.isRunning = true;
    this.step = 0;

    try {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    } catch (e) {
      return;
    }

    // Interval time calculation for 16th notes
    const stepTimeMs = (60 / this.bpm) / 4 * 1000;

    this.intervalId = setInterval(() => {
      this.playStep();
    }, stepTimeMs);
  }

  private playStep() {
    if (!this.ctx || !this.isRunning) return;
    
    const now = this.ctx.currentTime;
    const isQuarter = this.step % 4 === 0;
    const isOffbeat = this.step % 4 === 2;

    // 1. Synth Kick Drum (Heavy base thud)
    if (isQuarter) {
      try {
        const kickOsc = this.ctx.createOscillator();
        const kickGain = this.ctx.createGain();
        kickOsc.frequency.setValueAtTime(130, now);
        kickOsc.frequency.exponentialRampToValueAtTime(0.01, now + 0.12);
        kickGain.gain.setValueAtTime(0.12, now);
        kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

        kickOsc.connect(kickGain);
        kickGain.connect(this.ctx.destination);
        kickOsc.start(now);
        kickOsc.stop(now + 0.13);
      } catch (e) {}
    }

    // 2. White-noise Hi-Hat
    if (isOffbeat) {
      try {
        const bufferSize = this.ctx.sampleRate * 0.045;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        const noiseSource = this.ctx.createBufferSource();
        noiseSource.buffer = buffer;

        const noiseFilter = this.ctx.createBiquadFilter();
        noiseFilter.type = "highpass";
        noiseFilter.frequency.setValueAtTime(8000, now);

        const noiseGain = this.ctx.createGain();
        noiseGain.gain.setValueAtTime(0.02, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

        noiseSource.connect(noiseFilter);
        noiseFilter.connect(noiseGain);
        noiseGain.connect(this.ctx.destination);

        noiseSource.start(now);
        noiseSource.stop(now + 0.05);
      } catch (e) {}
    }

    // 3. Triangle rhythmic deep bassline
    if (this.step % 2 === 0) {
      try {
        const bassFreq = this.getBassNote(this.trackIndex, Math.floor(this.step / 2));
        const bassOsc = this.ctx.createOscillator();
        const bassGain = this.ctx.createGain();

        bassOsc.type = "triangle";
        bassOsc.frequency.setValueAtTime(bassFreq, now);

        bassGain.gain.setValueAtTime(0.08, now);
        bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

        bassOsc.connect(bassGain);
        bassGain.connect(this.ctx.destination);

        bassOsc.start(now);
        bassOsc.stop(now + 0.12);
      } catch (e) {}
    }

    // 4. Synth Sawtooth Brass melody voice
    const leadFreq = this.getMelodyNote(this.trackIndex, this.step);
    if (leadFreq > 0) {
      try {
        const leadOsc = this.ctx.createOscillator();
        const leadGain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        leadOsc.type = "sawtooth";
        leadOsc.frequency.setValueAtTime(leadFreq, now);

        filter.type = "lowpass";
        filter.frequency.setValueAtTime(2200, now);
        filter.frequency.exponentialRampToValueAtTime(900, now + 0.14);

        leadGain.gain.setValueAtTime(0.04, now);
        leadGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

        leadOsc.connect(filter);
        filter.connect(leadGain);
        leadGain.connect(this.ctx.destination);

        leadOsc.start(now);
        leadOsc.stop(now + 0.16);
      } catch (e) {}
    }

    this.step++;
  }
}

const eurobeatSynth = new WebEurobeatSynth();

export default function MainWikiPage({ onSelectCharacter, onSelectTeam }: {
  onSelectCharacter: (id: string) => void;
  onSelectTeam: (id: string) => void;
}) {
  const [activeStage, setActiveStage] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isTapeSpinning, setIsTapeSpinning] = useState(false);
  const [equalizerHeights, setEqualizerHeights] = useState<number[]>([40, 20, 50, 80, 40, 60, 30, 70, 45, 90]);

  const [encyclopediaTab, setEncyclopediaTab] = useState<
    "chronology" | "cars" | "facts" | "drivers" | "glossary" | "timeline" | "stats" | "history" | "records" | "mfghost" | "map"
  >("chronology");
  const [encyclopediaSearch, setEncyclopediaSearch] = useState("");

  // Quiz game mechanics for the Touge Academy
  const [currentQuizIndex, setCurrentQuizIndex] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [quizAnswered, setQuizAnswered] = useState(false);
  const [quizDone, setQuizDone] = useState(false);

  const QUIZ_QUESTIONS = [
    {
      q: "Який секретний предмет допомагав Такумі підтримувати ідеальний баланс машини і дрифтувати плавно?",
      options: [
        "Спеціальні ралійні шини Yokohama",
        "Паперовий стаканчик з водою в підстаканнику AE86",
        "Дорогий спортивний стабілізатор стійкості від TRD",
        "Тяжкий блок сиру тофу на задньому сидінні"
      ],
      correct: 1,
      explanation: "Бунта ставив стаканчик з водою і наказував сину не пролити ні краплі, що змусило хлопця гальмувати, повертати та прискорюватися плавно на супер-високій швидкості!"
    },
    {
      q: "Які максимальні оберти за хвилину видавав новий легендарний гоночний двигун AE86 (форсований TRD 20V Top1)?",
      options: [
        "7,500 об/хв",
        "8,500 об/хв",
        "9,500 об/хв",
        "11,000 об/хв"
      ],
      correct: 3,
      explanation: "Цей гоночний двигун з сухим картером розроблявся для спортивних прототипів та формул і міг легко розкручуватися до шалених 11,000 RPM (об/хв)!"
    },
    {
      q: "Яку унікальну техніку заносу використав Такумі на Акіні, щоб обходити суперників на внутрішньому радіусі?",
      options: [
        "Дрифт по стічній канаві (Gutter Run)",
        "Скандинавський занос (Scandinavian Flick)",
        "Гальмування ручником з розворотом на 360",
        "Дрифт без увімкнених фар (Blind Attack)"
      ],
      correct: 0,
      explanation: "Спеціальний зачіп коліс за внутрішній бетонний жолоб канави утримував машину силою інерції та дозволяв дрифтувати швидше без знесення назовні!"
    },
    {
      q: "Хто є таємничим 'Богом Спуску Акіни' та справжнім колишнім кумиром гонщиків префектури?",
      options: [
        "Рьоске Такахаші",
        "Кейске Такахаші",
        "Бунта Фуджівара",
        "Кенджі"
      ],
      correct: 2,
      explanation: "Бунта, легендарний батько Такумі, з легкістю дрифтує однією рукою, спокійно прикурюючи сигарету під час екстремального спуску."
    },
    {
      q: "Яке прізвисько отримав лідер RedSuns Рьоске Такахаші за свою чистоту, технічність і розважливість?",
      options: [
        "Біла комета Акагі (Akagi's White Comet)",
        "Привид Акіни (Ghost of Akina)",
        "Бог дріфту (Drift King)",
        "Професор швидкісних поворотів"
      ],
      correct: 0,
      explanation: "Його ідеальна біла Mazda FC3S та аналітична непохитність на перевалі Акагі принесли йому всеяпонську славу як 'Білій кометі Акагі'."
    }
  ];

  const playQuizTone = (isCorrect: boolean) => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const now = ctx.currentTime;
      if (isCorrect) {
        [523.25, 659.25, 783.99, 1046.50].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.frequency.setValueAtTime(freq, now + idx * 0.08);
          gain.gain.setValueAtTime(0.04, now + idx * 0.08);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.25);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + idx * 0.08);
          osc.stop(now + idx * 0.08 + 0.3);
        });
      } else {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.linearRampToValueAtTime(100, now + 0.3);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.35);
      }
    } catch(e) {}
  };

  const handleStartQuiz = () => {
    setCurrentQuizIndex(0);
    setQuizScore(0);
    setSelectedOpt(null);
    setQuizAnswered(false);
    setQuizDone(false);
    playQuizTone(true);
  };

  const handleSelectOption = (idx: number) => {
    if (quizAnswered) return;
    setSelectedOpt(idx);
  };

  const handleSubmitAnswer = () => {
    if (selectedOpt === null || quizAnswered || currentQuizIndex === null) return;
    setQuizAnswered(true);
    const isCorrect = selectedOpt === QUIZ_QUESTIONS[currentQuizIndex].correct;
    if (isCorrect) {
      setQuizScore((prev) => prev + 1);
    }
    playQuizTone(isCorrect);
  };

  const handleNextQuestion = () => {
    if (currentQuizIndex === null) return;
    if (currentQuizIndex < QUIZ_QUESTIONS.length - 1) {
      setCurrentQuizIndex((prev) => prev !== null ? prev + 1 : 0);
      setSelectedOpt(null);
      setQuizAnswered(false);
    } else {
      setQuizDone(true);
    }
  };

  const getQuizRank = (score: number) => {
    if (score === 5) return { name: "БОГ СПУСКУ (TOUGE GOD) 👑", color: "text-[#ff3e3e] shadow-[#ff3e3e]/20" };
    if (score >= 4) return { name: "БІЛА КОМЕТА АКАГІ ⚡", color: "text-red-400" };
    if (score >= 2) return { name: "МІСЦЕВИЙ СТРІТРЕЙСЕР 🚗", color: "text-neutral-300" };
    return { name: "КУР'ЄР ТОФУ-ПОЧАТКІВЕЦЬ 📦", color: "text-zinc-500" };
  };

  const currentTrack = EUROBEAT_TRACKS[currentTrackIndex];

  // Synthesizer synchronization
  useEffect(() => {
    if (isPlaying) {
      eurobeatSynth.play(currentTrackIndex, currentTrack.speedBpm);
    } else {
      eurobeatSynth.stop();
    }
    return () => {
      eurobeatSynth.stop();
    };
  }, [isPlaying, currentTrackIndex]);

  // Handle fake audio visualizer effect
  useEffect(() => {
    let interval: any;
    if (isPlaying) {
      interval = setInterval(() => {
        setEqualizerHeights(
          Array.from({ length: 12 }, () => Math.floor(Math.random() * 85) + 15)
        );
      }, 150);
    } else {
      setEqualizerHeights(Array.from({ length: 12 }, () => 10));
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleNextTrack = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % EUROBEAT_TRACKS.length);
    setIsPlaying(true);
  };

  const handlePrevTrack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + EUROBEAT_TRACKS.length) % EUROBEAT_TRACKS.length);
    setIsPlaying(true);
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner Section */}
      <div className="relative overflow-hidden rounded-2xl border border-[#1a1a1a] bg-[#0a0a0a] p-8 md:p-10">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 h-96 w-96 rounded-full bg-[#ff3e3e]/5 blur-3xl animate-pulse" />
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 h-96 w-96 rounded-full bg-[#ff3e3e]/5 blur-3xl" />

        {/* Diagonal stripes / racing look */}
        <div className="absolute inset-0 opacity-2 pointer-events-none">
          <div className="w-[150%] h-[150%] -rotate-12 bg-[repeating-linear-gradient(45deg,transparent,transparent_20px,#fff_20px,#fff_40px)]" />
        </div>

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-[#ff3e3e]/10 text-[#ff3e3e] text-[10px] font-mono tracking-widest uppercase border border-[#ff3e3e]/20">
              <Zap className="w-3.5 h-3.5" /> Легендарне Стрітрейсинг Аніме
            </div>
            <h1 className="text-3xl md:text-5xl tracking-tighter font-black uppercase text-glow-red bg-linear-to-r from-white via-neutral-200 to-gray-400 bg-clip-text text-transparent">
              {GENERAL_WIKI_INFO.title}
            </h1>
            <p className="text-xs md:text-sm text-gray-400 font-sans leading-relaxed">
              {GENERAL_WIKI_INFO.synopsis}
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <div className="bg-[#111] border border-[#222] px-4 py-2 rounded-xl text-xs font-mono text-gray-400">
                <span className="text-[#ff3e3e]">Манга:</span> {GENERAL_WIKI_INFO.yearsActive.split(", ")[0]}
              </div>
              <div className="bg-[#111] border border-[#222] px-4 py-2 rounded-xl text-xs font-mono text-gray-400">
                <span className="text-[#ff3e3e]">Автор:</span> {GENERAL_WIKI_INFO.author}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-center items-center">
            {/* Retro 86 Drift Banner Artwork */}
            <div className="w-full max-w-sm relative group p-1 bg-linear-to-r from-[#ff3e3e] to-zinc-800 rounded-2xl shadow-xl overflow-hidden aspect-video flex flex-col justify-between p-6">
              <div className="absolute inset-0 bg-[#0c0c0c] m-[1px] rounded-[15px] z-0" />
              <div className="relative z-10 flex justify-between items-start">
                <span className="font-mono text-[9px] tracking-widest px-2 py-1 bg-[#ff3e3e]/10 text-[#ff3e3e] rounded border border-[#ff3e3e]/20">
                  群馬 55 • 3-95
                </span>
                <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest">藤原豆腐店</span>
              </div>
              
              <div className="relative z-10 my-4 text-center">
                <p className="text-4xl font-black text-white tracking-tighter uppercase italic select-none">
                  AE86 <span className="text-[#ff3e3e] text-glow-red">DRIFT</span>
                </p>
                <p className="text-[9px] font-mono tracking-widest text-zinc-500 uppercase mt-1">
                  Абсолютний Спуск гори Акіна
                </p>
              </div>

              <div className="relative z-10 flex justify-between items-center text-xs font-mono text-zinc-400">
                <span className="flex items-center gap-1 text-[10px] text-gray-400">
                  <Flame className="w-3.5 h-3.5 text-[#ff3e3e] animate-pulse" /> 11,000 RPM
                </span>
                <span className="text-gray-400 uppercase text-[10px]">Twin Cam 20V</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left column: Stages timeline and Anime impact (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Timeline of Stages */}
          <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-2xl p-6 md:p-8 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg md:text-xl font-bold uppercase tracking-tight text-white flex items-center gap-2">
                <Sparkles className="text-[#ff3e3e] w-5 h-5" /> Еволюція Гонщика: Усі Сезони (Stages)
              </h2>
              <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">Оберіть Сезон</span>
            </div>
 
            {/* Stages horizontal selector */}
            <div className="flex overflow-x-auto gap-2 pb-2 scrollbar-none">
              {GENERAL_WIKI_INFO.eras.map((era, index) => (
                <button
                  key={index}
                  onClick={() => setActiveStage(index)}
                  className={`px-4 py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition-all duration-300 shrink-0 border cursor-pointer ${
                    activeStage === index
                      ? "bg-[#ff3e3e]/15 border-[#ff3e3e] text-[#ff3e3e] border-glow-red"
                      : "bg-[#111] border-[#222] text-gray-400 hover:border-zinc-700 hover:text-white"
                  }`}
                >
                  Stage {index + 1}
                </button>
              ))}
            </div>
 
            {/* Stage Detail Card */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeStage}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="bg-[#0c0c0c] rounded-xl p-5 border border-[#1a1a1a] grid grid-cols-1 md:grid-cols-12 gap-4"
              >
                <div className="md:col-span-3 flex flex-col items-start gap-1">
                  <span className="font-mono text-4xl font-extrabold text-[#ff3e3e]">
                    0{activeStage + 1}
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-widest text-zinc-500">
                    Назва Стадії
                  </span>
                  <h3 className="text-white font-extrabold tracking-tight mt-1 text-sm">
                    {GENERAL_WIKI_INFO.eras[activeStage].stage}
                  </h3>
                </div>
                <div className="md:col-span-9 flex flex-col justify-center">
                  <p className="text-xs text-gray-300 font-sans leading-relaxed">
                    {GENERAL_WIKI_INFO.eras[activeStage].desc}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
 
          {/* Touge Encyclopedia Hub */}
          <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-2xl p-6 md:p-8 space-y-6 relative overflow-hidden" id="touge-encyclopedia">
            {/* Red accent line styling */}
            <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-[#ff3e3e] via-red-650 to-zinc-950" />
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#1a1a1a] pb-5">
              <div className="space-y-1">
                <span className="font-mono text-[9px] text-[#ff3e3e] uppercase tracking-widest font-black flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#ff3e3e] animate-pulse" /> TOUGE DATABASE V1.2
                </span>
                <h2 className="text-lg md:text-xl font-black uppercase tracking-tight text-white flex items-center gap-2">
                  <Award className="text-[#ff3e3e] w-5 h-5" /> Інтерактивна Енциклопедія Touge
                </h2>
              </div>

              {/* Encyclopedia Interactive Tabs dropdown for Mobile / Grid for Desktop */}
              <div className="flex items-center gap-2">
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-550">
                    <ListFilter className="w-3.5 h-3.5" />
                  </span>
                  <input
                    type="text"
                    placeholder="Шукати в базі..."
                    value={encyclopediaSearch}
                    onChange={(e) => setEncyclopediaSearch(e.target.value)}
                    className="pl-8.5 pr-4 py-2 bg-[#0d0d0d] border border-[#1a1a1a] focus:border-[#ff3e3e]/50 focus:ring-1 focus:ring-[#ff3e3e]/30 rounded-xl text-xs text-white placeholder-zinc-650 w-full md:w-48 font-sans outline-hidden transition-all"
                  />
                  {encyclopediaSearch && (
                    <button 
                      onClick={() => setEncyclopediaSearch("")}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white text-[10px] font-mono"
                    >
                      CLEAR
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Encyclopedia Tabs Selector Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-1.5 pb-2 border-b border-[#111]">
              {[
                { id: "chronology", name: "Хронологія", icon: Calendar },
                { id: "cars", name: "Машини 🚗", icon: Zap },
                { id: "facts", name: "Цікаві факти", icon: Star },
                { id: "drivers", name: "Топ Гонщиків", icon: Trophy },
                { id: "glossary", name: "Словник", icon: BookOpen },
                { id: "timeline", name: "Таймлайн", icon: Clock },
                { id: "stats", name: "Статистика", icon: Check },
                { id: "history", name: "Історія Японії", icon: Sparkles },
                { id: "records", name: "Рекорди Трас", icon: Compass },
                { id: "mfghost", name: "MF Ghost ⚡", icon: Flame },
              ].map((tab) => {
                const isSelected = encyclopediaTab === tab.id;
                const IconComp = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setEncyclopediaTab(tab.id as any);
                      setEncyclopediaSearch(""); // reset search between tabs for smoother UX
                    }}
                    className={`p-2.5 rounded-xl text-left flex items-center gap-2 transition-all border font-mono text-[10px] uppercase font-bold tracking-wider cursor-pointer ${
                      isSelected
                        ? "bg-[#ff3e3e]/10 border-[#ff3e3e]/40 text-glow-red text-white"
                        : "bg-[#080808] border-[#161616] text-zinc-500 hover:text-zinc-300 hover:border-zinc-800"
                    }`}
                  >
                    <IconComp className={`w-3.5 h-3.5 shrink-0 ${isSelected ? "text-[#ff3e3e]" : "text-zinc-650"}`} />
                    <span className="truncate">{tab.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Render Tab Contents */}
            <div className="min-h-[280px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={encyclopediaTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-4"
                >
                  
                  {/* TAB: CHRONOLOGY */}
                  {encyclopediaTab === "chronology" && (
                    <div className="space-y-3">
                      <div className="text-zinc-500 font-sans text-xs mb-2">Хронологічний список усіх головних заїздів аніме: хто проти кого змагався на запеклих спусках префектур.</div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {extraRacingChronology
                          .filter(race => 
                            race.opponent1.toLowerCase().includes(encyclopediaSearch.toLowerCase()) ||
                            race.opponent2.toLowerCase().includes(encyclopediaSearch.toLowerCase()) ||
                            race.car1.toLowerCase().includes(encyclopediaSearch.toLowerCase()) ||
                            race.car2.toLowerCase().includes(encyclopediaSearch.toLowerCase()) ||
                            race.location.toLowerCase().includes(encyclopediaSearch.toLowerCase())
                          )
                          .map((race) => (
                          <div key={race.id} className="p-4 rounded-xl bg-[#080808] border border-[#181818] hover:border-zinc-800 transition-all space-y-3 relative group">
                            <span className="absolute top-3 right-3 font-mono text-[9px] text-[#ff3e3e] bg-[#ff3e3e]/10 px-2 py-0.5 rounded-md border border-[#ff3e3e]/20">{race.stage}</span>
                            
                            <div className="space-y-1">
                              <span className="font-mono text-[8px] uppercase tracking-wider text-zinc-500">📍 Локація: {race.location}</span>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-[11px] font-bold text-white">{race.opponent1}</span>
                                <span className="text-[9px] font-mono text-zinc-600">VS</span>
                                <span className="text-[11px] font-bold text-neutral-300">{race.opponent2}</span>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2 bg-[#0c0c0c] p-2 rounded-lg text-[10px] font-mono border border-[#111]">
                              <div>
                                <span className="text-zinc-600 block text-[8px] uppercase">Авто 1:</span>
                                <span className="text-gray-400 truncate block">{race.car1}</span>
                              </div>
                              <div>
                                <span className="text-zinc-600 block text-[8px] uppercase">Авто 2:</span>
                                <span className="text-gray-400 truncate block">{race.car2}</span>
                              </div>
                            </div>

                            <div className="pt-1 flex items-center justify-between text-xs border-t border-[#121212]">
                              <span className="text-zinc-500 font-sans select-text leading-relaxed text-[11px] block pr-2">
                                {race.description}
                              </span>
                            </div>

                            <div className="mt-2 text-[10px] font-mono bg-[#111] p-2 rounded-lg border border-[#1a1a1a] flex items-center justify-between">
                              <span className="text-zinc-500 uppercase">ПЕРЕМОЖЕЦЬ:</span>
                              <span className="text-emerald-400 font-bold flex items-center gap-1">👑 {race.winner}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* TAB: CARS */}
                  {encyclopediaTab === "cars" && (
                    <div className="space-y-4">
                      <div className="text-zinc-500 font-sans text-xs">Технічний аналіз та детальне порівняння потужності, типу приводу та підвіски легендарних болідів.</div>
                      <div className="overflow-x-auto rounded-xl border border-[#181818] bg-[#080808]">
                        <table className="w-full text-left border-collapse font-sans text-xs">
                          <thead>
                            <tr className="border-b border-[#181818] bg-[#0c0c0c] text-zinc-500 font-mono text-[9px] uppercase tracking-wider">
                              <th className="p-3">Машина</th>
                              <th className="p-3">Власник</th>
                              <th className="p-3 text-center">Привід</th>
                              <th className="p-3 text-center">Потужність</th>
                              <th className="p-3 text-center">Вага</th>
                              <th className="p-3">Переваги (Pros)</th>
                              <th className="p-3">Недоліки (Cons)</th>
                            </tr>
                          </thead>
                          <tbody>
                            {extraCarsComparison
                              .filter(car => 
                                car.carName.toLowerCase().includes(encyclopediaSearch.toLowerCase()) ||
                                car.owner.toLowerCase().includes(encyclopediaSearch.toLowerCase()) ||
                                car.drivetrain.toLowerCase().includes(encyclopediaSearch.toLowerCase())
                              )
                              .map((car, idx) => (
                                <tr key={car.id} className="border-b border-[#111] hover:bg-[#0c0c0c]/40 transition-colors">
                                  <td className="p-3 font-mono font-bold text-white whitespace-nowrap">{car.carName}</td>
                                  <td className="p-3 text-gray-400 whitespace-nowrap">{car.owner}</td>
                                  <td className="p-3 text-center">
                                    <span className={`px-2 py-0.5 rounded font-mono text-[9px] font-bold ${
                                      car.drivetrain === "4WD" 
                                        ? "bg-blue-950/20 text-blue-400 border border-blue-900/40" 
                                        : car.drivetrain === "MR" 
                                          ? "bg-amber-950/20 text-amber-400 border border-amber-900/40" 
                                          : "bg-red-950/20 text-[#ff3e3e] border border-red-900/40"
                                    }`}>
                                      {car.drivetrain}
                                    </span>
                                  </td>
                                  <td className="p-3 text-center font-mono text-zinc-300 font-semibold">{car.powerHp} к.с.</td>
                                  <td className="p-3 text-center font-mono text-zinc-500">{car.weightKg} кг</td>
                                  <td className="p-3 text-emerald-500 max-w-[180px] text-[11px] leading-relaxed pr-2">{car.pros}</td>
                                  <td className="p-3 text-rose-500 max-w-[180px] text-[11px] leading-relaxed">{car.cons}</td>
                                </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* TAB: FACTS */}
                  {encyclopediaTab === "facts" && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap gap-2 items-center justify-between">
                        <span className="text-zinc-500 font-sans text-xs">Маловідомі деталі, реальні зв&apos;язки та секрети виробництва культової дрифт-франшизи.</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {extraInterestingFacts
                          .filter(f => 
                            f.title.toLowerCase().includes(encyclopediaSearch.toLowerCase()) ||
                            f.fact.toLowerCase().includes(encyclopediaSearch.toLowerCase())
                          )
                          .map((fact) => (
                            <div key={fact.id} className="p-4 rounded-xl bg-[#080808] border border-[#161616] flex gap-3.5 hover:border-zinc-800 transition-all">
                              <span className="p-2.5 rounded-lg bg-[#ff3e3e]/10 text-[#ff3e3e] w-10 h-10 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5 select-none">
                                {fact.category === "anime" ? "🎬" : fact.category === "meme" ? "🤣" : "🚗"}
                              </span>
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <span className="font-mono text-[8px] uppercase tracking-wide text-[#ff3e3e] bg-[#ff3e3e]/5 border border-[#ff3e3e]/10 px-1.5 py-0.5 rounded">
                                    {fact.category === "anime" ? "Аніме Секрет" : fact.category === "meme" ? "Вуличний Прикол" : "Машини Прототип"}
                                  </span>
                                </div>
                                <h4 className="text-xs font-bold text-white select-text">{fact.title}</h4>
                                <p className="text-[11px] font-sans text-zinc-400 leading-relaxed select-text pr-1">{fact.fact}</p>
                              </div>
                            </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* TAB: DRIVERS */}
                  {encyclopediaTab === "drivers" && (
                    <div className="space-y-4">
                      <div className="text-zinc-500 font-sans text-xs">Дисциплінований рейтинг 10 найсильніших асів у всесвіті Initial D: від лідерів Project D до вуличних привидів.</div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {extraTopDrivers
                          .filter(d => 
                            d.name.toLowerCase().includes(encyclopediaSearch.toLowerCase()) ||
                            d.car.toLowerCase().includes(encyclopediaSearch.toLowerCase())
                          )
                          .map((driver) => (
                            <div key={driver.rank} className="p-4 rounded-xl bg-[#080808] border border-[#161616] flex gap-4 hover:border-zinc-800 transition-all items-center relative overflow-hidden group">
                              <div className="absolute top-0 right-0 h-12 w-12 bg-linear-to-bl from-[#ff3e3e]/5 to-transparent pointer-events-none" />
                              <span className="font-mono text-3xl font-black text-zinc-850 select-none group-hover:text-[#ff3e3e]/20 transition-colors w-10 text-center">
                                #{driver.rank}
                              </span>
                              <div className="space-y-2 flex-1">
                                <div>
                                  <h4 className="text-sm font-bold text-white font-sans">{driver.name}</h4>
                                  <span className="font-mono text-[10px] text-[#ff3e3e]">{driver.car}</span>
                                </div>
                                <p className="text-[11px] font-sans text-gray-400 leading-relaxed pr-2 select-text">{driver.explanation}</p>
                                
                                {/* Dynamic Skill Gauge */}
                                <div className="space-y-1">
                                  <div className="flex justify-between text-[8px] font-mono uppercase text-zinc-500">
                                    <span>Вплив & Вулична Сила</span>
                                    <span className="font-bold text-white">{driver.powerLevel}%</span>
                                  </div>
                                  <div className="w-full h-1.5 bg-[#111] rounded-full overflow-hidden border border-zinc-900">
                                    <div 
                                      className="h-full bg-gradient-to-r from-red-650 to-[#ff3e3e] rounded-full transition-all duration-500"
                                      style={{ width: `${driver.powerLevel}%` }}
                                    />
                                  </div>
                                </div>
                              </div>
                            </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* TAB: GLOSSARY */}
                  {encyclopediaTab === "glossary" && (
                    <div className="space-y-4">
                      <div className="text-zinc-500 font-sans text-xs">Професійний технічний лексикон екстремального водіння: від легендарного зачепу до маневрів балансу ваги.</div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        {extraDriftGlossary
                          .filter(item => 
                            item.term.toLowerCase().includes(encyclopediaSearch.toLowerCase()) ||
                            item.definition.toLowerCase().includes(encyclopediaSearch.toLowerCase())
                          )
                          .map((item) => (
                            <div key={item.term} className="p-4 rounded-xl bg-[#080808] border border-[#161616] hover:border-zinc-800 transition-all space-y-2 relative">
                              <h4 className="text-xs font-bold text-white font-mono flex items-center gap-1.5 uppercase text-glow-red">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#ff3e3e]" />
                                {item.term}
                              </h4>
                              <p className="text-[11px] font-sans text-gray-300 leading-relaxed select-text">{item.definition}</p>
                              <div className="pt-2 border-t border-[#111] text-[10px] font-sans text-zinc-550 select-text leading-tight">
                                <span className="text-[#ff3e3e] font-bold font-mono text-[9px] uppercase tracking-wider block mb-0.5">В INITIAL D:</span>
                                {item.relevanceToInitialD}
                              </div>
                            </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* TAB: TIMELINE */}
                  {encyclopediaTab === "timeline" && (
                    <div className="space-y-3">
                      <div className="text-zinc-500 font-sans text-xs mb-4">Хроніки просування Акіни: ключові події становлення Такумі та Рьоске від першої доставки до рекорду на горі Фудзі.</div>
                      <div className="space-y-4 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-[2px] before:bg-zinc-900">
                        {extraStoryTimeline
                          .filter(t => 
                            t.title.toLowerCase().includes(encyclopediaSearch.toLowerCase()) ||
                            t.description.toLowerCase().includes(encyclopediaSearch.toLowerCase()) ||
                            t.period.toLowerCase().includes(encyclopediaSearch.toLowerCase())
                          )
                          .map((item) => (
                            <div key={item.id} className="relative pl-8 group">
                              {/* Glowing Dot on timeline */}
                              <span className="absolute left-1.5 top-1.5 w-3.5 h-3.5 rounded-full bg-[#0a0a0a] border-2 border-[#ff3e3e] flex items-center justify-center transition-all group-hover:scale-125">
                                <span className="w-1 h-1 bg-[#ff3e3e] rounded-full" />
                              </span>
                              <div className="p-4 rounded-xl bg-[#080808] border border-[#161616] hover:border-zinc-800 transition-all space-y-1">
                                <span className="font-mono text-[9px] text-[#ff3e3e] font-bold uppercase tracking-wider block mb-0.5">{item.period}</span>
                                <h4 className="text-xs font-bold text-white font-sans">{item.title}</h4>
                                <p className="text-[11px] font-sans text-zinc-400 leading-relaxed select-text">{item.description}</p>
                              </div>
                            </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* TAB: STATS */}
                  {encyclopediaTab === "stats" && (
                    <div className="space-y-4">
                      <div className="text-zinc-500 font-sans text-xs">Повна статистика стрітрейсерів та їхніх офіційних команд у префектурі Гумма та сусідніх районах.</div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                        {extraCharacterStats
                          .filter(c => 
                            c.name.toLowerCase().includes(encyclopediaSearch.toLowerCase()) ||
                            c.car.toLowerCase().includes(encyclopediaSearch.toLowerCase()) ||
                            c.team.toLowerCase().includes(encyclopediaSearch.toLowerCase())
                          )
                          .map((char) => {
                            const total = char.wins + char.losses + char.draws;
                            const winRate = total > 0 ? Math.round((char.wins / total) * 100) : 0;
                            return (
                              <div key={char.id} className="p-4 rounded-xl bg-[#080808] border border-[#151515] hover:border-zinc-800 transition-all space-y-3 flex flex-col justify-between">
                                <div className="space-y-1">
                                  <div className="flex justify-between items-start gap-1">
                                    <h4 className="text-xs font-bold text-white font-sans truncate">{char.name}</h4>
                                    <span className="font-mono text-[8px] uppercase tracking-wider text-[#ff3e3e] bg-[#ff3e3e]/5 px-2 py-0.5 rounded border border-[#ff3e3e]/15">
                                      {char.team}
                                    </span>
                                  </div>
                                  <span className="text-[10px] font-mono text-zinc-500 block">{char.car}</span>
                                </div>

                                {/* Wins/Losses Badges */}
                                <div className="grid grid-cols-3 gap-1 px-2 py-1.5 bg-[#0c0c0c] rounded-lg text-center font-mono text-[9px] border border-[#121212]">
                                  <div>
                                    <span className="text-emerald-500 block font-bold">{char.wins}</span>
                                    <span className="text-zinc-650 text-[8px] uppercase">WINS</span>
                                  </div>
                                  <div>
                                    <span className="text-rose-500 block font-bold">{char.losses}</span>
                                    <span className="text-zinc-650 text-[8px] uppercase">LOSS</span>
                                  </div>
                                  <div>
                                    <span className="text-[#ff3e3e] block font-bold">{winRate}%</span>
                                    <span className="text-zinc-650 text-[8px] uppercase">RATE</span>
                                  </div>
                                </div>

                                <div className="pt-2 border-t border-[#121212] flex flex-col gap-0.5">
                                  <span className="text-zinc-600 font-mono text-[8px] uppercase">Фірмова техніка:</span>
                                  <span className="text-neutral-300 font-sans text-[10px] leading-tight select-text italic">
                                    {char.signatureTechnique}
                                  </span>
                                </div>
                              </div>
                            );
                        })}
                      </div>
                    </div>
                  )}

                  {/* TAB: HISTORY */}
                  {encyclopediaTab === "history" && (
                    <div className="space-y-4">
                      {extraStreetRacingHistory.map((section) => (
                        <div key={section.id} className="p-5 rounded-2xl bg-[#080808] border border-[#161616] space-y-3 relative overflow-hidden">
                          <div className="absolute top-0 right-0 h-16 w-16 bg-gradient-to-bl from-zinc-800/10 to-transparent pointer-events-none" />
                          <div className="flex justify-between items-center text-[9px] font-mono">
                            <span className="text-zinc-500 font-bold uppercase tracking-widest">{section.era}</span>
                            <span className="text-[#ff3e3e] uppercase font-semibold">Hashiriya Culture</span>
                          </div>
                          <h3 className="text-sm font-bold text-white font-sans uppercase tracking-tight">{section.title}</h3>
                          <p className="text-xs font-sans text-gray-400 leading-relaxed pr-1 select-text whitespace-pre-line">
                            {section.text}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* TAB: RECORDS */}
                  {encyclopediaTab === "records" && (
                    <div className="space-y-4">
                      <div className="text-zinc-500 font-sans text-xs">Фіційні рекорди проходження легендарних перевалів на максимальній межі кузовної витривалості.</div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {extraCourseRecords
                          .filter(r => 
                            r.course.toLowerCase().includes(encyclopediaSearch.toLowerCase()) ||
                            r.recordHolder.toLowerCase().includes(encyclopediaSearch.toLowerCase()) ||
                            r.recordCar.toLowerCase().includes(encyclopediaSearch.toLowerCase())
                          )
                          .map((record) => (
                            <div key={record.id} className="p-4 rounded-xl bg-[#080808] border border-[#161616] flex items-center justify-between gap-4 hover:border-zinc-800 transition-all">
                              <div className="space-y-1 flex-1">
                                <div className="flex items-center gap-1.5">
                                  <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider">{record.course}</h4>
                                  <span className={`text-[8px] px-1.5 py-0.5 rounded font-mono ${
                                    record.routeType === "Downhill" ? "bg-[#ff3e3e]/10 text-[#ff3e3e]" : "bg-zinc-800 text-zinc-400"
                                  }`}>
                                    {record.routeType === "Downhill" ? "DH" : "UH"}
                                  </span>
                                </div>
                                <p className="text-[11px] font-sans text-zinc-400">
                                  Водій: <span className="text-neutral-200 font-medium">{record.recordHolder}</span>
                                </p>
                                <span className="text-[9px] font-mono text-zinc-550 block">{record.recordCar}</span>
                              </div>
                              <div className="text-right shrink-0">
                                <span className="font-mono text-[8px] text-zinc-500 uppercase block">RECORD TIME</span>
                                <span className="font-mono text-sm font-black text-[#ff3e3e] text-glow-red tracking-tight">{record.recordTime}</span>
                              </div>
                            </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* TAB: MF GHOST */}
                  {encyclopediaTab === "mfghost" && (
                    <div className="space-y-4">
                      <div className="p-5 rounded-2xl bg-[#080808] border border-[#161616] space-y-4 relative overflow-hidden">
                        <div className="absolute top-0 right-0 h-24 w-24 bg-red-650/5 blur-xl pointer-events-none" />
                        <div className="flex justify-between items-center">
                          <span className="font-mono text-[9px] text-zinc-500 tracking-wider">MF GHOST • СПАДЩИНА</span>
                          <span className="px-2 py-0.5 bg-[#ff3e3e]/10 border border-[#ff3e3e]/20 text-[#ff3e3e] rounded font-mono text-[8px]">СУЧАСНА ЕРА</span>
                        </div>
                        <h3 className="text-sm font-bold text-white font-sans uppercase tracking-tight">{extraMfGhostDetails.title}</h3>
                        <p className="text-xs font-sans text-zinc-400 leading-relaxed select-text">
                          {extraMfGhostDetails.text}
                        </p>
                        
                        <div className="pt-3 border-t border-[#121212] space-y-2">
                          <span className="text-[10px] font-mono text-[#ff3e3e] uppercase font-bold tracking-widest block">Ключові зв&apos;язки з Initial D:</span>
                          <ul className="text-[11px] font-sans text-zinc-300 space-y-1.5 list-disc list-inside">
                            {extraMfGhostDetails.connectionsToInitialD.map((conn, cIdx) => (
                              <li key={cIdx} className="leading-relaxed select-text">{conn}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}

                </motion.div>
              </AnimatePresence>
            </div>
          </div>


          {/* Quick shortcuts / fun-facts */}
          <div className="bg-[#ff3e3e]/5 border border-[#ff3e3e]/20 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-[#ff3e3e] flex items-center gap-1.5 uppercase tracking-wide">
                <BadgeInfo className="w-4 h-4" /> Такумі почав дрифтувати не заради слави
              </h4>
              <p className="text-xs text-zinc-400">
                Він просто хотів доставити тофу неушкодженим і повернутися до сну швидше. Склянка води в підстаканнику навчила легенду плавності.
              </p>
            </div>
            <button
              onClick={() => onSelectCharacter("bunta")}
              className="px-4 py-2.5 rounded-xl bg-[#ff3e3e] hover:bg-red-500 text-white font-mono text-xs uppercase font-extrabold tracking-wider transition-all duration-200 shrink-0 shadow-lg cursor-pointer animate-pulse"
            >
              Секрет Бунти
            </button>
          </div>

          {/* Interactive Gameified Touge Challenge Quiz Box */}
          <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-2xl p-6 md:p-8 space-y-6 relative overflow-hidden">
            {/* Ambient Red glow background decorator */}
            <div className="absolute top-0 right-0 h-40 w-40 rounded-full bg-[#ff3e3e]/5 blur-3xl" />
            
            <div className="flex items-center justify-between border-b border-[#1a1a1a] pb-4 header-container">
              <div className="flex items-center gap-2">
                <Trophy className="text-[#ff3e3e] w-5 h-5 animate-bounce" />
                <h3 className="text-base font-bold text-white uppercase tracking-tight">Гонщик Академії Touge (Вікторина)</h3>
              </div>
              <span className="font-mono text-[9px] text-[#ff3e3e] bg-[#ff3e3e]/10 border border-[#ff3e3e]/20 px-2.5 py-1 rounded uppercase tracking-widest font-bold">
                Level - Hard
              </span>
            </div>

            <AnimatePresence mode="wait">
              {currentQuizIndex === null ? (
                // Welcome / Init Quiz View
                <motion.div
                  key="quiz-intro"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  className="space-y-4 text-center py-6"
                >
                  <p className="text-xs text-gray-400 font-sans max-w-lg mx-auto leading-relaxed">
                    Чи володієте ви експертними знаннями про кузовні ревізії, секретні техніки спуску та життєві драми водіїв префектури Гумма? Пройдіть академію, щоб отримати сертифікат Стрітрейсера!
                  </p>
                  <button
                    onClick={handleStartQuiz}
                    className="mt-2 px-6 py-3 rounded-xl bg-linear-to-r from-red-600 to-[#ff3e3e] hover:from-red-500 hover:to-red-650 text-white font-mono text-xs uppercase font-extrabold tracking-widest transition-all duration-200 shadow-xl cursor-pointer"
                  >
                    Запустити Спуск (Почати Гру)
                  </button>
                </motion.div>
              ) : quizDone ? (
                // Finish Quiz Result view
                <motion.div
                  key="quiz-result"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  className="space-y-6 text-center py-6"
                >
                  <div className="space-y-2">
                    <span className="font-mono text-[10px] text-zinc-500 uppercase tracking-widest block">Оцінка ліцензії водія</span>
                    <p className="text-4xl font-extrabold tracking-tighter text-white font-mono">{quizScore} / {QUIZ_QUESTIONS.length}</p>
                    <div className="inline-block mt-3 px-4 py-1.5 bg-[#111] border border-[#ff3e3e]/20 text-glow-red rounded-lg">
                      <span className={`font-mono text-xs font-black tracking-widest uppercase ${getQuizRank(quizScore).color}`}>
                        {getQuizRank(quizScore).name}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-gray-400 font-sans max-w-md mx-auto leading-relaxed">
                    {quizScore === 5 
                      ? "Феноменально! Ви ідеально балансуєте вагу хачіроку та знаєте кожну шпильку на Акіні напам'ять!" 
                      : quizScore >= 3 
                        ? "Дуже непогано. Ви готові кинути виклик місцевим гонщикам на Акагі під керівництвом Рьоске." 
                        : "Ви занадто поспішали або пролили воду з підстаканника! Повертайтеся до щоденної ранкової доставки тофу."
                    }
                  </p>
                  <button
                    onClick={handleStartQuiz}
                    className="px-5 py-2.5 rounded-xl bg-[#111] border border-[#222] hover:border-[#ff3e3e]/50 text-white font-mono text-xs uppercase tracking-widest font-extrabold transition-all duration-200 cursor-pointer flex items-center gap-2 mx-auto"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Спробувати Спуск Знову
                  </button>
                </motion.div>
              ) : (
                // Active Question View
                <motion.div
                  key={currentQuizIndex}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-5"
                >
                  {/* Progress Indicator */}
                  <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
                    <span>Питання {currentQuizIndex + 1} з {QUIZ_QUESTIONS.length}</span>
                    <span className="text-[#ff3e3e]">Очки: {quizScore}</span>
                  </div>
                  
                  {/* Simple sleek progress bar */}
                  <div className="w-full bg-[#111] h-[3px] rounded-full overflow-hidden border border-[#1a1a1a]">
                    <div 
                      className="bg-gradient-to-r from-red-650 to-[#ff3e3e] h-full transition-all duration-300"
                      style={{ width: `${((currentQuizIndex) / QUIZ_QUESTIONS.length) * 100}%` }}
                    />
                  </div>

                  {/* Question */}
                  <h4 className="text-sm font-bold text-white font-sans leading-relaxed">
                    {QUIZ_QUESTIONS[currentQuizIndex].q}
                  </h4>

                  {/* Options List */}
                  <div className="grid grid-cols-1 gap-2.5">
                    {QUIZ_QUESTIONS[currentQuizIndex].options.map((option, idx) => {
                      const isSelected = selectedOpt === idx;
                      const isCorrect = idx === QUIZ_QUESTIONS[currentQuizIndex].correct;
                      const showSuccess = quizAnswered && isCorrect;
                      const showFailure = quizAnswered && isSelected && !isCorrect;
                      
                      return (
                        <button
                          key={idx}
                          onClick={() => handleSelectOption(idx)}
                          className={`w-full text-left p-3.5 rounded-xl border font-sans text-xs transition-all relative overflow-hidden flex items-center justify-between gap-3 ${
                            quizAnswered 
                              ? isCorrect 
                                ? "bg-emerald-950/20 border-emerald-500/40 text-emerald-400" 
                                : isSelected 
                                  ? "bg-rose-950/20 border-rose-500/40 text-rose-400" 
                                  : "bg-[#0d0d0d]/30 border-transparent text-gray-500"
                              : isSelected 
                                ? "bg-[#ff3e3e]/15 border-[#ff3e3e]/50 text-white" 
                                : "bg-[#080808]/60 border-[#1a1a1a] hover:border-zinc-800 hover:bg-[#0c0c0c] text-neutral-300 cursor-pointer"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-mono font-bold ${
                              isSelected ? "bg-[#ff3e3e] text-white" : "bg-[#111] text-zinc-500 border border-[#222]"
                            }`}>
                              {String.fromCharCode(65 + idx)}
                            </span>
                            <span className="font-medium text-[11px] leading-relaxed select-text">{option}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Explanation card */}
                  {quizAnswered && (
                    <motion.div 
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 bg-[#0d0d0d] rounded-xl border border-[#ff3e3e]/10 text-[11px] text-zinc-400 font-sans leading-relaxed space-y-1.5"
                    >
                      <div className="flex items-center gap-1.5 font-bold uppercase text-[9px] tracking-wide text-[#ff3e3e]">
                        <HelpCircle className="w-3.5 h-3.5" /> Детальний аналіз техніки
                      </div>
                      <p className="select-text">{QUIZ_QUESTIONS[currentQuizIndex].explanation}</p>
                    </motion.div>
                  )}

                  {/* Action Button */}
                  <div className="flex justify-end pt-2">
                    {!quizAnswered ? (
                      <button
                        onClick={handleSubmitAnswer}
                        disabled={selectedOpt === null}
                        className={`px-5 py-2.5 rounded-xl font-mono text-xs uppercase tracking-widest font-extrabold transition-all duration-200 cursor-pointer ${
                          selectedOpt === null 
                            ? "bg-neutral-900 border border-neutral-850 text-zinc-600 cursor-not-allowed" 
                            : "bg-[#ff3e3e] hover:bg-red-500 text-white shadow-lg"
                        }`}
                      >
                        Прийняти виклик (Здати Відповідь)
                      </button>
                    ) : (
                      <button
                        onClick={handleNextQuestion}
                        className="px-5 py-2.5 rounded-xl bg-linear-to-r from-red-600 to-[#ff3e3e] hover:from-red-500 hover:to-red-650 text-white font-mono text-xs uppercase font-extrabold tracking-widest transition-all duration-200 shadow-xl cursor-pointer flex items-center gap-1"
                      >
                        {currentQuizIndex < QUIZ_QUESTIONS.length - 1 ? (
                          <>Наступне коло <ChevronRight className="w-3.5 h-3.5" /></>
                        ) : (
                          <>Фінішна лінія (Результати)</>
                        )}
                      </button>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>

        {/* Right column: Interactive Eurobeat Player Component (4 cols) */}
        <div className="lg:col-span-4">
          <div className="bg-[#0a0a0a] rounded-2xl border border-[#1a1a1a] p-6 space-y-6 sticky top-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isPlaying ? 'bg-[#ff3e3e]' : 'bg-zinc-650'}`}></span>
                  <span className={`relative inline-flex rounded-full h-2 w-2 ${isPlaying ? 'bg-[#ff3e3e]' : 'bg-zinc-800'}`}></span>
                </span>
                <span className="font-mono text-[9px] uppercase tracking-widest text-[#ff3e3e]">
                  Eurobeat K-Box Radio
                </span>
              </div>
              <Disc className={`w-4 h-4 text-[#ff3e3e] ${isPlaying ? 'animate-spin' : ''}`} style={{ animationDuration: isPlaying ? "3s" : "0s" }} />
            </div>
 
            {/* Custom Interactive Cassette Tape Animation */}
            <div className="relative aspect-video rounded-xl bg-[#080808] border border-[#222] p-4 flex flex-col justify-between overflow-hidden shadow-inner select-none">
              <div className="absolute top-0 inset-x-0 h-[2px] bg-linear-to-r from-[#ff3e3e] to-red-950 opacity-60" />
              
              {/* Spinning tape wheels */}
              <div className="flex justify-around items-center my-4 relative">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#000] w-24 h-9 border border-[#222] rounded-full flex justify-between items-center px-2">
                  <span className="text-[7px] text-zinc-600 font-mono">SONY 90</span>
                  <span className="text-[7px] text-zinc-600 font-mono">TAPE A</span>
                </div>
 
                <div className="w-12 h-12 rounded-full border-2 border-dashed border-[#ff3e3e]/30 bg-black flex justify-center items-center relative">
                  <motion.div
                    animate={{ rotate: isPlaying ? 360 : 0 }}
                    transition={{ repeat: Infinity, ease: "linear", duration: 6 }}
                    className="w-8 h-8 rounded-full border border-zinc-800 bg-[#0d0d0d] flex justify-center items-center"
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-zinc-600" />
                  </motion.div>
                </div>
 
                <div className="w-12 h-12 rounded-full border-2 border-dashed border-[#ff3e3e]/30 bg-black flex justify-center items-center relative">
                  <motion.div
                    animate={{ rotate: isPlaying ? 360 : 0 }}
                    transition={{ repeat: Infinity, ease: "linear", duration: 6 }}
                    className="w-8 h-8 rounded-full border border-zinc-800 bg-[#0d0d0d] flex justify-center items-center"
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-zinc-600" />
                  </motion.div>
                </div>
              </div>
 
              {/* Tape Label Info */}
              <div className="relative z-10 p-2 bg-[#090909]/90 rounded border border-[#1a1a1a] flex justify-between items-center text-[9px] font-mono">
                <div className="truncate pr-2">
                  <p className="text-white font-bold truncate">{currentTrack.title}</p>
                  <p className="text-gray-500 truncate">{currentTrack.artist}</p>
                </div>
                <div className="text-[#ff3e3e] font-bold shrink-0">
                  {currentTrack.speedBpm} BPM
                </div>
              </div>
            </div>
 
            {/* Bouncing Equalizer visualizer */}
            <div className="h-8 flex items-end justify-between gap-[2px] px-1 bg-[#111] rounded-lg p-2 overflow-hidden border border-[#222]">
              {equalizerHeights.map((h, i) => (
                <motion.div
                  key={i}
                  animate={{ height: `${h}%` }}
                  transition={{ ease: "easeOut", duration: 0.15 }}
                  style={{
                    backgroundColor: i % 2 === 0 ? "#ff3e3e" : "#801212",
                  }}
                  className="w-full rounded-xs shrink-0"
                />
              ))}
            </div>
 
            {/* Song lyric quote in ukrainian */}
            <div className="text-center italic text-xs text-[#ff3e3e] bg-[#ff3e3e]/5 py-2.5 px-3 rounded-lg border border-[#ff3e3e]/10 font-sans leading-relaxed">
              &ldquo;{currentTrack.lyricsQuoteUk}&rdquo;
            </div>
 
            {/* Player Controls */}
            <div className="flex justify-between items-center gap-4">
              <button
                onClick={handlePrevTrack}
                className="p-3 rounded-xl bg-[#111] hover:bg-[#1a1a1a] transition-colors uppercase font-mono text-center text-[10px] tracking-widest w-full text-zinc-300 border border-[#222] cursor-pointer"
              >
                Трак -
              </button>
              
              <button
                onClick={handlePlayPause}
                className="p-3 rounded-full bg-[#ff3e3e] hover:bg-red-500 text-white transition-all transform hover:scale-105 shadow-xl flex justify-center items-center shrink-0 w-12 h-12 cursor-pointer"
              >
                {isPlaying ? <Pause className="w-5 h-5 fill-white text-white" /> : <Play className="w-5 h-5 fill-white text-white translate-x-0.5" />}
              </button>
 
              <button
                onClick={handleNextTrack}
                className="p-3 rounded-xl bg-[#111] hover:bg-[#1a1a1a] transition-colors uppercase font-mono text-center text-[10px] tracking-widest w-full text-zinc-300 border border-[#222] cursor-pointer"
              >
                Трак +
              </button>
            </div>
 
            {/* Track Selector List */}
            <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
              {EUROBEAT_TRACKS.map((track, idx) => (
                <button
                  key={track.id}
                  onClick={() => {
                    setCurrentTrackIndex(idx);
                    setIsPlaying(true);
                  }}
                  className={`w-full text-left p-2 rounded-xl flex justify-between items-center transition-all text-xs border cursor-pointer ${
                    currentTrackIndex === idx
                      ? "bg-[#ff3e3e]/10 border-[#ff3e3e]/40 text-white"
                      : "bg-[#0d0d0d]/30 border-transparent text-gray-400 hover:bg-[#111] hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className="font-mono text-[9px] text-[#ff3e3e]">0{idx + 1}</span>
                    <span className="font-bold truncate text-[11px]">{track.title}</span>
                  </div>
                  <span className="font-mono text-[9px] text-gray-500 shrink-0">{track.artist}</span>
                </button>
              ))}
            </div>
 
            <div className="text-zinc-650 font-mono text-[8px] text-center uppercase tracking-widest">
              SUPER EUROBEAT COLLECTION • 2026
            </div>
 
          </div>
        </div>
 
      </div>
    </div>
  );
}
