import React, { useState, useEffect } from "react";
import { CHARACTERS, COURSES, Character, Course } from "../data/initialDData";
import { 
  Flame, ShieldAlert, Sparkles, Trophy, ChevronRight, Gauge, Play, RotateCcw, 
  AlertTriangle, Radio, HelpCircle, Coins, Hammer, Award, Check, Volume2, ArrowRight
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Web Audio API Sound Generator for retro arcade feel!
class RetroSoundEngine {
  private ctx: AudioContext | null = null;

  private initCtx() {
    if (!this.ctx) {
      try {
        this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      } catch (e) {
        console.warn("Web Audio API is not supported in this environment.", e);
      }
    }
    // Resume if suspended (browser security autoplay policy)
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  // Synthesizes a high-voltage racing engine rev!
  playEngineRev(rpm: number) {
    try {
      this.initCtx();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc1.type = "sawtooth";
      // Map RPM 800-12000 to frequency of sound (45Hz to 280Hz)
      const baseFreq = 40 + (rpm / 12000) * 220;
      osc1.frequency.setValueAtTime(baseFreq, now);
      
      // High frequency pitch sweep for engine compression rasp
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(baseFreq * 1.5, now);

      gainNode.gain.setValueAtTime(0.08, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      osc1.start(now);
      osc2.start(now);
      
      osc1.stop(now + 0.38);
      osc2.stop(now + 0.38);
    } catch (e) {
      // Slid over issues silently
    }
  }

  // Synthesizes realistic tires screeching during high angle drifts!
  playDriftScreech() {
    try {
      this.initCtx();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const sampleRate = this.ctx.sampleRate;
      const bufferSize = sampleRate * 0.45; // 0.45 second screech
      const buffer = this.ctx.createBuffer(1, bufferSize, sampleRate);
      const data = buffer.getChannelData(0);

      // White noise calculation
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noiseNode = this.ctx.createBufferSource();
      noiseNode.buffer = buffer;

      // Bandpass filter centered around 1.3kHz (standard squeal frequency)
      const biquadFilter = this.ctx.createBiquadFilter();
      biquadFilter.type = "bandpass";
      biquadFilter.frequency.setValueAtTime(1300, now);
      biquadFilter.frequency.exponentialRampToValueAtTime(800, now + 0.45);
      biquadFilter.Q.setValueAtTime(3.5, now);

      // Create high-pitched tire pitch oscillator
      const pitchOsc = this.ctx.createOscillator();
      pitchOsc.type = "sine";
      pitchOsc.frequency.setValueAtTime(1000, now);
      pitchOsc.frequency.exponentialRampToValueAtTime(750, now + 0.4);

      const screechGain = this.ctx.createGain();
      screechGain.gain.setValueAtTime(0.08, now);
      screechGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

      noiseNode.connect(biquadFilter);
      biquadFilter.connect(screechGain);

      // Mix in the harmonic squeal
      const pitchGain = this.ctx.createGain();
      pitchGain.gain.setValueAtTime(0.04, now);
      pitchGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      pitchOsc.connect(pitchGain);
      pitchGain.connect(this.ctx.destination);

      screechGain.connect(this.ctx.destination);

      noiseNode.start(now);
      pitchOsc.start(now);

      noiseNode.stop(now + 0.5);
      pitchOsc.stop(now + 0.5);
    } catch (e) {}
  }

  // Melodic high sweet chime for success/purchase/achievement
  playChimeEffect(frequencyList: number[]) {
    try {
      this.initCtx();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      frequencyList.forEach((freq, index) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();

        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + index * 0.08);

        gain.gain.setValueAtTime(0.06, now + index * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + index * 0.08 + 0.35);

        osc.connect(gain);
        gain.connect(this.ctx!.destination);

        osc.start(now + index * 0.08);
        osc.stop(now + index * 0.08 + 0.4);
      });
    } catch (e) {}
  }
}

const sfx = new RetroSoundEngine();

interface SimulatorState {
  stage: "setup" | "racing" | "victory" | "game_over";
  driver: Character | null;
  course: Course | null;
  currentSector: number; // 1 to 4
  speed: number;
  rpm: number;
  waterLevel: number; // 0 to 100 ml (or % remaining)
  distanceGap: number; // in meters (positive = ahead of rival, negative = behind)
  logs: string[];
  totalTime: number; // in seconds
  lastActionMessage: string;
}

const RIVALS: Record<string, { name: string; car: string; skill: string }> = {
  akina: { name: "Keisuke Takahashi", car: "Mazda RX-7 FD3S", skill: "Rotary Power attack" },
  usui: { name: "Mako & Sayuki", car: "Nissan Sileighty", skill: "C-121 Slide Specialist" },
  irohazaka: { name: "Kai Kogashima", car: "Toyota MR2 (SW20)", skill: "Midship Mountain Jump" },
  myogi: { name: "Takeshi Nakazato", car: "Skyline GT-R R32", skill: "Grip Power Charge" },
  akagi: { name: "Ryosuke Takahashi", car: "Mazda RX-7 FC3S", skill: "Strategic Line Predictor" },
  shomaru: { name: "Wataru Akiyama", car: "Toyota Levin AE86", skill: "Supercharged Attack" },
  sadamine: { name: "Kyoko Iwase", car: "Mazda RX-7 FD3S", skill: "Single Turbo Pull" },
  happogahara: { name: "Tomoyuki Tachibana", car: "Civic EK9 Spoon", skill: "Disappearing blind-spot line" },
  tsubaki: { name: "Shinji Inui", car: "Toyota AE86 2-Door", skill: "Brakeless drift" },
};

const SECTOR_SCENARIOS = [
  {
    title: "Сектор 1: Швидкісний старт & Плавні дуги",
    description: "Початковий розгін у сутінках. Траса широка, конкурент висить на хвості, фари виблискують у дзеркалі.",
    choices: [
      {
        id: "aggressive",
        label: "Агресивний старт (Redline Launch)",
        effectText: "Швидкість +40, оберти під стелю, ризик зливу води з підстаканника",
        speedBoost: 40,
        rpmGain: 2800,
        waterLoss: 25,
        gapChange: 15,
        log: "Ви розігнали двигун до червоної лінії! AE86 зривається вперед під вереск шин, але вода різко хлюпнула зі склянки."
      },
      {
        id: "tactical",
        label: "Гоночна траєкторія (Ideal Line)",
        effectText: "Швидкість +25, оберти збалансовані, мінімальний ризик води",
        speedBoost: 25,
        rpmGain: 1500,
        waterLoss: 8,
        gapChange: 10,
        log: "Бездоганно точна траєкторія. Ви м'яко входите у першу швидкісну дугу, контролюючи інерцію машини."
      },
      {
        id: "cautious",
        label: "Стабільне зчеплення (Grip Control)",
        effectText: "Швидкість +12, тримає воду на 100%, невелика втрата темпу",
        speedBoost: 12,
        rpmGain: 800,
        waterLoss: 0,
        gapChange: 2,
        log: "Натиск на педаль плавний. Вода у склянці абсолютно спокійна. Конкурент скористався цим і максимально наблизився!"
      }
    ]
  },
  {
    title: "Сектор 2: Шпильки середньої складності (Hairpins Zone)",
    description: "Серія трьох звужених поворотів на 180 градусів. Ви бачите обрив праворуч, потрібно закидати кузов.",
    choices: [
      {
        id: "aggressive",
        label: "Надширокий силовий дрифт",
        effectText: "Швидкість +35, висока небезпека розвертання, злив води",
        speedBoost: 35,
        rpmGain: 2000,
        waterLoss: 30,
        gapChange: 20,
        log: "Ви смикаєте ручник та зрізаєте кут на дикій швидкості! Дим з-під передніх коліс, машина боком пролітає в міліметрах від огорожі!"
      },
      {
        id: "tactical",
        label: "Гальмування лівою ногою",
        effectText: "Швидкість +22, стабільні оберти, помірний злив води",
        speedBoost: 22,
        rpmGain: 1200,
        waterLoss: 12,
        gapChange: 12,
        log: "Витончений прийом! Гальмуючи лівою лівою ногою з утриманням газу, ви швидко заправляєте ніс машини в апекс."
      },
      {
        id: "cautious",
        label: "Обережний проїзд по радіусу",
        effectText: "Швидкість +10, безпечно, збереження води",
        speedBoost: 10,
        rpmGain: 600,
        waterLoss: 2,
        gapChange: -8,
        log: "Занадто обережний хват. Суперник обходить вас по зовнішній траєкторії і дихає в бік! Потрібно прискоритись."
      }
    ]
  },
  {
    title: "Сектор 3: Легендарна бетонна канава (The Gutter Side)",
    description: "Попереду найскладніший вигин. Бетонний стічний жолоб проходить впритул до асфальту. Час для трюку Fujiwara!",
    choices: [
      {
        id: "aggressive",
        label: "Дрифт у канаву (Gutter Hook!)",
        effectText: "Швидкість +55, екстремальний зріз, середній злив води завдяки зачепу",
        speedBoost: 55,
        rpmGain: 3400,
        waterLoss: 15,
        gapChange: 35,
        log: "НЕЙМОВІРНО! Ви скидаєте внутрішні колеса прямо у глибокий жолоб! Відцентрова сила заблокована зачепом, машина вистрілює вперед!"
      },
      {
        id: "tactical",
        label: "Сліпа атака без фар (Blind Attack)",
        effectText: "Швидкість +30, психологічний пресинг о опонента, помірна вода",
        speedBoost: 30,
        rpmGain: 1605,
        waterLoss: 10,
        gapChange: 18,
        log: "Клац! Ви повністю гасите фари в темряві лісу! Суперник панічно дивиться в дзеркала, втрачає траєкторію, і ви його обганяєте!"
      },
      {
        id: "cautious",
        label: "Звичайне проходження траєкторії",
        effectText: "Швидкість +15, стабільна їзда, збереження води",
        speedBoost: 15,
        rpmGain: 900,
        waterLoss: 1,
        gapChange: -10,
        log: "Ви ігноруєте канаву, проходячи поворот класично. Суперник на повному приводі впевнено йде врозріз вашої позиції."
      }
    ]
  },
  {
    title: "Сектор 4: Фінальна серія S-поворотів & Спринт до фінішу",
    description: "Шини палають, гальма перегріті. Останній каскад звивистих поворотів перед прапором фінішу на дні ущелини!",
    choices: [
      {
        id: "aggressive",
        label: "Безкомпромісний дрифт 'Тахометр у космосі'",
        effectText: "Швидкість +45, відсічка 11k RPM! Екстремальна вода",
        speedBoost: 45,
        rpmGain: 3100,
        waterLoss: 28,
        gapChange: 25,
        log: "Педаль у підлогу! Мотор кричить на межі вибуху! Ви перекладаєте машину на максимальній швидкості, фінішні ліхтарі перед очима!"
      },
      {
        id: "tactical",
        label: "Абсолютно плавний дрифт (Flowing Swing)",
        effectText: "Швидкість +30, висока точність, мінімальний злив води",
        speedBoost: 30,
        rpmGain: 1500,
        waterLoss: 5,
        gapChange: 15,
        log: "Ви впіймали ідеальний резонанс машини. Ковзання неймовірно чисте, вода стабільна, швидкість стабільно висока."
      },
      {
        id: "cautious",
        label: "Максимальна акуратність на гальмах",
        effectText: "Швидкість +12, нуль води, ризик втратити перемогу на фініші",
        speedBoost: 12,
        rpmGain: 400,
        waterLoss: 0,
        gapChange: -15,
        log: "Ви дуже рано загальмували. Машина йде як по рейках, але конкурент влаштовує вирішальний спурт!"
      }
    ]
  }
];

const ACHIEVEMENTS_LIST = [
  { id: "gutter_hook", title: "Майстер Канави 🕳️", desc: "Увійти у стічний жолоб на 3 секторі за кермом AE86 Такумі", reward: 120 },
  { id: "water_saver", title: "Шовковий Спуск 💧", desc: "Виграти будь-яку битву з рівнем залишку води понад 85%", reward: 150 },
  { id: "blind_spot_king", title: "Сліпий Лицар 🕶️", desc: "Здійснити витончений обгін у темряві 'Blind Attack' на 3 секторі", reward: 100 },
  { id: "tobacco_legend", title: "Легенда з Сигаретою 🚬", desc: "Досягти фінішу із бездоганним вмістом води 100%!", reward: 250 },
  { id: "redline_screamer", title: "Політ до 11k RPM 🚀", desc: "Витиснути ліміт Group A мотора на фінальних шпильках", reward: 110 },
  { id: "tycoon", title: "Тофу Магнат 💰", desc: "Накопичити понад 500 Tofu-Coins у гаманці", reward: 200 }
];

const QUIZ_QUESTIONS = [
  {
    question: "Яку саме страву або рідину Bunta наливав у стакан Такумі для залікової оцінки стилю?",
    options: ["Чисту джерельну воду", "Японську соєву заправку", "Паливну суміш для ротора", "Холодне саке"],
    correctIdx: 0,
    hint: "Саме вона виливається при крені на сидіння!"
  },
  {
    question: "Який висококласний гоночний мотор отримав AE86 після виходу з ладу старого двигуна?",
    options: ["Rotary 13B-REW", "TRD Racing Formula Group A 4A-GE (20-Valve)", "Nissan RB26DETT Twin-Turbo", "Subaru Boxer EJ20"],
    correctIdx: 1,
    hint: "Мотор з легкістю крутиться до нереальних 11,000 об/хв!"
  },
  {
    question: "Завдяки якому технічному кузовному трюку Такумі подолав інерцію на спусках Акіни?",
    options: ["Повітряний стрибок з обриву", "Зачеп внутрішніх коліс за дощову канаву (Gutter Run)", "Гальмування кузовом у відбійник", "Спуск боком по піщаному узбіччю"],
    correctIdx: 1,
    hint: "Використання гравітаційного зачепу бетонних блоків по краях дороги!"
  },
  {
    question: "Хто ховається за кермом синьої Subaru Impreza, яка без зусиль обігнала AE86 під час звичайного заїзду?",
    options: ["Бунта Фуджівара", "Рьоске Такахаші", "Кейске Такахаші", "Ітсукі Такеучі"],
    correctIdx: 0,
    hint: "Він робить це однією рукою, спокійно запалюючи сигарету!"
  },
  {
    question: "Яка комбінація класичних автомобілів формує непереможні силиProject D?",
    options: ["AE86 Trueno (Downhill) та Mazda RX-7 FD3S (Uphill)", "Nissan GT-R R32 та Honda Civic Type R", "Mazda RX-7 FC3S та Mitsubishi Lancer Evo", "Toyota MR2 та Nissan S15 Silvia"],
    correctIdx: 0,
    hint: "Хачіроку для спусків, а жовтий роторний FD для найважчих підйомів!"
  }
];

export default function DriftSimulatorPage({
  onSelectCharacter,
  onSelectTeam
}: {
  onSelectCharacter: (id: string) => void;
  onSelectTeam: (id: string) => void;
}) {
  // Persistence state
  const [tofuCoins, setTofuCoins] = useState(() => {
    return Number(localStorage.getItem("tofuCoins_v3") || "120");
  });

  const [upgrades, setUpgrades] = useState({
    sportTires: false,
    highRevEngine: false,
    carbonFiberHood: false,
    cupLid: false,
    turbocharger: false
  });

  const [unlockedAchievements, setUnlockedAchievements] = useState<string[]>([]);
  const [achievementPopup, setAchievementPopup] = useState<{ title: string; desc: string } | null>(null);

  // Load persistence logic once
  useEffect(() => {
    const savedUpgrades = localStorage.getItem("simulatorUpgrades_v3");
    if (savedUpgrades) {
      try { setUpgrades(JSON.parse(savedUpgrades)); } catch (e) {}
    }
    const savedAch = localStorage.getItem("unlockedAchievements_v3");
    if (savedAch) {
      try { setUnlockedAchievements(JSON.parse(savedAch)); } catch (e) {}
    }
  }, []);

  // UI tabs in the Setup phase
  const [setupTab, setSetupTab] = useState<"race" | "garage" | "quiz" | "achievements">("race");

  const [sim, setSim] = useState<SimulatorState>({
    stage: "setup",
    driver: null,
    course: null,
    currentSector: 1,
    speed: 0,
    rpm: 800,
    waterLevel: 100,
    distanceGap: -15, // start behind rival
    logs: [],
    totalTime: 0,
    lastActionMessage: ""
  });

  // Fluctuating idle stats in setup stage to look incredibly interactive
  const [setupRpm, setSetupRpm] = useState(850);
  useEffect(() => {
    if (sim.stage !== "setup") return;
    const interval = setInterval(() => {
      const added = Math.floor(Math.random() * 90);
      setSetupRpm(800 + added);
    }, 1200);
    return () => clearInterval(interval);
  }, [sim.stage]);

  // Handle choice step in battle simulator
  const handleMakeChoice = (choiceId: "aggressive" | "tactical" | "cautious") => {
    if (sim.stage !== "racing") return;

    const sectorDetail = SECTOR_SCENARIOS[sim.currentSector - 1];
    const choice = sectorDetail.choices.find((c) => c.id === choiceId)!;

    // Apply driver passive modifications & purchases
    let actualWaterLoss = choice.waterLoss;
    let actualSpeedBoost = choice.speedBoost;
    let actualGapChange = choice.gapChange;

    // 1. Incorporate purchased garage parts
    if (upgrades.cupLid) {
      actualWaterLoss = Math.round(actualWaterLoss * 0.45); // Seal reduces water loss by 55%
    }
    if (upgrades.sportTires) {
      actualWaterLoss = Math.round(actualWaterLoss * 0.8); // Grippier drift reduces spills
      if (choiceId === "cautious" || choiceId === "tactical") {
        actualGapChange += 4; // Better traction
      }
    }
    if (upgrades.carbonFiberHood) {
      actualSpeedBoost += 8; // Lighter weight gives speed
    }
    if (upgrades.highRevEngine) {
      if (choiceId === "aggressive") {
        actualSpeedBoost += 12; // High end power
      }
    }
    if (upgrades.turbocharger) {
      if (choiceId === "aggressive") {
        actualGapChange += 10; // Forced induction catapults forward
      }
    }

    // 2. Class driver custom modifiers
    if (sim.driver?.id === "takumi") {
      actualWaterLoss = Math.round(actualWaterLoss * 0.7); // Tofu delivery master
      if (sim.currentSector === 3 && choiceId === "aggressive") {
        actualSpeedBoost += 15; // legendary Gutter run booster
        actualGapChange += 10;
        triggerAchievement("gutter_hook");
      }
    } else if (sim.driver?.id === "ryosuke") {
      actualGapChange += 5; // Tactical strategist pulls ahead safely
      actualWaterLoss = Math.round(actualWaterLoss * 0.82);
    } else if (sim.driver?.id === "keisuke") {
      actualSpeedBoost += 10; // High speed power
      if (choiceId === "aggressive") {
        actualSpeedBoost += 15;
      }
    } else if (sim.driver?.id === "shingo") {
      actualGapChange += 8; // Brutal aggression
      actualWaterLoss = Math.round(actualWaterLoss * 1.35); // Messy water control
    } else if (sim.driver?.id === "shinji") {
      actualWaterLoss = Math.round(actualWaterLoss * 0.6); // brakeless smoothness
    }

    // Check achievement triggers during play
    if (sim.currentSector === 3 && choiceId === "tactical") {
      // Blind attack track choice
      triggerAchievement("blind_spot_king");
    }
    if (sim.currentSector === 4 && choiceId === "aggressive" && upgrades.highRevEngine) {
      triggerAchievement("redline_screamer");
    }

    const nextWater = Math.max(0, sim.waterLevel - actualWaterLoss);
    const nextSpeed = Math.min(260, 60 + actualSpeedBoost + Math.floor(Math.random() * 10));
    
    // Calculate rev meter depending on if they have racing engines
    const maxRpmCap = upgrades.highRevEngine ? 11500 : 9000;
    const nextRpm = Math.min(maxRpmCap, 4500 + choice.rpmGain + (upgrades.highRevEngine ? 1000 : 0));
    const nextGap = sim.distanceGap + actualGapChange;
    const nextSector = sim.currentSector + 1;

    // Play arcade tire & engine audio synthesizer
    sfx.playDriftScreech();
    sfx.playEngineRev(nextRpm);

    // Calculate time elapsed based on speed of choice
    const sectorDistanceMeters = 1800; // 1.8km per sector roughly
    const sectorTimeSeconds = Math.round((sectorDistanceMeters / (nextSpeed / 3.6)) * 10) / 10;
    const nextTotalTime = Math.round((sim.totalTime + sectorTimeSeconds) * 10) / 10;

    const actionText = `[Сектор ${sim.currentSector}] ` + choice.log + ` (Швидкість: ${nextSpeed} км/год, Регулятор води: -${actualWaterLoss}мл)`;

    // Check if it was the final sector
    if (sim.currentSector === 4) {
      setTimeout(() => {
        const isVictorious = nextGap >= 0; // finished ahead or level
        
        let earned = isVictorious ? 100 : 30;
        let bonusLog = "";
        
        // Evaluate water conservation Achievements
        if (isVictorious && nextWater >= 85) {
          triggerAchievement("water_saver");
        }
        if (nextWater === 100) {
          triggerAchievement("tobacco_legend");
          earned += 100;
          bonusLog = " (+100 Tofu-Coins: Perfect 100% Water Spill Bonus!)";
        }

        const nextTofuCoins = tofuCoins + earned;
        setTofuCoins(nextTofuCoins);
        localStorage.setItem("tofuCoins_v3", String(nextTofuCoins));

        if (nextTofuCoins >= 500) {
          triggerAchievement("tycoon");
        }

        if (isVictorious) {
          sfx.playChimeEffect([523.25, 659.25, 783.99, 1046.5]); // Victory scale tones
        } else {
          sfx.playEngineRev(1000); // Defeat low engine sound
        }

        setSim((prev) => ({
          ...prev,
          waterLevel: nextWater,
          speed: nextSpeed,
          rpm: nextRpm,
          distanceGap: nextGap,
          totalTime: nextTotalTime,
          logs: [actionText, ...prev.logs, `[РЕЗУЛЬТАТ] Ви отримали +${earned} Tofu-Coins!${bonusLog}`],
          stage: isVictorious ? "victory" : "game_over",
          lastActionMessage: isVictorious
            ? "ПЕРЕМОГА! Опонент лишився позаду в хмарі вашого димлячого вихлопу!"
            : "ПОРАЗКА. Конкурент перехопив ініціативу і фінішував першим."
        }));
      }, 800);
    } else {
      setSim((prev) => ({
        ...prev,
        currentSector: nextSector,
        waterLevel: nextWater,
        speed: nextSpeed,
        rpm: nextRpm,
        distanceGap: nextGap,
        totalTime: nextTotalTime,
        lastActionMessage: choice.log,
        logs: [actionText, ...prev.logs],
      }));
    }
  };

  // Helper trigger for popup notification
  const triggerAchievement = (id: string) => {
    setUnlockedAchievements((prev) => {
      if (prev.includes(id)) return prev;
      const updated = [...prev, id];
      localStorage.setItem("unlockedAchievements_v3", JSON.stringify(updated));

      const found = ACHIEVEMENTS_LIST.find((a) => a.id === id);
      if (found) {
        setAchievementPopup({ title: found.title, desc: found.desc });
        sfx.playChimeEffect([523.25, 587.33, 659.25, 783.99, 987.77, 1046.5]); // Glorious arpeggio

        // Add coin reward
        setTofuCoins((coins) => {
          const nextCoins = coins + found.reward;
          localStorage.setItem("tofuCoins_v3", String(nextCoins));
          return nextCoins;
        });

        // Clear after 4s
        setTimeout(() => setAchievementPopup(null), 4000);
      }
      return updated;
    });
  };

  // Upgrades buying handler
  const handleBuyUpgrade = (key: keyof typeof upgrades, price: number) => {
    if (tofuCoins >= price && !upgrades[key]) {
      const nextCoins = tofuCoins - price;
      setTofuCoins(nextCoins);
      localStorage.setItem("tofuCoins_v3", String(nextCoins));

      const updatedUpgrades = { ...upgrades, [key]: true };
      setUpgrades(updatedUpgrades);
      localStorage.setItem("simulatorUpgrades_v3", JSON.stringify(updatedUpgrades));

      sfx.playChimeEffect([330, 440, 660, 880]); // Sweet shopping tune

      if (nextCoins >= 500) {
        triggerAchievement("tycoon");
      }
    }
  };

  // Start the racing sequence
  const startSimulation = (selectedDriver: Character, selectedCourse: Course) => {
    const startLog = `[СТАРТ] Дуель на перевалі ${selectedCourse.nameUk} розпочато! Ваша машина: ${selectedDriver.carName}. На старті ви відстаєте на 15 метрів.`;
    sfx.playEngineRev(4500);
    setSim({
      stage: "racing",
      driver: selectedDriver,
      course: selectedCourse,
      currentSector: 1,
      speed: 80,
      rpm: 3800,
      waterLevel: 100,
      distanceGap: -15,
      logs: [startLog],
      totalTime: 0,
      lastActionMessage: "Суперники вишикувалися на старт-лінії. Суддя махає прапором... ПЕДАЛЬ У ПІДЛОГУ!"
    });
  };

  // Turn back to setup
  const resetSimulation = () => {
    sfx.playEngineRev(800);
    setSim({
      stage: "setup",
      driver: null,
      course: null,
      currentSector: 1,
      speed: 0,
      rpm: 800,
      waterLevel: 100,
      distanceGap: -15,
      logs: [],
      totalTime: 0,
      lastActionMessage: ""
    });
  };

  // Setup options
  const [setupDriverId, setSetupDriverId] = useState("takumi");
  const [setupCourseId, setSetupCourseId] = useState("akina");

  const selectedDriver = CHARACTERS.find(c => c.id === setupDriverId) || CHARACTERS[0];
  const selectedCourse = COURSES.find(c => c.id === setupCourseId) || COURSES[0];
  const activeRival = RIVALS[selectedCourse.id] || { name: "Keisuke Takahashi", car: "Mazda FD3S", skill: "Rotary Power attack" };

  // Manual engine rev widget in setup tab
  const handleManualRev = () => {
    sfx.playEngineRev(4000 + Math.floor(Math.random() * 5500));
  };

  // Trivia Quiz States
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizSelected, setQuizSelected] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [quizCompleted, setQuizCompleted] = useState(false);

  const handleAnswerSubmit = () => {
    if (quizSelected === null) return;
    setQuizSubmitted(true);
    const isCorrect = quizSelected === QUIZ_QUESTIONS[quizIdx].correctIdx;
    if (isCorrect) {
      setQuizScore((s) => s + 1);
      const nextCoins = tofuCoins + 30; // +30 Tofu-Coins per correct answer!
      setTofuCoins(nextCoins);
      localStorage.setItem("tofuCoins_v3", String(nextCoins));
      sfx.playChimeEffect([440, 554.37, 659.25, 880]); // Correct answer tune
    } else {
      sfx.playEngineRev(1500); // Incorrect groan
    }
  };

  const handleNextQuizQuestion = () => {
    setQuizSelected(null);
    setQuizSubmitted(false);
    if (quizIdx < QUIZ_QUESTIONS.length - 1) {
      setQuizIdx((prev) => prev + 1);
    } else {
      setQuizCompleted(true);
    }
  };

  const resetQuizQuiz = () => {
    setQuizIdx(0);
    setQuizSelected(null);
    setQuizSubmitted(false);
    setQuizScore(0);
    setQuizCompleted(false);
  };

  return (
    <div className="space-y-6">
      {/* UI Notification Alert for unlocked Trophies */}
      <AnimatePresence>
        {achievementPopup && (
          <motion.div
            initial={{ opacity: 0, x: 100, y: -20 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, x: 120, y: -20 }}
            className="fixed top-6 right-6 z-50 max-w-sm bg-neutral-950 border-2 border-yellow-500 rounded-2xl p-5 shadow-2xl flex items-start gap-4"
          >
            <div className="rounded-full bg-yellow-500/10 p-2.5 text-yellow-500 shrink-0 select-none text-2xl animate-bounce">
              🏆
            </div>
            <div>
              <p className="text-[9px] font-mono text-yellow-500 tracking-widest uppercase font-black">Досягнення отримано!</p>
              <h4 className="font-extrabold text-sm text-white mt-0.5">{achievementPopup.title}</h4>
              <p className="text-xs text-zinc-400 mt-1">{achievementPopup.desc}</p>
              <div className="mt-2.5 inline-flex items-center gap-1.5 text-[10px] bg-yellow-500/10 text-yellow-500 px-2.5 py-1 rounded-md border border-yellow-500/20 font-mono">
                <Coins className="w-3.5 h-3.5" /> +БОНУС ДО КОЙНІВ!
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Page Ribbon Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#1a1a1a] pb-6">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-tight text-white flex items-center gap-2">
            <Flame className="text-[#ff3e3e] w-8 h-8 animate-pulse" /> Стрітрейсинг Симулятор & Тюнінг Гараж
          </h1>
          <p className="text-xs text-zinc-400 mt-2 max-w-xl font-sans leading-relaxed">
            Сідайте за кермо AE86, заробляйте Tofu-Coins на дріфті або вікторині, купуйте краще спортивне залізо та спробуйте проїхати небезпечні ділянки без жодної пролитої краплі води!
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-2 bg-[#0d0d0d] border border-[#222] px-4 py-3 rounded-2xl select-none">
            <Coins className="w-5 h-5 text-yellow-400 animate-pulse" />
            <div className="font-mono">
              <span className="text-[9px] text-zinc-500 uppercase block leading-none">Мій Гаманець</span>
              <span className="text-base font-black text-white">{tofuCoins} <span className="text-yellow-400 text-xs text-glow-red">TC</span></span>
            </div>
          </div>
          <div className="hidden sm:block font-mono text-[9px] tracking-widest text-[#ff3e3e] bg-black border border-zinc-900 px-3 py-3 rounded-2xl">
            🕹️ STAGE BATTLE SIMULATOR 3.0
          </div>
        </div>
      </div>

      {sim.stage === "setup" && (
        <div className="space-y-6">
          {/* Bento Subtabs Navigation bar for setup */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 p-1.5 bg-[#0a0a0a] border border-[#1a1a1a] rounded-2xl">
            <button
              onClick={() => { setSetupTab("race"); sfx.playChimeEffect([440]); }}
              className={`py-3 rounded-xl font-mono text-xs uppercase tracking-wider font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                setupTab === "race" 
                  ? "bg-[#ff3e3e]/10 text-white border border-[#ff3e3e]/30 shadow-md" 
                  : "text-zinc-500 hover:text-white"
              }`}
            >
              <Play className="w-4 h-4 fill-current" /> 1. Перегони (Race)
            </button>
            <button
              onClick={() => { setSetupTab("garage"); sfx.playChimeEffect([554]); }}
              className={`py-3 rounded-xl font-mono text-xs uppercase tracking-wider font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                setupTab === "garage" 
                  ? "bg-[#ff3e3e]/10 text-white border border-[#ff3e3e]/30 shadow-md" 
                  : "text-zinc-500 hover:text-white"
              }`}
            >
              <Hammer className="w-4 h-4" /> 2. Тюнінг-Гараж
            </button>
            <button
              onClick={() => { setSetupTab("quiz"); sfx.playChimeEffect([659]); }}
              className={`py-3 rounded-xl font-mono text-xs uppercase tracking-wider font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                setupTab === "quiz" 
                  ? "bg-[#ff3e3e]/10 text-white border border-[#ff3e3e]/30 shadow-md" 
                  : "text-zinc-500 hover:text-white"
              }`}
            >
              <HelpCircle className="w-4 h-4" /> 3. Вікторина
            </button>
            <button
              onClick={() => { setSetupTab("achievements"); sfx.playChimeEffect([783]); }}
              className={`py-3 rounded-xl font-mono text-xs uppercase tracking-wider font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                setupTab === "achievements" 
                  ? "bg-[#ff3e3e]/10 text-white border border-[#ff3e3e]/30 shadow-md" 
                  : "text-zinc-500 hover:text-white"
              }`}
            >
              <Award className="w-4 h-4" /> 4. Досягнення ({unlockedAchievements.length})
            </button>
          </div>

          <AnimatePresence mode="wait">
            
            {/* RACE CONFIGURATOR TAB */}
            {setupTab === "race" && (
              <motion.div
                key="race"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start"
              >
                {/* Driver select card */}
                <div className="xl:col-span-6 bg-[#0a0a0a] rounded-2xl border border-[#1a1a1a] p-6 space-y-6">
                  <div className="flex items-center gap-2 pb-3 border-b border-[#1a1a1a]">
                    <span className="w-5 h-5 flex justify-center items-center text-xs bg-[#ff3e3e] text-white font-bold rounded-full">1</span>
                    <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">Оберіть Стрітрейсера</h3>
                  </div>

                  <div className="grid grid-cols-2 gap-2 max-h-[290px] overflow-y-auto pr-1">
                    {CHARACTERS.map((char) => {
                      const isSelected = char.id === setupDriverId;
                      return (
                        <button
                          key={char.id}
                          onClick={() => { setSetupDriverId(char.id); sfx.playEngineRev(1200 + Math.random() * 800); }}
                          className={`p-3 rounded-xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
                            isSelected ? "bg-[#ff3e3e]/10 border-[#ff3e3e]/50 shadow-md" : "bg-[#0c0c0c] border-[#1a1a1a] hover:bg-[#111]"
                          }`}
                        >
                          <span className="text-2xl">{char.avatarUrl}</span>
                          <div className="truncate">
                            <p className="font-extrabold text-xs text-white truncate">{char.nameUk.split(" ")[0]} {char.nameUk.split(" ")[1] || ""}</p>
                            <p className="text-[9px] font-mono text-zinc-550 truncate mt-0.5">{char.carName.split(" ")[0]} {char.carName.split(" ")[1] || ""}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Selected Driver Specs Preview Card */}
                  <div className="bg-[#0c0c0c] border border-[#1a1a1a] rounded-xl p-4 space-y-3">
                    <div className="flex justify-between items-start">
                      <p className="text-xs font-mono text-zinc-500 uppercase font-bold">Пасивні гоночні риси водія:</p>
                      <span className="text-xs font-mono text-[#ff3e3e] font-extrabold">{selectedDriver.nickname.split(" / ")[0]}</span>
                    </div>
                    <p className="text-xs text-gray-400 leading-relaxed font-sans">
                      {selectedDriver.id === "takumi" && <span className="text-[#ff3e3e] font-bold">🥇 Шовковий дрифтер:</span>}
                      {selectedDriver.id === "ryosuke" && <span className="text-[#ff3e3e] font-bold">🧠 Комп'ютерний розрахунок:</span>}
                      {selectedDriver.id === "keisuke" && <span className="text-[#ff3e3e] font-bold">🔥 Роторний ураган:</span>}
                      {selectedDriver.id === "bunta" && <span className="text-[#ff3e3e] font-bold">🚬 Абсолютне божество:</span>}
                      {" "}
                      {selectedDriver.id === "takumi" ? "Проливає воду на 30% менше під час екстремального зносу! Отримує значні переваги швидкості при дрифті в стічну канаву на 3 секторі." : ""}
                      {selectedDriver.id === "ryosuke" ? "Стабільніша гоночна траєкторія знижує ризик розвертання та підвищує стабільність відстані до суперника." : ""}
                      {selectedDriver.id === "keisuke" ? "Неймовірний підхоплення на прямих ділянках і виході з апексу підвищує загальну швидкість." : ""}
                      {selectedDriver.id !== "takumi" && selectedDriver.id !== "ryosuke" && selectedDriver.id !== "keisuke" ? "Ідеально адаптований до заносів високої щільності, чудовий баланс підвіски під час заносу." : ""}
                    </p>
                  </div>
                </div>

                {/* Course Selection Panel */}
                <div className="xl:col-span-6 space-y-6">
                  <div className="bg-[#0a0a0a] rounded-2xl border border-[#1a1a1a] p-6 space-y-6">
                    <div className="flex items-center gap-2 pb-3 border-b border-[#1a1a1a]">
                      <span className="w-5 h-5 flex justify-center items-center text-xs bg-[#ff3e3e] text-white font-bold rounded-full">2</span>
                      <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">Оберіть Гірський Перевал (Grip/Drift)</h3>
                    </div>

                    <div className="grid grid-cols-2 gap-2 max-h-[190px] overflow-y-auto pr-1">
                      {COURSES.map((course) => {
                        const isSelected = course.id === setupCourseId;
                        return (
                          <button
                            key={course.id}
                            onClick={() => { setSetupCourseId(course.id); sfx.playDriftScreech(); }}
                            className={`p-3 rounded-xl border text-left flex items-center justify-between gap-2 transition-all cursor-pointer ${
                              isSelected ? "bg-[#ff3e3e]/10 border-[#ff3e3e]/50 shadow-md" : "bg-[#0c0c0c] border-[#1a1a1a] hover:bg-[#111]"
                            }`}
                          >
                            <div>
                              <p className="font-extrabold text-xs text-white truncate">{course.nameUk.split(" (")[0]}</p>
                              <p className="text-[9px] font-mono text-zinc-500 truncate">{course.lengthKm} км • {course.hairpins} шпильок</p>
                            </div>
                            <span className="text-[10px] font-mono font-black text-[#ff3e3e]">⭐{course.difficulty}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Opponent rival profile widget */}
                    <div className="bg-[#111] p-5 border border-[#222] rounded-xl flex items-center justify-between gap-4 relative overflow-hidden">
                      <div className="absolute top-0 right-0 h-24 w-24 rounded-full bg-red-650/5 blur-xl pointer-events-none" />
                      <div className="space-y-1.5 relative z-10">
                        <span className="text-[8px] font-mono bg-red-650/10 text-[#ff3e3e] px-2 py-0.5 rounded border border-[#ff3e3e]/20 uppercase tracking-widest font-black">Ваш суперник для перегонів:</span>
                        <p className="text-base font-black text-white italic tracking-tight">{activeRival.name}</p>
                        <p className="text-[10px] font-mono text-zinc-400">Транспорт: {activeRival.car}</p>
                      </div>
                      <div className="hidden sm:flex flex-col items-end gap-1 font-mono text-[9px] text-zinc-550 shrink-0 select-none">
                        <span className="text-[#ff3e3e] font-extrabold">УНІКАЛЬНИЙ ТРЮК:</span>
                        <span>{activeRival.skill}</span>
                      </div>
                    </div>
                  </div>

                  {/* Launch CTA & Engine accelerator simulator */}
                  <div className="flex flex-col sm:flex-row bg-[#0a0a0a] rounded-2xl border border-[#1a1a1a] p-5 items-center justify-between gap-4">
                    <div className="flex items-center gap-3 font-mono text-xs select-none">
                      <button
                        onClick={handleManualRev}
                        className="p-3 bg-zinc-900 hover:bg-[#ff3e3e] hover:text-white rounded-xl border border-zinc-800 text-zinc-400 transition-all font-mono text-[10px] uppercase font-black cursor-pointer leading-tight"
                      >
                        ГАЗУВАТИ! 🏎️
                      </button>
                      <div>
                        <p className="font-bold text-white uppercase text-[9px]">Тахометр готовий:</p>
                        <p className="text-zinc-400">{setupRpm} об/хв <span className="text-[#ff3e3e]/60 font-black tracking-widest">(GAS IDLE)</span></p>
                      </div>
                    </div>

                    <button
                      onClick={() => startSimulation(selectedDriver, selectedCourse)}
                      className="px-6 py-4 rounded-xl bg-[#ff3e3e] hover:bg-red-500 text-white font-black italic tracking-wider text-sm uppercase transition-all duration-300 transform hover:scale-102 flex items-center gap-2 cursor-pointer shadow-lg w-full sm:w-auto text-center justify-center border-b-4 border-red-700 active:translate-y-0.5"
                    >
                      <Play className="w-4 h-4 fill-white" /> СТАРТУВАТИ ДУЕЛЬ
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* TUNING GARAGE SHOP TAB */}
            {setupTab === "garage" && (
              <motion.div
                key="garage"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-2xl p-6 md:p-8 space-y-6"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#1a1a1a] pb-4">
                  <div>
                    <h3 className="text-lg font-black text-white uppercase">🛠️ Гараж уличних засобів: Тюнінг Акіни</h3>
                    <p className="text-xs text-zinc-400 mt-1">Використовуйте накопичені TC (Tofu-Coins) для модифікації вашого залізничного боліда. Покращення безпосередньо впливають на характеристики швидкості, обертів і води у склянці.</p>
                  </div>
                  <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl px-4 py-2 font-mono text-xs text-yellow-500 flex items-center gap-1.5 shrink-0 self-start">
                    <Coins className="w-4 h-4 animate-bounce" /> Доступно: {tofuCoins} TC
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  
                  {/* Upgrade block 1 */}
                  <div className="bg-[#0c0c0c] border border-[#1a1a1a] rounded-2xl p-5 space-y-4 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex justify-between items-start">
                        <span className="p-2.5 bg-[#ff3e3e]/15 text-[#ff3e3e] rounded-xl font-bold select-none">🛞</span>
                        <span className="text-[10px] font-mono text-zinc-500 bg-zinc-900 border border-zinc-805 px-2 py-0.5 rounded font-bold uppercase">Підвіска</span>
                      </div>
                      <h4 className="text-sm font-extrabold text-white uppercase tracking-tight">Спортивні шини ADVAN RS</h4>
                      <p className="text-xs font-sans text-gray-400 leading-relaxed">
                        Покращене зчеплення з асфальтним покриттям на шпильках. Зменшує ймовірність бризок зі склянки на <span className="text-emerald-400 font-bold">-20%</span> та підвищує стабільність траєкторії.
                      </p>
                    </div>
                    <div className="pt-2">
                      {upgrades.sportTires ? (
                        <div className="w-full text-center py-2.5 bg-zinc-900 text-zinc-400 border border-zinc-800 rounded-xl text-xs font-mono font-black flex items-center justify-center gap-1">
                          <Check className="w-4 h-4 text-emerald-400" /> УСТАНОВЛЕНО
                        </div>
                      ) : (
                        <button
                          disabled={tofuCoins < 80}
                          onClick={() => handleBuyUpgrade("sportTires", 80)}
                          className={`w-full text-center py-2.5 rounded-xl text-xs font-mono font-bold transition-all ${
                            tofuCoins >= 80 
                              ? "bg-yellow-500 hover:bg-yellow-400 text-black cursor-pointer shadow-md" 
                              : "bg-zinc-900 text-zinc-650 cursor-not-allowed"
                          }`}
                        >
                          КУПИТИ ЗА 80 TC
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Upgrade block 2 */}
                  <div className="bg-[#0c0c0c] border border-[#1a1a1a] rounded-2xl p-5 space-y-4 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex justify-between items-start">
                        <span className="p-2.5 bg-[#ff3e3e]/15 text-[#ff3e3e] rounded-xl font-bold select-none">🥤</span>
                        <span className="text-[10px] font-mono text-zinc-500 bg-zinc-900 border border-zinc-805 px-2 py-0.5 rounded font-bold uppercase">Підстаканник</span>
                      </div>
                      <h4 className="text-sm font-extrabold text-white uppercase tracking-tight">Герметична кришка для стакана</h4>
                      <p className="text-xs font-sans text-gray-400 leading-relaxed">
                        Спеціальне ущільнювальне кільце для стакана води Фуджівари. Нейтралізує <span className="text-emerald-400 font-bold">-55%</span> загального витоку води під час будь-яких екстремальних маневрів!
                      </p>
                    </div>
                    <div className="pt-2">
                      {upgrades.cupLid ? (
                        <div className="w-full text-center py-2.5 bg-zinc-900 text-zinc-400 border border-zinc-800 rounded-xl text-xs font-mono font-black flex items-center justify-center gap-1">
                          <Check className="w-4 h-4 text-emerald-400" /> УСТАНОВЛЕНО
                        </div>
                      ) : (
                        <button
                          disabled={tofuCoins < 100}
                          onClick={() => handleBuyUpgrade("cupLid", 100)}
                          className={`w-full text-center py-2.5 rounded-xl text-xs font-mono font-bold transition-all ${
                            tofuCoins >= 100 
                              ? "bg-yellow-500 hover:bg-yellow-400 text-black cursor-pointer shadow-md" 
                              : "bg-zinc-900 text-zinc-650 cursor-not-allowed"
                          }`}
                        >
                          КУПИТИ ЗА 100 TC
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Upgrade block 3 */}
                  <div className="bg-[#0c0c0c] border border-[#1a1a1a] rounded-2xl p-5 space-y-4 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex justify-between items-start">
                        <span className="p-2.5 bg-[#ff3e3e]/15 text-[#ff3e3e] rounded-xl font-bold select-none">🏎️</span>
                        <span className="text-[10px] font-mono text-zinc-500 bg-zinc-900 border border-zinc-805 px-2 py-0.5 rounded font-bold uppercase">Кузов</span>
                      </div>
                      <h4 className="text-sm font-extrabold text-white uppercase tracking-tight">Полегшений карбоновий капот</h4>
                      <p className="text-xs font-sans text-gray-400 leading-relaxed">
                        Повністю карбонова кришка двигуна зменшує інерційний крен. Гарантує стабільний додатковий буст швидкості <span className="text-emerald-400 font-bold">+8 км/год</span> до кожного тактичного рішення.
                      </p>
                    </div>
                    <div className="pt-2">
                      {upgrades.carbonFiberHood ? (
                        <div className="w-full text-center py-2.5 bg-zinc-900 text-zinc-400 border border-zinc-800 rounded-xl text-xs font-mono font-black flex items-center justify-center gap-1">
                          <Check className="w-4 h-4 text-emerald-400" /> УСТАНОВЛЕНО
                        </div>
                      ) : (
                        <button
                          disabled={tofuCoins < 150}
                          onClick={() => handleBuyUpgrade("carbonFiberHood", 150)}
                          className={`w-full text-center py-2.5 rounded-xl text-xs font-mono font-bold transition-all ${
                            tofuCoins >= 150 
                              ? "bg-yellow-500 hover:bg-yellow-400 text-black cursor-pointer shadow-md" 
                              : "bg-zinc-900 text-zinc-650 cursor-not-allowed"
                          }`}
                        >
                          КУПИТИ ЗА 150 TC
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Upgrade block 4 */}
                  <div className="bg-[#0c0c0c] border border-[#1a1a1a] rounded-2xl p-5 space-y-4 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex justify-between items-start">
                        <span className="p-2.5 bg-[#ff3e3e]/15 text-[#ff3e3e] rounded-xl font-bold select-none">⚙️</span>
                        <span className="text-[10px] font-mono text-zinc-500 bg-zinc-900 border border-zinc-805 px-2 py-0.5 rounded font-bold uppercase">Мотор</span>
                      </div>
                      <h4 className="text-sm font-extrabold text-white uppercase tracking-tight">TRD Group A 20V (11,000 RPM)</h4>
                      <p className="text-xs font-sans text-gray-400 leading-relaxed">
                        Гоночний ураган під вашим капотом! Дозволяє безпечно долати червону відсічку обертів, розганяючи до <span className="text-[#ff3e3e] font-bold">11,500 RPM</span> та дає <span className="text-emerald-400 font-bold">+12 км/год</span> при агресивній їзді.
                      </p>
                    </div>
                    <div className="pt-2">
                      {upgrades.highRevEngine ? (
                        <div className="w-full text-center py-2.5 bg-zinc-900 text-zinc-400 border border-zinc-800 rounded-xl text-xs font-mono font-black flex items-center justify-center gap-1">
                          <Check className="w-4 h-4 text-emerald-400" /> УСТАНОВЛЕНО
                        </div>
                      ) : (
                        <button
                          disabled={tofuCoins < 250}
                          onClick={() => handleBuyUpgrade("highRevEngine", 250)}
                          className={`w-full text-center py-2.5 rounded-xl text-xs font-mono font-bold transition-all ${
                            tofuCoins >= 250 
                              ? "bg-yellow-500 hover:bg-yellow-400 text-black cursor-pointer shadow-md" 
                              : "bg-zinc-900 text-zinc-650 cursor-not-allowed"
                          }`}
                        >
                          КУПИТИ ЗА 250 TC
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Upgrade block 5 */}
                  <div className="bg-[#0c0c0c] border border-[#1a1a1a] rounded-2xl p-5 space-y-4 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex justify-between items-start">
                        <span className="p-2.5 bg-[#ff3e3e]/15 text-[#ff3e3e] rounded-xl font-bold select-none">⚡</span>
                        <span className="text-[10px] font-mono text-zinc-500 bg-zinc-900 border border-zinc-805 px-2 py-0.5 rounded font-bold uppercase">Турбо</span>
                      </div>
                      <h4 className="text-sm font-extrabold text-white uppercase tracking-tight">Божественний Турбонаддув STi</h4>
                      <p className="text-xs font-sans text-gray-400 leading-relaxed">
                        Оптимізоване нагнітання повітря під тиском. Збільшує приріст відстані від конкурента при виборі агресивних ходів на додаткові <span className="text-emerald-400 font-bold font-mono">+10м</span>.
                      </p>
                    </div>
                    <div className="pt-2">
                      {upgrades.turbocharger ? (
                        <div className="w-full text-center py-2.5 bg-zinc-900 text-zinc-400 border border-zinc-800 rounded-xl text-xs font-mono font-black flex items-center justify-center gap-1">
                          <Check className="w-4 h-4 text-emerald-400" /> УСТАНОВЛЕНО
                        </div>
                      ) : (
                        <button
                          disabled={tofuCoins < 300}
                          onClick={() => handleBuyUpgrade("turbocharger", 300)}
                          className={`w-full text-center py-2.5 rounded-xl text-xs font-mono font-bold transition-all ${
                            tofuCoins >= 300 
                              ? "bg-yellow-500 hover:bg-yellow-400 text-black cursor-pointer shadow-md" 
                              : "bg-zinc-900 text-zinc-650 cursor-not-allowed"
                          }`}
                        >
                          КУПИТИ ЗА 300 TC
                        </button>
                      )}
                    </div>
                  </div>

                </div>
              </motion.div>
            )}

            {/* TRIVIA LORE QUIZ BLOCK */}
            {setupTab === "quiz" && (
              <motion.div
                key="quiz"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-2xl p-6 md:p-8 space-y-6"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#1a1a1a] pb-4">
                  <div>
                    <h3 className="text-lg font-black text-white uppercase italic">📚 Акіна Сквер: Інтелектуальна Вікторина</h3>
                    <p className="text-xs text-zinc-400 mt-1">Доведіть, що ви справжній знавець вуличних перегонів Initial D! Кожна правильна відповідь дарує <span className="text-yellow-400 font-bold">+30 Tofu-Coins</span> прямісінько до вашого гаражного бюджету!</p>
                  </div>
                  <div className="font-mono text-[9px] text-[#ff3e3e] border border-[#ff3e3e]/30 px-3 py-1.5 rounded-lg bg-[#ff3e3e]/5 block tracking-widest uppercase shrink-0">
                    КОЙН-БУСТЕР РЕЖИМ
                  </div>
                </div>

                {!quizCompleted ? (
                  <div className="space-y-6">
                    <div className="flex justify-between items-center bg-[#0d0d0d] p-3 rounded-xl border border-zinc-900 font-mono text-[10px]">
                      <span className="text-zinc-500 font-bold uppercase">Питання {quizIdx + 1} з {QUIZ_QUESTIONS.length}</span>
                      <span className="text-[#ff3e3e]">Отримано Койнів за забіг: {quizScore * 30} TC</span>
                    </div>

                    <div className="space-y-4">
                      <h4 className="text-base font-black text-zinc-100 tracking-tight leading-relaxed">
                        {QUIZ_QUESTIONS[quizIdx].question}
                      </h4>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                        {QUIZ_QUESTIONS[quizIdx].options.map((opt, i) => {
                          const isSelected = quizSelected === i;
                          const isCorrect = i === QUIZ_QUESTIONS[quizIdx].correctIdx;
                          let btnStyle = "bg-[#0d0d0d] border-[#1a1a1a] text-zinc-300 hover:bg-[#111] hover:border-zinc-700";
                          
                          if (quizSubmitted) {
                            if (isCorrect) {
                              btnStyle = "bg-emerald-500/10 border-emerald-500/50 text-emerald-400 font-bold";
                            } else if (isSelected) {
                              btnStyle = "bg-red-500/10 border-red-500/50 text-red-400 font-bold";
                            } else {
                              btnStyle = "bg-[#090909] border-zinc-900 text-zinc-650 cursor-not-allowed";
                            }
                          } else if (isSelected) {
                            btnStyle = "bg-[#ff3e3e]/10 border-[#ff3e3e] text-white font-bold";
                          }

                          return (
                            <button
                              key={i}
                              disabled={quizSubmitted}
                              onClick={() => { setQuizSelected(i); sfx.playChimeEffect([330 + i * 50]); }}
                              className={`p-4 rounded-xl border text-left text-xs transition-all duration-200 cursor-pointer ${btnStyle}`}
                            >
                              <span className="font-mono text-[10px] text-[#ff3e3e] mr-2 font-bold select-none">[0{i+1}]</span>
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Hint widget */}
                    <div className="bg-[#111] p-3 rounded-lg border border-[#222] text-[11px] font-sans text-zinc-400 flex items-center gap-2 select-none">
                      <span className="text-yellow-500 font-bold">💡 ПІДКАЗКА:</span>
                      <span>{QUIZ_QUESTIONS[quizIdx].hint}</span>
                    </div>

                    <div className="flex justify-end pt-2">
                      {!quizSubmitted ? (
                        <button
                          disabled={quizSelected === null}
                          onClick={handleAnswerSubmit}
                          className={`px-5 py-3 rounded-xl font-mono text-xs uppercase font-extrabold tracking-widest flex items-center gap-1.5 transition-all ${
                            quizSelected !== null 
                              ? "bg-[#ff3e3e] hover:bg-red-500 text-white cursor-pointer" 
                              : "bg-zinc-900 text-zinc-700 cursor-not-allowed"
                          }`}
                        >
                          ВІДПОВІСТИ <ArrowRight className="w-4 h-4" />
                        </button>
                      ) : (
                        <button
                          onClick={handleNextQuizQuestion}
                          className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs uppercase font-extrabold tracking-widest flex items-center gap-1.5 cursor-pointer"
                        >
                          {quizIdx === QUIZ_QUESTIONS.length - 1 ? "ЗАВЕРШИТИ" : "НАСТУПНЕ ПИТАННЯ"} <ChevronRight className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="max-w-md mx-auto text-center py-6 space-y-6 select-none">
                    <span className="text-5xl animate-bounce inline-block">🎓</span>
                    <div className="space-y-2">
                      <h4 className="text-xl font-black text-white uppercase italic">ВІКТОРИНУ ЗАВЕРШЕНО!</h4>
                      <p className="text-xs text-zinc-400 font-mono">
                        Результат тесту знань кубку: <span className="text-white font-extrabold">{quizScore} з {QUIZ_QUESTIONS.length}</span> правильних відповідей!
                      </p>
                      <p className="text-xs text-[#ff3e3e] font-mono font-bold mt-1">
                        Ви заробили в гаманець: <span className="text-yellow-400 text-sm font-black text-glow-red">+{quizScore * 30} Tofu-Coins!</span>
                      </p>
                    </div>

                    <div className="flex justify-center gap-2">
                      <button
                        onClick={resetQuizQuiz}
                        className="px-5 py-3 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-300 font-mono text-xs uppercase font-bold rounded-xl transition-colors cursor-pointer"
                      >
                        СПРОБУВАТИ ЗНОВУ
                      </button>
                      <button
                        onClick={() => { setSetupTab("race"); sfx.playChimeEffect([440, 520, 660]); }}
                        className="px-5 py-3 bg-[#ff3e3e] hover:bg-red-500 text-white font-mono text-xs uppercase font-extrabold rounded-xl tracking-widest transition-all cursor-pointer inline-flex items-center gap-1.5 shadow-lg"
                      >
                        НА ПЕРЕГОНИ <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* ACHIEVEMENTS / TROPHY LIST TAB */}
            {setupTab === "achievements" && (
              <motion.div
                key="achievements"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-2xl p-6 md:p-8 space-y-6"
              >
                <div className="border-b border-[#1a1a1a] pb-4">
                  <h3 className="text-lg font-black text-white uppercase flex items-center gap-2">
                    <Trophy className="text-yellow-500 w-6 h-6 animate-pulse" /> Зала Слави Червоного Сонця: Досягнення
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1">Особисті подвиги та рекорди на японських перевалах префектури Гумма. За розблокування кожного досягнення ви миттєво отримуєте золоті койни для тюнінгу.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {ACHIEVEMENTS_LIST.map((ach) => {
                    const isUnlocked = unlockedAchievements.includes(ach.id);
                    return (
                      <div
                        key={ach.id}
                        className={`p-4 rounded-xl border flex gap-4 items-start transition-all ${
                          isUnlocked 
                            ? "bg-yellow-500/5 border-yellow-500/40" 
                            : "bg-[#0c0c0c]/45 border-zinc-920 text-zinc-500"
                        }`}
                      >
                        <span className={`text-3xl filter select-none ${isUnlocked ? "saturate-100 animate-pulse" : "grayscale saturate-0 opacity-40"}`}>
                          🏆
                        </span>
                        <div className="space-y-1">
                          <h4 className={`text-xs font-black uppercase ${isUnlocked ? "text-white" : "text-zinc-550"}`}>{ach.title}</h4>
                          <p className={`text-[11px] font-sans ${isUnlocked ? "text-zinc-400" : "text-zinc-600 leading-normal"}`}>{ach.desc}</p>
                          <div className="pt-2 flex items-center gap-2 font-mono text-[9px]">
                            <span className={isUnlocked ? "text-emerald-400 font-bold" : "text-zinc-650"}>
                              {isUnlocked ? "✓ РОЗБЛОКОВАНО" : "⬜ ЗАБЛОКОВАНО"}
                            </span>
                            <span className="text-zinc-650">•</span>
                            <span className={isUnlocked ? "text-yellow-500 font-bold" : "text-zinc-650"}>
                              +{ach.reward} Tofu-Coins
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      )}

      {/* RACING BATTLE SCREEN */}
      {sim.stage === "racing" && sim.driver && sim.course && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          
          {/* Main action simulator block (8 cols) */}
          <div className="xl:col-span-8 space-y-6">
            
            {/* Sector scenario panel */}
            <div className="bg-[#0a0a0a] border border-[#ff3e3e]/20 rounded-2xl p-6 md:p-8 space-y-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-3 text-[10px] font-mono uppercase bg-[#111] border-l border-b border-[#222] rounded-bl-xl text-zinc-500 select-none font-bold">
                Сектор {sim.currentSector} з 4
              </div>

              <div className="space-y-1">
                <div className="inline-flex items-center gap-1 text-[9px] font-mono bg-[#ff3e3e]/10 text-[#ff3e3e] px-2 py-0.5 rounded-sm border border-[#ff3e3e]/20">
                  <Flame className="w-3.5 h-3.5 animate-pulse" /> TOUGE SITUATION
                </div>
                <h2 className="text-xl font-bold text-white italic uppercase tracking-tight">
                  {SECTOR_SCENARIOS[sim.currentSector - 1].title}
                </h2>
              </div>

              <p className="text-sm text-gray-400 font-sans leading-relaxed">
                {SECTOR_SCENARIOS[sim.currentSector - 1].description}
              </p>

              {/* Dynamic Action choices row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-4 select-none">
                {SECTOR_SCENARIOS[sim.currentSector - 1].choices.map((choice) => (
                  <button
                    key={choice.id}
                    onClick={() => handleMakeChoice(choice.id as any)}
                    className="p-4 bg-[#0d0d0d] hover:bg-[#111] rounded-2xl border border-[#1a1a1a] hover:border-[#ff3e3e]/50 text-left transition-all duration-300 space-y-2 cursor-pointer hover:-translate-y-0.5 flex flex-col justify-between group"
                  >
                    <div>
                      <h4 className="font-extrabold text-xs text-white uppercase group-hover:text-[#ff3e3e] tracking-tight truncate border-b border-[#1a1a1a] pb-1.5 mb-1.5">
                        {choice.label}
                      </h4>
                      <p className="text-[10px] text-zinc-400 font-sans leading-relaxed">
                        {choice.effectText}
                      </p>
                    </div>
                    <span className="text-[8px] font-mono text-[#ff3e3e] uppercase self-end tracking-wider font-extrabold inline-flex items-center gap-1 mt-3">
                      ОБРАТИ ТАКТИКУ <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* LIVE TELEMETRY RADAR (Super cool visualization of spacing) */}
            <div className="bg-[#0a0a0a] rounded-2xl border border-[#1a1a1a] p-5 space-y-4 select-none">
              <div className="flex justify-between items-center bg-[#0d0d0d] p-3 rounded-lg border border-[#151515] font-mono text-[9px]">
                <span className="text-zinc-550 uppercase tracking-widest font-black">Дистанція до конкурента:</span>
                <span className={sim.distanceGap >= 0 ? "text-[#ff3e3e] font-black" : "text-zinc-455 font-bold"}>
                  {sim.distanceGap >= 0 ? `ВИ ПОПЕРЕДУ НА ${sim.distanceGap} М!` : `ВИ ВІДСТАЄТЕ НА ${Math.abs(sim.distanceGap)} М!`}
                </span>
              </div>

              {/* Visual ASCII / SVG Track progress bar */}
              <div className="relative h-14 bg-black rounded-xl border border-[#1a1a1a] overflow-hidden flex items-center px-6">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#000_1px,transparent_0_5px),linear-gradient(to_bottom,#111_1px,transparent_0_1px)] bg-[size:2.5rem_2.5rem] opacity-30 pointer-events-none" />
                
                {/* Finish flag line on the right */}
                <div className="absolute right-14 top-0 bottom-0 w-2.5 bg-linear-to-b from-white via-neutral-400 to-black opacity-40 border-l border-r border-[#1a1a1a]" />

                {/* Tracking bar container */}
                <div className="w-full relative flex items-center h-full">
                  {(() => {
                    const sectorProgressPct = (sim.currentSector - 1) * 25 + 10;
                    const gapFactor = sim.distanceGap * 0.4; // scale gap visually
                    const playerPct = Math.min(85, Math.max(5, sectorProgressPct + (sim.distanceGap >= 0 ? 0 : gapFactor)));
                    const rivalPct = Math.min(85, Math.max(5, sectorProgressPct + (sim.distanceGap < 0 ? 0 : -gapFactor)));

                    return (
                      <>
                        {/* Player vehicle marker */}
                        <div
                          style={{ left: `${playerPct}%` }}
                          className="absolute -translate-x-1/2 transition-all duration-800 z-10 flex flex-col items-center gap-1"
                        >
                          <span className="text-[10px] font-mono font-black italic bg-white text-black px-1.5 py-0.5 rounded border border-[#1a1a1a] shadow-md uppercase tracking-tighter shrink-0 select-none">
                            {sim.driver?.id === "takumi" ? "AE86" : "ВИ"}
                          </span>
                          <span className="text-lg leading-none animate-bounce" style={{ animationDuration: "0.8s" }}>🚗</span>
                        </div>

                        {/* Rival vehicle marker */}
                        <div
                          style={{ left: `${rivalPct}%` }}
                          className="absolute -translate-x-1/2 transition-all duration-800 z-10 flex flex-col items-center gap-1"
                        >
                          <span className="text-[10px] font-mono font-bold bg-[#ff3e3e]/15 text-[#ff3e3e] px-1.5 py-0.5 rounded border border-[#ff3e3e]/30 shadow-md uppercase tracking-tighter shrink-0 select-none">
                            {activeRival.car.split(" ").slice(-1)[0]}
                          </span>
                          <span className="text-lg leading-none animate-bounce" style={{ animationDuration: "1.2s" }}>🚓</span>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>

              <div className="flex justify-between items-center font-mono text-[9px] text-zinc-550 px-1 select-none">
                <span>СТАРТ СЕЗОНУ</span>
                <span>СЕКТОР 1</span>
                <span>СЕКТОР 2</span>
                <span>СЕКТОР 3</span>
                <span>СЕКТОР 4</span>
                <span className="text-[#ff3e3e] font-bold">ФІНІШ</span>
              </div>
            </div>

            {/* Run logs */}
            <div className="bg-[#0a0a0a] rounded-2xl border border-[#1a1a1a] p-5 space-y-3 font-mono">
              <span className="text-zinc-550 uppercase tracking-widest text-[9px] font-black block border-b border-[#1a1a1a] pb-1.5">Рапорт гонки (Action Telemetry logs):</span>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1 text-[11px] leading-relaxed select-text">
                {sim.logs.map((log, index) => (
                  <div
                    key={index}
                    className={`py-1.5 px-2.5 rounded border ${
                      index === 0
                        ? "bg-[#ff3e3e]/15 border-[#ff3e3e]/30 text-white font-extrabold"
                        : "bg-[#0d0d0d]/45 border-transparent text-gray-400"
                    }`}
                  >
                    {log}
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Telemetry Dashboard Right Column (4 cols) */}
          <div className="xl:col-span-4 space-y-6">
            
            {/* Real Tofu Water Cup Interactive Widget! */}
            <div className="bg-[#0a0a0a] rounded-2xl border border-[#1a1a1a] p-6 space-y-4">
              <div className="flex justify-between items-start pb-3 border-b border-[#1a1a1a]">
                <div>
                  <span className="text-zinc-550 uppercase tracking-widest text-[9px] font-bold block mb-0.5">Підстаканник Fuji tofu</span>
                  <h3 className="text-sm font-black text-white italic uppercase tracking-tight">Рівень Води у Склянці</h3>
                </div>
                <div className="text-right">
                  <span className={`text-base font-extrabold font-mono text-glow-red ${sim.waterLevel < 30 ? 'text-[#ff3e3e] animate-pulse font-black' : 'text-zinc-200'}`}>
                    {sim.waterLevel}%
                  </span>
                  <span className="text-[8px] font-mono text-zinc-500 block">REMAINING</span>
                </div>
              </div>

              {/* Physical glass visualization using custom CSS */}
              <div className="relative h-44 w-32 mx-auto border-4 border-zinc-700/60 rounded-b-3xl rounded-t-lg bg-[#0e0e0e]/55 flex items-end overflow-hidden shadow-inner p-1">
                {/* Dynamic water surface level */}
                <div
                  style={{ height: `${sim.waterLevel * 0.9}%` }}
                  className={`w-full bg-[#3b82f6]/20 border-t-2 border-sky-400 transition-all duration-800 relative flex items-center justify-center ${
                    sim.speed > 110 ? 'animate-pulse' : ''
                  }`}
                >
                  {/* Moving splash particles or wavy line */}
                  <div className="absolute top-0 inset-x-0 h-1 bg-sky-200/40 animate-pulse" />
                  {sim.waterLevel > 0 && (
                    <span className="text-[10px] font-mono text-sky-450/45 tracking-widest uppercase select-none font-bold">
                      {sim.waterLevel > 30 ? "ВОДА" : "МАЛО!"}
                    </span>
                  )}
                </div>

                {/* Cup scale guidelines */}
                <div className="absolute inset-y-0 right-3 flex flex-col justify-between font-mono text-[8px] text-zinc-650 pointer-events-none select-none py-4">
                  <span>MAX</span>
                  <span>75%</span>
                  <span>50%</span>
                  <span>25%</span>
                  <span>MIN</span>
                </div>
              </div>

              {sim.waterLevel < 40 && sim.waterLevel > 0 && (
                <div className="text-center text-[10px] font-mono text-amber-500 bg-amber-500/5 p-2 rounded-lg border border-amber-500/10 animate-pulse">
                  ⚠️ ВОДИ КРИТИЧНО МАЛО! Bunta буде в гніві!
                </div>
              )}
              {sim.waterLevel === 0 && (
                <div className="text-center text-[10px] font-mono text-[#ff3e3e] bg-[#ff3e3e]/5 p-2 rounded-lg border border-[#ff3e3e]/10">
                  ❌ СКЛЯНКА ПОРОЖНЯ! Ви повністю залили тофу-салон.
                </div>
              )}
            </div>

            {/* Dashboard Telemetry Controls (Speedometer/Tachometer) */}
            <div className="bg-[#0a0a0a] rounded-2xl border border-[#1a1a1a] p-6 space-y-6 select-none font-mono">
              <span className="text-zinc-550 uppercase tracking-widest text-[9px] font-black block border-b border-[#1a1a1a] pb-1.5">Поточна Телеметрія (Telemetry Dash):</span>

              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="bg-[#0c0c0c] border border-[#1a1a1a] p-3 rounded-xl">
                  <span className="text-[8px] text-zinc-500 block">ШВИДКІСТЬ</span>
                  <div className="flex items-baseline justify-center gap-1 mt-1 text-white">
                    <span className="text-2xl font-extrabold text-[#ff3e3e] text-glow-red">{sim.speed}</span>
                    <span className="text-[8px] text-zinc-550">км/год</span>
                  </div>
                </div>

                <div className="bg-[#0c0c0c] border border-[#1a1a1a] p-3 rounded-xl">
                  <span className="text-[8px] text-zinc-500 block">ОБЕРТИ ДВИГУНА</span>
                  <div className="flex items-baseline justify-center gap-1 mt-1 text-white">
                    <span className="text-xl font-extrabold">{sim.rpm}</span>
                    <span className="text-[8px] text-zinc-550">об/хв</span>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-[#0d0d0d] rounded-xl border border-[#1a1a1a] space-y-2">
                <div className="flex justify-between text-[9px] text-zinc-500">
                  <span>ЧАС В ЛОЗІ</span>
                  <span>{sim.totalTime} cек</span>
                </div>
                <div className="flex justify-between text-[9px] text-zinc-500">
                  <span>АКТИВНИЙ ТРЕК</span>
                  <span className="text-[#ff3e3e] font-bold">EUROBEAT DRiFT MODE</span>
                </div>
              </div>

              <button
                onClick={resetSimulation}
                className="w-full py-2.5 rounded-xl bg-zinc-900 border border-zinc-850 hover:border-zinc-700 text-zinc-300 hover:text-white font-mono text-[10px] tracking-widest uppercase transition-colors cursor-pointer text-center block"
              >
                Здатися (Abort/Reset)
              </button>
            </div>

          </div>

        </div>
      )}

      {/* VICTORY OUTCOME */}
      {sim.stage === "victory" && sim.driver && sim.course && (
        <div className="max-w-2xl mx-auto bg-[#0a0a0a] border-2 border-emerald-500/40 rounded-3xl p-8 text-center space-y-6 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-emerald-400 via-teal-500 to-emerald-400" />
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex justify-center items-center text-3xl mx-auto select-none">
            🏆
          </div>

          <div className="space-y-1.5">
            <span className="font-mono text-[9px] uppercase tracking-widest text-emerald-400 font-extrabold block">BATTLE REPORT OUTCOME</span>
            <h2 className="text-2xl font-black text-white italic uppercase tracking-tight">ЛЕГЕНДАРНА ПЕРЕМОГА!</h2>
            <p className="text-xs text-zinc-400 font-mono">
              Час заїзду: <span className="text-white font-bold">{sim.totalTime} сек</span> • Залишок води: <span className="text-white font-bold">{sim.waterLevel} мл</span>
            </p>
          </div>

          <div className="bg-[#0c0c0c] border border-[#1a1a1a] rounded-2xl p-4 text-xs font-sans text-left space-y-3 leading-relaxed">
            <h4 className="font-mono text-[9px] uppercase tracking-widest text-[#ff3e3e] font-black border-b border-[#151515] pb-1">Вердикт Бунти Фуджівари:</h4>
            <div className="flex gap-3 items-start">
              <span className="text-2xl">🚬</span>
              <p className="text-zinc-300 font-medium">
                {sim.waterLevel > 70 
                  ? "«Хм, непогано... Ти справді відчував траєкторію. Склянка води майже незаймана, а тофу завантажено за рекордно короткий час. Можливо, в тебе є майбутнє, малий...»"
                  : sim.waterLevel > 30
                  ? "«Терпимо. Ти переміг, але надто жорстко закидав кузов. Коли розвозитимеш тофу завтра вранці, думай про крихкий сир у багажнику, а не про дикість. Працюй над плавністю гальмування лівою ногою.»"
                  : "«Ти дістався фінішу першим, але... подивись на салон! Все залито водою, а половину тофу в коробці перетворено на кашу. Перемога — це чудово, але без бездоганного відчуття балансу ти ніколи не виграєш у справжнього майстра.»"}
              </p>
            </div>
          </div>

          {/* Quick interactive links to driver and course */}
          <div className="flex gap-2 justify-center">
            <button
              onClick={() => onSelectCharacter(sim.driver!.id)}
              className="px-4 py-2 bg-[#0c0c0c] border border-[#1a1a1a] hover:border-zinc-700 rounded-xl text-xs font-mono text-zinc-300 uppercase cursor-pointer transition-colors"
            >
              Переглянути {sim.driver.nameUk.split(" ")[0]}
            </button>
            <button
              onClick={() => onSelectTeam(sim.driver!.teamId)}
              className="px-4 py-2 bg-[#0c0c0c] border border-[#1a1a1a] hover:border-[#ff3e3e]/30 rounded-xl text-xs font-mono text-zinc-300 hover:text-white uppercase cursor-pointer transition-colors"
            >
              Команда гонщика
            </button>
          </div>

          <button
            onClick={resetSimulation}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs uppercase font-extrabold tracking-widest transition-all cursor-pointer inline-flex items-center justify-center gap-1.5 mx-auto"
          >
            <RotateCcw className="w-4 h-4" /> ГАТАТИ ЗНОВУ (RESTART BATTLE)
          </button>
        </div>
      )}

      {/* GAME OVER OUTCOME */}
      {sim.stage === "game_over" && sim.driver && sim.course && (
        <div className="max-w-2xl mx-auto bg-[#0a0a0a] border-2 border-[#ff3e3e]/40 rounded-3xl p-8 text-center space-y-6 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1 bg-[#ff3e3e]" />
          <div className="w-16 h-16 rounded-full bg-[#ff3e3e]/10 border border-[#ff3e3e]/30 flex justify-center items-center text-3xl mx-auto select-none">
            ❌
          </div>

          <div className="space-y-1.5">
            <span className="font-mono text-[9px] uppercase tracking-widest text-[#ff3e3e] font-extrabold block">BATTLE REPORT OUTCOME</span>
            <h2 className="text-2xl font-black text-white italic uppercase tracking-tight">ВІДСТАВАННЯ НА ФІНІШІ</h2>
            <p className="text-xs text-zinc-400 font-mono">
              Вам забракло швидкості. Опонент фінішував на <span className="text-[#ff3e3e] font-bold">{Math.abs(sim.distanceGap)} метрів</span> попереду.
            </p>
          </div>

          <div className="bg-[#0c0c0c] border border-[#1a1a1a] rounded-2xl p-4 text-xs font-sans text-left space-y-3 leading-relaxed">
            <h4 className="font-mono text-[9px] uppercase tracking-widest text-[#ff3e3e] font-black border-b border-[#151515] pb-1">Порада стратега Рьоске Такахаші:</h4>
            <div className="flex gap-3 items-start">
              <span className="text-2xl">🧠</span>
              <p className="text-zinc-300 font-medium font-sans">
                «Дуель програно не через потужність. Наша теорія найшвидшого дрифту передбачає контроль розподілу кутового навантаження. На кожному секторі ти робив занадто пасивні вибори, щоб захистити воду, або занадто агресивно злітав з траєкторії, втрачаючи зчеплення шин на виході. Тобі потрібно збалансувати тактичні елементи підйому і спуску.»
              </p>
            </div>
          </div>

          <div className="flex justify-center gap-2">
            <button
              onClick={resetSimulation}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#ff3e3e] hover:bg-red-500 text-white font-mono text-xs uppercase font-extrabold tracking-widest transition-all cursor-pointer inline-flex items-center justify-center gap-1.5 mx-auto shadow-lg"
            >
              <RotateCcw className="w-4 h-4" /> ПЕРЕГРАТИ ДУЕЛЬ (RETRY BATTLE)
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
