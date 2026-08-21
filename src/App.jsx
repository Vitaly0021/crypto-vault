import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Lock, Unlock, ShieldAlert, BookOpen, ListChecks, ParkingSquare,
  Target, Clock, CheckCircle2, XCircle, Dice5, Menu, X, ChevronRight,
  CalendarClock, Gauge, Smartphone, Sparkles, ChevronDown, Plus, Trash2,
  AlertTriangle, ArrowRight, Sunrise, Timer, Library, Star, Search, Info,
  Anchor, Brain, Sun, Moon, Siren, Flame, RotateCcw, TrendingDown, TrendingUp
} from "lucide-react";

/* ----------------------------- constants ----------------------------- */

const DEFAULT_RULES = [
  "Es nerotēju kripto aktīvus FOMO dēļ.",
  "Es nedzenos pakaļ zaļajām svecēm.",
  "Neliels pieaugums nepierāda, ka ir sācies liels kustības vilnis.",
  "Korekcija automātiski nav iemesls pārdot.",
  "Bloķēšanas režīma laikā es nemeklēju jaunus kripto aktīvus.",
  "Jaunas idejas dodas uz Coina ideju stāvvietu.",
  "Bloķēšanas režīma laikā es izvairos no DexScreener un līdzīgiem atklāšanas rīkiem.",
  "X lietošanai jābūt ierobežotai.",
  "Portfeļa lēmumi tiek pieņemti Pārskata dienā, nevis emocionālos brīžos.",
  "Pirms liela lēmuma es gaidu vismaz 24 stundas.",
  "Es nemainu savu plānu tāpēc, ka cits kripto aktīvs aug.",
  "Mans mērķis nav noķert katru iespēju.",
  "Mans mērķis ir ilgtermiņā sekot ienesīgam procesam.",
  "Es pērku aktīvus, kurus esmu gatavs turēt cauri normālai volatilitātei.",
  "Dažreiz nedarīt neko ir pareizais lēmums.",
];

const CALM_MESSAGES = [
  "Tavs uzdevums šodien ir nedarīt neko.",
  "Tavs plāns ir aktīvs. Nekāda rīcība nav nepieciešama.",
  "Nejauc kustību ar progresu.",
  "Tu jau pieņēmi savu investīciju lēmumu. Ļauj laikam paveikt savu darbu.",
  "Nepērc tikai tāpēc, ka svece ir zaļa.",
  "Cenas kustība automātiski nav iemesls rīkoties.",
  "Garlaicība nav signāls. Tā ir tikai garlaicība.",
  "Plānam šodien nav vajadzīga tava atļauja.",
];

const NOT_A_REASON_DEFAULTS = [
  "Normāla korekcija", "Īslaicīgs cenas kritums", "Cits kripto aktīvs aug",
  "FOMO", "Zaļa svece citam kripto aktīvam", "Garlaicība", "Bailes",
];

const IMPULSE_REASONS = [
  "Cena aug", "Cena krīt", "Es ieraudzīju citu kripto aktīvu",
  "Kāds ieteica kripto aktīvu", "Bailes", "FOMO", "Garlaicība",
  "Man šķiet, ka es palaižu garām iespēju", "Fundamentāls iemesls", "Cits",
];

const EMOTIONAL_REASONS = new Set([
  "Cena aug", "Cena krīt", "Es ieraudzīju citu kripto aktīvu",
  "Kāds ieteica kripto aktīvu", "Bailes", "FOMO", "Garlaicība",
  "Man šķiet, ka es palaižu garām iespēju",
]);

const EMOTIONS = ["FOMO", "Bailes", "Sajūsma", "Garlaicība", "Pārliecība", "Panika"];
const CHECKIN_FEELINGS = ["Mierīgs", "FOMO", "Bailes", "Sajūsmināts", "Garlaicīgi", "Saspringts"];

const REPLACEMENT_ACTIVITIES = {
  "5 minūtes": ["Izlasi 5 lapaspuses", "10 atspiešanās", "Iemācies 5 vārdus vācu valodā", "Sakārto kaut ko nelielu"],
  "20\u201330 minūtes": ["Aizej pastaigā", "Palasi", "Papēti elektrības / augstsprieguma tēmas", "Padomā par biznesa idejām", "Izstaipies"],
  "1\u20132 stundas": ["Skrien", "Ej uz sporta zāli", "Pievērsies karjeras attīstībai", "Iemācies jaunu tehnisku prasmi", "Padarbojies pie biznesa projekta", "Izveido kaut ko noderīgu"],
};

const GOAL_CATEGORIES = ["Career", "Business", "Skills", "Fitness", "Personal"];
const GOAL_CATEGORY_LABELS = { Career: "Karjera", Business: "Bizness", Skills: "Prasmes", Fitness: "Fiziskā forma", Personal: "Personīgais" };

const BUY_TYPES = ["Jauns kripto aktīvs", "Pievienot esošai pozīcijai", "Rotācija no cita kripto aktīva"];

const SITUATION_TYPES = [
  "FOMO", "Zaļas sveces dzīšana", "Panikas pārdošana", "Kripto aktīvu rotācija",
  "Pārāk agra pārdošana", "Pārāk agra pirkšana", "Pārāk vēla pirkšana", "Tirdzniecība no garlaicības",
  "Sociālo mediju ietekme", "Sekošana kāda cita padomam",
  "Veiksmīga pacietība", "Veiksmīgs darījums", "Svarīga mācība", "Cits",
];
const EXPERIENCE_TYPES = ["Kļūda", "Zaudējums", "Veiksme", "Mācība", "Svarīga pieredze"];
const EXPERIENCE_EMOTIONS = ["Sajūsmināts", "FOMO", "Bailes", "Panika", "Alkatība", "Garlaicība", "Pārliecinātība par sevi", "Miers"];

const URGE_REASONS = [
  "Ceru, ka cena ir augšā", "Baidos, ka cena krīt", "Gribu atrast jaunu iespēju",
  "Gribu kaut ko uzlabot", "Redzēju citu coin", "Nezinu", "Cits",
];

const URGE_OFFERS = [
  "10 min pastaiga", "Kāda aizvietojoša aktivitāte", "Izlasīt Manas likumi",
  "Izlasīt kādu pagātnes pieredzi", "Pagaidīt līdz nākamajam pārbaudes logam",
];

const EVENING_TRIGGERS = [
  "Cena", "X", "Cits coin", "FOMO", "Bailes", "Garlaicība",
  "Iepriekšējie zaudējumi", "Vēlme atgūt naudu", "Cits",
];

const EMERGENCY_CARD_DEFAULT = `STOP.

Tu šobrīd, iespējams, esi emocionālā stāvoklī.

Ja portfolio krīt, tas automātiski nenozīmē, ka tavs plāns ir nepareizs.

Tu jau iepriekš zināji, ka crypto tirgū būs kritumi.

Neatgriezies pie nevajadzīgas coin rotācijas.

Tu jau esi pieredzējis šo ciklu.

Tu nemēģini atgūt pagātni.

Tev nav jāatgūst iepriekšējais portfolio maksimums šodien.

Aizver aplikāciju.

Dodies pastaigā.

Izvēlies kādu aizvietojošu aktivitāti.

Guli ar šo domu.

Rīt tu joprojām varēsi pieņemt lēmumu.`;

const CONTROL_LIST = [
  "Mans risks", "Mans plāns", "Mana pozīcijas alokācija",
  "Mana disciplīna", "Mana reakcija uz emocijām", "Vai es ievēroju savus noteikumus",
];

const NAV = [
  { id: "dashboard", label: "Seifs", icon: Lock },
  { id: "portfolio", label: "Portfelis", icon: ListChecks },
  { id: "lock", label: "Bloķēšanas režīms", icon: Gauge },
  { id: "parking", label: "Ideju stāvvieta", icon: ParkingSquare },
  { id: "cooldown", label: "Pirkšanas pauze", icon: Timer },
  { id: "impulse", label: "Impulsu pārbaude", icon: AlertTriangle },
  { id: "journal", label: "Lēmumu žurnāls", icon: BookOpen },
  { id: "experiences", label: "Mana pieredze", icon: Library },
  { id: "recovery", label: "Pagātnes enkurs", icon: Anchor },
  { id: "routine", label: "Disciplīnas rutīna", icon: Brain },
  { id: "rules", label: "Manas likumi", icon: Target },
  { id: "review", label: "Pārskata diena", icon: CalendarClock },
  { id: "discipline", label: "Digitālā disciplīna", icon: Smartphone },
  { id: "activities", label: "Dari šo vietā", icon: Dice5 },
  { id: "goals", label: "Veido reālu vērtību", icon: Sparkles },
  { id: "checkin", label: "Ikdienas atzīme", icon: Sunrise },
];

/* ----------------------------- storage ----------------------------- */

const KEYS = {
  core: "vault-core-v1",
  portfolio: "vault-portfolio-v1",
  parking: "vault-parking-v1",
  journal: "vault-journal-v1",
  checkins: "vault-checkins-v1",
  cooldowns: "vault-cooldowns-v1",
  experiences: "vault-experiences-v1",
  recovery: "vault-recovery-v1",
  routine: "vault-routine-v1",
};

const DEFAULT_CORE = {
  lock: { locked: false, startDate: null, durationDays: 90, nextReview: null },
  rules: DEFAULT_RULES,
  digitalLimits: { x: 30, research: 30, newCoin: 0, notes: "" },
  goals: { Career: [], Business: [], Skills: [], Fitness: [], Personal: [] },
  emergencyReviews: [],
};

const DEFAULT_RECOVERY = {
  journal: [],
  realLosses: [],
  theoreticalGains: [],
};

const DEFAULT_ROUTINE = {
  noCryptoMinutes: 45,
  checkWindows: [
    { id: "cw1", start: "12:30", end: "12:40" },
    { id: "cw2", start: "18:30", end: "18:40" },
  ],
  dropThresholds: [],
  emergencyCard: EMERGENCY_CARD_DEFAULT,
  morningCheckins: [],
  eveningCheckins: [],
  weeklyReviewDays: 7,
  lastWeeklyReview: null,
};

async function safeGet(key, fallback) {
  try {
    const r = await window.storage.get(key, false);
    if (r && r.value) return JSON.parse(r.value);
    return fallback;
  } catch (e) {
    return fallback;
  }
}
async function safeSet(key, value) {
  try {
    await window.storage.set(key, JSON.stringify(value), false);
  } catch (e) {
    console.error("storage set failed", key, e);
  }
}

/* ----------------------------- helpers ----------------------------- */

const uid = () => Math.random().toString(36).slice(2, 10);
const todayISO = () => new Date().toISOString().slice(0, 10);
function fmtDate(d) {
  if (!d) return "\u2014";
  const dt = new Date(d);
  return dt.toLocaleDateString("lv-LV", { day: "numeric", month: "long", year: "numeric" });
}
function daysBetween(a, b) {
  const A = new Date(a); const B = new Date(b);
  return Math.floor((B.setHours(0,0,0,0) - A.setHours(0,0,0,0)) / 86400000);
}
function addDays(dateStr, n) {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function fmtDuration(ms) {
  if (ms <= 0) return "0 st 0 min";
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  return `${h} st ${m} min`;
}
function relevantExperiences(experiences, text, limit = 3) {
  const words = (text || "").toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2);
  if (!words.length || !experiences?.length) return [];
  const scored = experiences.map((e) => {
    const hay = [e.title, e.story, e.lesson, e.coins, (e.situationType || []).join(" ")].join(" ").toLowerCase();
    const score = words.reduce((s, w) => s + (hay.includes(w) ? 1 : 0), 0);
    return { e, score };
  }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((x) => x.e);
}
function disciplineStreak(eveningCheckins) {
  const byDate = {};
  (eveningCheckins || []).forEach((c) => { byDate[c.date] = c; });
  let streak = 0;
  let cursor = todayISO();
  // today may not be logged yet \u2014 start counting from yesterday if today is missing
  if (!byDate[cursor]) cursor = addDays(cursor, -1);
  while (byDate[cursor] && byDate[cursor].followedPlan === "JĀ") {
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
}
function withinWindow(nowHM, start, end) {
  return nowHM >= start && nowHM <= end;
}

/* ----------------------------- primitives ----------------------------- */

function Panel({ children, className = "" }) {
  return (
    <div className={`rounded-lg border border-[#23262B] bg-[#111318] ${className}`}>
      {children}
    </div>
  );
}

function Eyebrow({ children }) {
  return (
    <div className="text-[11px] tracking-[0.2em] uppercase text-[#8B8D93] font-mono mb-2">
      {children}
    </div>
  );
}

function SectionTitle({ children, sub }) {
  return (
    <div className="mb-6">
      <h1 className="font-serif text-2xl sm:text-3xl text-[#EDEAE3] tracking-tight">{children}</h1>
      {sub && <p className="text-sm text-[#8B8D93] mt-1.5 max-w-xl">{sub}</p>}
    </div>
  );
}

function Btn({ children, onClick, variant = "primary", className = "", type = "button", disabled }) {
  const styles = {
    primary: "bg-[#B8935F] text-[#0A0B0D] hover:bg-[#C7A472] disabled:opacity-40 disabled:cursor-not-allowed",
    ghost: "border border-[#2C2F36] text-[#C9C7C0] hover:border-[#B8935F]/60 hover:text-[#EDEAE3]",
    danger: "border border-[#7A4638] text-[#C98369] hover:bg-[#7A4638]/10",
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`px-4 py-2.5 rounded-md text-sm font-medium tracking-wide transition-colors ${styles[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

function Field({ label, children }) {
  return (
    <label className="block mb-4">
      <span className="block text-xs uppercase tracking-wider text-[#8B8D93] mb-1.5 font-mono">{label}</span>
      {children}
    </label>
  );
}

const inputCls = "w-full bg-[#0A0B0D] border border-[#2C2F36] rounded-md px-3 py-2.5 text-sm text-[#EDEAE3] placeholder-[#5A5D64] focus:outline-none focus:border-[#B8935F] focus:ring-1 focus:ring-[#B8935F]/40 transition-colors";

function TextInput(props) { return <input {...props} className={inputCls + " " + (props.className||"")} />; }
function TextArea(props) { return <textarea {...props} className={inputCls + " min-h-[80px] resize-y " + (props.className||"")} />; }
function Select({ children, ...props }) { return <select {...props} className={inputCls}>{children}</select>; }

function Modal({ title, onClose, children, wide }) {
  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-black/70 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto" onClick={onClose}>
      <div
        className={`bg-[#111318] border border-[#2C2F36] rounded-lg w-full ${wide ? "max-w-2xl" : "max-w-md"} my-6 sm:my-0`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#23262B]">
          <h3 className="font-serif text-lg text-[#EDEAE3]">{title}</h3>
          <button onClick={onClose} className="text-[#8B8D93] hover:text-[#EDEAE3]"><X size={18} /></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

function LockBadge({ locked }) {
  return locked ? (
    <span className="inline-flex items-center gap-1.5 text-[#B8935F] text-xs font-mono uppercase tracking-widest">
      <Lock size={12} /> Bloķēts lauks
    </span>
  ) : null;
}

/* ----------------------------- dial ----------------------------- */

function VaultDial({ pct, dayLabel, subLabel }) {
  const r = 84;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.min(Math.max(pct, 0), 100) / 100) * c;
  const ticks = Array.from({ length: 48 });
  return (
    <div className="relative w-56 h-56 sm:w-64 sm:h-64 mx-auto">
      <svg viewBox="0 0 200 200" className="w-full h-full -rotate-90">
        {ticks.map((_, i) => {
          const angle = (i / ticks.length) * 360;
          const major = i % 4 === 0;
          const len = major ? 8 : 4;
          const rad = (angle * Math.PI) / 180;
          const x1 = 100 + Math.cos(rad) * (98 - len);
          const y1 = 100 + Math.sin(rad) * (98 - len);
          const x2 = 100 + Math.cos(rad) * 98;
          const y2 = 100 + Math.sin(rad) * 98;
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#23262B" strokeWidth={major ? 1.2 : 0.6} />;
        })}
        <circle cx="100" cy="100" r={r} fill="none" stroke="#1B1D23" strokeWidth="10" />
        <circle
          cx="100" cy="100" r={r} fill="none" stroke="#B8935F" strokeWidth="10"
          strokeDasharray={c} strokeDashoffset={offset} strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 700ms ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="font-mono text-[11px] tracking-[0.25em] uppercase text-[#8B8D93]">{subLabel}</div>
        <div className="font-serif text-4xl sm:text-5xl text-[#EDEAE3] mt-1">{dayLabel}</div>
      </div>
    </div>
  );
}

/* ----------------------------- app ----------------------------- */

export default function App() {
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState("dashboard");
  const [navOpen, setNavOpen] = useState(false);

  const [core, setCore] = useState(DEFAULT_CORE);
  const [portfolio, setPortfolio] = useState([]);
  const [parking, setParking] = useState([]);
  const [journal, setJournal] = useState([]);
  const [checkins, setCheckins] = useState([]);
  const [cooldowns, setCooldowns] = useState([]);
  const [experiences, setExperiences] = useState([]);
  const [recovery, setRecovery] = useState(DEFAULT_RECOVERY);
  const [routine, setRoutine] = useState(DEFAULT_ROUTINE);
  const [portfolioPrefill, setPortfolioPrefill] = useState(null);
  const [emergencyCardOpen, setEmergencyCardOpen] = useState(false);

  const message = useRef(pick(CALM_MESSAGES)).current;

  useEffect(() => {
    (async () => {
      const [c, p, pk, j, ci, cd, ex, rc, rt] = await Promise.all([
        safeGet(KEYS.core, DEFAULT_CORE),
        safeGet(KEYS.portfolio, []),
        safeGet(KEYS.parking, []),
        safeGet(KEYS.journal, []),
        safeGet(KEYS.checkins, []),
        safeGet(KEYS.cooldowns, []),
        safeGet(KEYS.experiences, []),
        safeGet(KEYS.recovery, DEFAULT_RECOVERY),
        safeGet(KEYS.routine, DEFAULT_ROUTINE),
      ]);
      setCore({ ...DEFAULT_CORE, ...c, lock: { ...DEFAULT_CORE.lock, ...(c.lock||{}) }, digitalLimits: { ...DEFAULT_CORE.digitalLimits, ...(c.digitalLimits||{}) }, goals: { ...DEFAULT_CORE.goals, ...(c.goals||{}) } });
      setPortfolio(p);
      setParking(pk);
      setJournal(j);
      setCheckins(ci);
      setCooldowns(cd);
      setExperiences(ex);
      setRecovery({ ...DEFAULT_RECOVERY, ...rc });
      setRoutine({ ...DEFAULT_ROUTINE, ...rt, checkWindows: rt?.checkWindows?.length ? rt.checkWindows : DEFAULT_ROUTINE.checkWindows });
      setLoaded(true);
    })();
  }, []);

  useEffect(() => { if (loaded) safeSet(KEYS.core, core); }, [core, loaded]);
  useEffect(() => { if (loaded) safeSet(KEYS.portfolio, portfolio); }, [portfolio, loaded]);
  useEffect(() => { if (loaded) safeSet(KEYS.parking, parking); }, [parking, loaded]);
  useEffect(() => { if (loaded) safeSet(KEYS.journal, journal); }, [journal, loaded]);
  useEffect(() => { if (loaded) safeSet(KEYS.checkins, checkins); }, [checkins, loaded]);
  useEffect(() => { if (loaded) safeSet(KEYS.cooldowns, cooldowns); }, [cooldowns, loaded]);
  useEffect(() => { if (loaded) safeSet(KEYS.experiences, experiences); }, [experiences, loaded]);
  useEffect(() => { if (loaded) safeSet(KEYS.recovery, recovery); }, [recovery, loaded]);
  useEffect(() => { if (loaded) safeSet(KEYS.routine, routine); }, [routine, loaded]);

  const lock = core.lock;
  const dayCurrent = lock.locked ? Math.max(1, daysBetween(lock.startDate, todayISO()) + 1) : 0;
  const daysRemaining = lock.locked ? Math.max(0, lock.durationDays - (dayCurrent - 1)) : 0;
  const pct = lock.locked ? Math.min(100, ((dayCurrent - 1) / lock.durationDays) * 100) : 0;
  const reviewReady = lock.locked && daysRemaining <= 0;
  const streak = disciplineStreak(routine.eveningCheckins);

  function addJournalEntry(entry) {
    setJournal((j) => [{ id: uid(), datetime: new Date().toISOString(), ...entry }, ...j]);
  }

  if (!loaded) {
    return (
      <div className="min-h-screen bg-[#0A0B0D] flex items-center justify-center">
        <div className="text-[#8B8D93] font-mono text-xs tracking-widest uppercase animate-pulse">Seifs tiek atvērts\u2026</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0B0D] text-[#EDEAE3] font-sans flex">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap');
        .font-serif { font-family: 'Fraunces', ui-serif, Georgia, serif; }
        .font-sans { font-family: 'Inter', ui-sans-serif, system-ui, sans-serif; }
        .font-mono { font-family: 'IBM Plex Mono', ui-monospace, monospace; }
      `}</style>

      {/* desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-60 shrink-0 border-r border-[#1B1D23] px-4 py-6">
        <div className="flex items-center gap-2 px-2 mb-8">
          <Lock size={18} className="text-[#B8935F]" />
          <span className="font-serif text-lg tracking-tight">Kripto Seifs</span>
        </div>
        <nav className="flex flex-col gap-0.5">
          {NAV.map((n) => (
            <button
              key={n.id}
              onClick={() => setTab(n.id)}
              className={`flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm text-left transition-colors ${
                tab === n.id ? "bg-[#1B1D23] text-[#EDEAE3]" : "text-[#8B8D93] hover:text-[#EDEAE3] hover:bg-[#14161A]"
              }`}
            >
              <n.icon size={15} className={tab === n.id ? "text-[#B8935F]" : ""} />
              {n.label}
              {n.id === "review" && reviewReady && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#B8935F]" />}
            </button>
          ))}
        </nav>
        <div className="mt-auto px-2.5 pt-6 space-y-3">
          <button onClick={() => setEmergencyCardOpen(true)}
            className="w-full flex items-center gap-2 px-2.5 py-2 rounded-md text-xs font-mono uppercase tracking-wider text-[#C98369] border border-[#7A4638]/50 hover:bg-[#7A4638]/10">
            <Siren size={13} /> Avārijas karte
          </button>
          <div className="text-[10px] text-[#5A5D64] font-mono uppercase tracking-widest">
            Privāts &middot; tikai tev
          </div>
        </div>
      </aside>

      {/* mobile top bar */}
      <div className="lg:hidden fixed top-0 inset-x-0 z-40 flex items-center justify-between px-4 py-3 bg-[#0A0B0D]/95 backdrop-blur border-b border-[#1B1D23]">
        <div className="flex items-center gap-2">
          <Lock size={16} className="text-[#B8935F]" />
          <span className="font-serif text-base">Kripto Seifs</span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setEmergencyCardOpen(true)} className="text-[#C98369]"><Siren size={18} /></button>
          <button onClick={() => setNavOpen(true)} className="text-[#C9C7C0]"><Menu size={20} /></button>
        </div>
      </div>
      {emergencyCardOpen && (
        <EmergencyCardModal routine={routine} setRoutine={setRoutine} onClose={() => setEmergencyCardOpen(false)} />
      )}
      {navOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-[#0A0B0D] p-5" onClick={() => setNavOpen(false)}>
          <div className="flex items-center justify-between mb-6">
            <span className="font-serif text-lg">Izvēlne</span>
            <button onClick={() => setNavOpen(false)}><X size={20} /></button>
          </div>
          <nav className="flex flex-col gap-1">
            {NAV.map((n) => (
              <button
                key={n.id}
                onClick={() => { setTab(n.id); setNavOpen(false); }}
                className={`flex items-center gap-3 px-3 py-3 rounded-md text-sm text-left ${tab === n.id ? "bg-[#1B1D23] text-[#EDEAE3]" : "text-[#8B8D93]"}`}
              >
                <n.icon size={16} className={tab === n.id ? "text-[#B8935F]" : ""} />
                {n.label}
                {n.id === "review" && reviewReady && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#B8935F]" />}
              </button>
            ))}
          </nav>
        </div>
      )}

      <main className="flex-1 px-4 sm:px-8 lg:px-10 py-8 pt-20 lg:pt-8 max-w-4xl">
        {tab === "dashboard" && (
          <Dashboard core={core} lock={lock} dayCurrent={dayCurrent} daysRemaining={daysRemaining} pct={pct}
            message={message} reviewReady={reviewReady} journal={journal} portfolio={portfolio} experiences={experiences}
            cooldowns={cooldowns} parking={parking} routine={routine} setRoutine={setRoutine} streak={streak}
            setTab={setTab} onOpenEmergencyCard={() => setEmergencyCardOpen(true)} />
        )}
        {tab === "portfolio" && (
          <PortfolioView portfolio={portfolio} setPortfolio={setPortfolio} locked={lock.locked}
            prefill={portfolioPrefill} clearPrefill={() => setPortfolioPrefill(null)} />
        )}
        {tab === "lock" && (
          <LockModeView core={core} setCore={setCore} portfolio={portfolio} setTab={setTab} experiences={experiences} addJournalEntry={addJournalEntry} />
        )}
        {tab === "parking" && (
          <ParkingLot parking={parking} setParking={setParking} locked={lock.locked} onPromote={(coin) => {
            setParking((p) => p.filter((c) => c.id !== coin.id));
            setTab("portfolio");
          }} />
        )}
        {tab === "cooldown" && (
          <BuyingCooldownView
            cooldowns={cooldowns} setCooldowns={setCooldowns}
            portfolio={portfolio} parking={parking} setParking={setParking}
            experiences={experiences} lock={lock}
            addJournalEntry={addJournalEntry}
            onReadyToBuy={(prefill) => { setPortfolioPrefill(prefill); setTab("portfolio"); }}
            recovery={recovery} setRecovery={setRecovery}
          />
        )}
        {tab === "impulse" && (
          <ImpulseCheck onLog={addJournalEntry} setTab={setTab} />
        )}
        {tab === "journal" && (
          <DecisionJournal journal={journal} emergencyReviews={core.emergencyReviews || []} />
        )}
        {tab === "experiences" && (
          <ExperienceLibrary experiences={experiences} setExperiences={setExperiences} />
        )}
        {tab === "recovery" && (
          <RecoveryAnchor recovery={recovery} setRecovery={setRecovery} />
        )}
        {tab === "routine" && (
          <DisciplineRoutine routine={routine} setRoutine={setRoutine} portfolio={portfolio} experiences={experiences}
            journal={journal} addJournalEntry={addJournalEntry} streak={streak} setTab={setTab} />
        )}
        {tab === "rules" && (
          <RulesView core={core} setCore={setCore} locked={lock.locked} />
        )}
        {tab === "review" && (
          <ReviewDay core={core} setCore={setCore} portfolio={portfolio} parking={parking} journal={journal}
            cooldowns={cooldowns} reviewReady={reviewReady} lock={lock} setTab={setTab} />
        )}
        {tab === "discipline" && (
          <DigitalDiscipline core={core} setCore={setCore} />
        )}
        {tab === "activities" && (
          <ReplacementActivities />
        )}
        {tab === "goals" && (
          <BuildingRealValue core={core} setCore={setCore} />
        )}
        {tab === "checkin" && (
          <DailyCheckin checkins={checkins} setCheckins={setCheckins} />
        )}
      </main>
    </div>
  );
}

/* ----------------------------- emergency card ----------------------------- */

function EmergencyCardModal({ routine, setRoutine, onClose }) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(routine.emergencyCard);

  function save() {
    setRoutine((r) => ({ ...r, emergencyCard: text }));
    setEditing(false);
  }

  return (
    <Modal title={"\uD83D\uDED1 Mana emocionālā avārijas karte"} onClose={onClose} wide>
      {editing ? (
        <div>
          <TextArea value={text} onChange={(e) => setText(e.target.value)} className="min-h-[280px]" />
          <div className="flex gap-2 mt-3">
            <Btn onClick={save}>Saglabāt</Btn>
            <Btn variant="ghost" onClick={() => { setText(routine.emergencyCard); setEditing(false); }}>Atcelt</Btn>
          </div>
        </div>
      ) : (
        <div>
          <p className="text-[#EDEAE3] font-serif text-lg whitespace-pre-wrap leading-relaxed">{routine.emergencyCard}</p>
          <div className="flex gap-2 mt-5 pt-4 border-t border-[#23262B]">
            <Btn variant="ghost" onClick={() => setEditing(true)}>Rediģēt savos vārdos</Btn>
          </div>
        </div>
      )}
    </Modal>
  );
}

/* ----------------------------- dashboard ----------------------------- */

function Dashboard({ core, lock, dayCurrent, daysRemaining, pct, message, reviewReady, journal, portfolio, experiences = [],
  cooldowns = [], parking = [], routine, setRoutine, streak = 0, setTab, onOpenEmergencyCard }) {
  const avoided = journal.filter((j) => (j.type === "impulse" || j.type === "cooldown") && j.resolution === "no-action").length;
  const pinned = experiences.filter((e) => e.pinned).slice(0, 3);
  const activeCooldowns = cooldowns.filter((c) => c.status === "pending" || c.status === "reconsider").length;
  const morningDoneToday = (routine?.morningCheckins || []).includes(todayISO());
  const recentLesson = pinned[0] || [...experiences].sort((a, b) => (b.date || "").localeCompare(a.date || ""))[0];

  function completeMorning() {
    setRoutine((r) => ({ ...r, morningCheckins: r.morningCheckins.includes(todayISO()) ? r.morningCheckins : [...r.morningCheckins, todayISO()] }));
  }

  return (
    <div>
      <Panel className="p-5 mb-6">
        <div className="flex items-center gap-2 mb-3">
          <Brain size={14} className="text-[#B8935F]" />
          <Eyebrow>{"\uD83E\uDDE0 Šodienas mindset"}</Eyebrow>
        </div>
        <div className="text-sm text-[#C9C7C0] leading-relaxed space-y-1 mb-4">
          <p>Tavs plāns ir aktīvs.</p>
          <p>Šodien tev nav jāatgūst pagātne.</p>
          <p>Šodien tev nav jānoķer katrs pump.</p>
          <p>Šodien tev nav jāpieņem lēmums tikai tāpēc, ka cena kustas.</p>
          <p className="text-[#EDEAE3] font-serif text-base mt-3">Tavs vienīgais uzdevums: <span className="text-[#B8935F]">IEVĒROT PLĀNU.</span></p>
        </div>
        <Btn variant={morningDoneToday ? "ghost" : "primary"} onClick={completeMorning} disabled={morningDoneToday}>
          {morningDoneToday ? "\u2713 Šodien atzīmēts" : "\u2713 Šodien mans uzdevums ir: IEVĒROT PLĀNU"}
        </Btn>
      </Panel>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <Stat label={"\uD83D\uDD25 Disciplīnas sērija"} value={`${streak} d.`} accent />
        <Stat label="Nākamā pārskata diena" value={fmtDate(lock.nextReview)} small />
        <Stat label="Aktīvas pirkšanas pauzes" value={activeCooldowns} />
        <Stat label="Novietotas idejas" value={parking.length} />
      </div>

      {recentLesson && (
        <Panel className="p-4 mb-6 border-[#B8935F]/30">
          <div className="flex items-center gap-2 mb-1.5">
            <Library size={13} className="text-[#B8935F]" />
            <Eyebrow>{"\uD83D\uDCD6 Nesenā mācība"}</Eyebrow>
          </div>
          <p className="text-sm text-[#C9C7C0]">{recentLesson.lesson || (recentLesson.story || "").slice(0, 140)}</p>
        </Panel>
      )}

      <button onClick={onOpenEmergencyCard} className="w-full mb-6 text-left">
        <Panel className="p-4 border-[#7A4638]/50 hover:border-[#7A4638] transition-colors flex items-center gap-3">
          <Siren size={16} className="text-[#C98369] shrink-0" />
          <div>
            <div className="text-sm text-[#C9C7C0]">{"\uD83D\uDED1 Mana emocionālā avārijas karte"}</div>
            <div className="text-xs text-[#8B8D93]">Atver, ja jūties emocionālā stāvoklī</div>
          </div>
        </Panel>
      </button>

      {pinned.length > 0 && (
        <Panel className="p-5 mb-6 border-[#B8935F]/30">
          <div className="flex items-center gap-2 mb-3">
            <Star size={13} className="text-[#B8935F]" />
            <Eyebrow>Atceries, kāpēc tu izveidoji šo sistēmu</Eyebrow>
          </div>
          <div className="space-y-3">
            {pinned.map((e) => (
              <div key={e.id} className="text-sm">
                <div className="text-[#C9C7C0] italic">"{(e.story || "").slice(0, 160)}{(e.story || "").length > 160 ? "\u2026" : ""}"</div>
                {e.lesson && <div className="text-xs text-[#B8935F] mt-1 font-mono">Mācība: {e.lesson}</div>}
              </div>
            ))}
          </div>
        </Panel>
      )}
      {lock.locked ? (
        <>
          <div className="flex items-center gap-2 mb-1">
            <Lock size={14} className="text-[#B8935F]" />
            <Eyebrow>{"\uD83D\uDD12 Portfelis ir bloķēts"}</Eyebrow>
          </div>
          <SectionTitle>{reviewReady ? "Bloķēšanas periods pabeigts" : "Tavs plāns ir aktīvs"}</SectionTitle>

          <VaultDial pct={pct} dayLabel={`${Math.min(dayCurrent, lock.durationDays)}`} subLabel={`Diena \u00b7 no ${lock.durationDays}`} />

          <p className="text-center font-serif text-lg text-[#C9C7C0] italic mt-6 mb-8">
            {reviewReady ? "Tagad ir laiks pārskatīt \u2014 nevis reaģēt." : `\u201c${message}\u201d`}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
            <Stat label="Nostrādātās dienas" value={Math.min(dayCurrent - 1, lock.durationDays)} />
            <Stat label="Atlikušās dienas" value={daysRemaining} />
            <Stat label="Sākuma datums" value={fmtDate(lock.startDate)} small />
            <Stat label="Nākamais pārskats" value={fmtDate(lock.nextReview)} small />
          </div>

          {reviewReady && (
            <Panel className="p-5 flex items-center justify-between gap-4 mb-6">
              <div>
                <div className="text-sm text-[#EDEAE3] font-medium mb-0.5">Pārskata diena ir gatava</div>
                <div className="text-xs text-[#8B8D93]">Izej cauri savam portfelim, ideju stāvvietai un žurnālam.</div>
              </div>
              <Btn onClick={() => setTab("review")}>Sākt <ArrowRight size={14} className="inline ml-1 -mt-0.5" /></Btn>
            </Panel>
          )}

          <div className="grid sm:grid-cols-2 gap-3">
            <Stat label="Novērsti impulsīvi darījumi" value={avoided} accent />
            <Stat label="Turētās pozīcijas" value={portfolio.length} />
          </div>
        </>
      ) : (
        <>
          <Eyebrow>Seifa statuss</Eyebrow>
          <SectionTitle sub="Neviens bloķēšanas periods pašlaik nav aktīvs. Ievadi savu portfeli, tēzi un peļņas fiksācijas plānu, tad sāc bloķēšanas periodu, lai šodienas cena nevarētu pārrakstīt vakardienas lēmumu.">
            Atbloķēts
          </SectionTitle>
          <Panel className="p-8 text-center">
            <Unlock size={28} className="mx-auto text-[#5A5D64] mb-4" />
            <p className="text-[#8B8D93] text-sm mb-6 max-w-sm mx-auto">
              Plāns, ko vari mainīt jebkurā brīdī, nav plāns. Apstiprini savas pozīcijas un sāc bloķēšanas periodu.
            </p>
            <Btn onClick={() => setTab("lock")}>Doties uz Bloķēšanas režīmu</Btn>
          </Panel>
        </>
      )}
    </div>
  );
}

function Stat({ label, value, small, accent }) {
  return (
    <Panel className="p-4">
      <div className="text-[10px] uppercase tracking-widest text-[#8B8D93] font-mono mb-1.5">{label}</div>
      <div className={`${small ? "text-sm" : "text-2xl"} font-serif ${accent ? "text-[#B8935F]" : "text-[#EDEAE3]"}`}>{value}</div>
    </Panel>
  );
}

/* ----------------------------- portfolio ----------------------------- */

function emptyCoin() {
  return {
    id: uid(), name: "", ticker: "", amount: "", avgEntry: "", totalInvested: "",
    purchaseDate: todayISO(), targetAllocation: "", thesis: "", invalidation: "",
    notSellReasons: NOT_A_REASON_DEFAULTS.join(", "), takeProfitLevels: [],
  };
}

function PortfolioView({ portfolio, setPortfolio, locked, prefill, clearPrefill }) {
  const [editing, setEditing] = useState(null);
  const [openCoin, setOpenCoin] = useState(null);

  useEffect(() => {
    if (prefill) {
      setEditing({ ...emptyCoin(), name: prefill.name || "", ticker: prefill.ticker || "" });
      clearPrefill && clearPrefill();
    }
  }, [prefill]); // eslint-disable-line

  function save(coin) {
    setPortfolio((p) => {
      const exists = p.some((c) => c.id === coin.id);
      return exists ? p.map((c) => (c.id === coin.id ? coin : c)) : [...p, coin];
    });
    setEditing(null);
  }
  function remove(id) {
    setPortfolio((p) => p.filter((c) => c.id !== id));
    setOpenCoin(null);
  }

  return (
    <div>
      <div className="flex items-start justify-between gap-4 mb-6">
        <SectionTitle sub={locked ? "Tavas pozīcijas ir bloķētas. Tēzi, sadalījumu un peļņas fiksācijas plānu nevar rediģēt līdz Pārskata dienai." : "Pievieno katru pozīciju kopā ar tēzi, kas to pamato."}>
          Portfelis
        </SectionTitle>
        {!locked && <Btn onClick={() => setEditing(emptyCoin())}><Plus size={14} className="inline mr-1 -mt-0.5" />Pievienot kripto aktīvu</Btn>}
      </div>

      {portfolio.length === 0 && (
        <Panel className="p-8 text-center text-sm text-[#8B8D93]">Vēl nav ierakstītu pozīciju.</Panel>
      )}

      <div className="grid sm:grid-cols-2 gap-3">
        {portfolio.map((c) => (
          <Panel key={c.id} className="p-4 cursor-pointer hover:border-[#B8935F]/40 transition-colors" >
            <div onClick={() => setOpenCoin(c)}>
              <div className="flex items-center justify-between">
                <div className="font-serif text-lg">{c.name || "Bez nosaukuma"} <span className="text-[#8B8D93] text-sm font-mono">{c.ticker}</span></div>
                {locked && <Lock size={12} className="text-[#5A5D64]" />}
              </div>
              <div className="text-xs text-[#8B8D93] mt-1 font-mono">
                {c.amount || "\u2014"} @ {c.avgEntry || "\u2014"} \u00b7 mērķis {c.targetAllocation || "\u2014"}%
              </div>
            </div>
          </Panel>
        ))}
      </div>

      {openCoin && (
        <Modal title={`${openCoin.name} \u00b7 ${openCoin.ticker}`} onClose={() => setOpenCoin(null)} wide>
          <CoinDetail coin={openCoin} locked={locked} onEdit={() => { setEditing(openCoin); setOpenCoin(null); }} onDelete={() => remove(openCoin.id)} />
        </Modal>
      )}

      {editing && (
        <Modal title={editing.name ? "Rediģēt pozīciju" : "Pievienot pozīciju"} onClose={() => setEditing(null)} wide>
          <CoinForm coin={editing} onSave={save} onCancel={() => setEditing(null)} />
        </Modal>
      )}
    </div>
  );
}

function CoinDetail({ coin, locked, onEdit, onDelete }) {
  return (
    <div className="space-y-5 text-sm">
      <div className="grid grid-cols-2 gap-3 text-xs font-mono text-[#8B8D93]">
        <div>Turētais daudzums <div className="text-[#EDEAE3] text-sm mt-0.5">{coin.amount || "\u2014"}</div></div>
        <div>Vidējā iepirkuma cena <div className="text-[#EDEAE3] text-sm mt-0.5">{coin.avgEntry || "\u2014"}</div></div>
        <div>Kopā ieguldīts <div className="text-[#EDEAE3] text-sm mt-0.5">{coin.totalInvested || "\u2014"}</div></div>
        <div>Iegādes datums <div className="text-[#EDEAE3] text-sm mt-0.5">{fmtDate(coin.purchaseDate)}</div></div>
        <div>Mērķa sadalījums <div className="text-[#EDEAE3] text-sm mt-0.5">{coin.targetAllocation || "\u2014"}%</div></div>
      </div>
      <div>
        <Eyebrow>Kāpēc es to nopirku</Eyebrow>
        <p className="text-[#C9C7C0] whitespace-pre-wrap">{coin.thesis || "\u2014"}</p>
      </div>
      <div>
        <Eyebrow>Kas anulētu manu tēzi</Eyebrow>
        <p className="text-[#C9C7C0] whitespace-pre-wrap">{coin.invalidation || "\u2014"}</p>
      </div>
      <div>
        <Eyebrow>Kas NAV iemesls pārdot</Eyebrow>
        <div className="flex flex-wrap gap-1.5">
          {(coin.notSellReasons || "").split(",").map((s) => s.trim()).filter(Boolean).map((s, i) => (
            <span key={i} className="text-xs px-2 py-1 rounded border border-[#2C2F36] text-[#8B8D93]">{s}</span>
          ))}
        </div>
      </div>
      <div>
        <Eyebrow>Peļņas fiksācijas plāns</Eyebrow>
        {coin.takeProfitLevels?.length ? (
          <ul className="text-[#C9C7C0] space-y-1">
            {coin.takeProfitLevels.map((l, i) => <li key={i} className="font-mono text-sm">{l.multiple}x \u2192 pārdot {l.pct}%</li>)}
          </ul>
        ) : <p className="text-[#8B8D93]">Nav noteikti līmeņi.</p>}
      </div>
      {!locked && (
        <div className="flex gap-2 pt-2 border-t border-[#23262B]">
          <Btn variant="ghost" onClick={onEdit}>Rediģēt</Btn>
          <Btn variant="danger" onClick={onDelete}><Trash2 size={13} className="inline mr-1 -mt-0.5" />Dzēst</Btn>
        </div>
      )}
      {locked && <LockBadge locked />}
    </div>
  );
}

function CoinForm({ coin, onSave, onCancel }) {
  const [c, setC] = useState(coin);
  const set = (k) => (e) => setC({ ...c, [k]: e.target.value });
  const [tpMultiple, setTpMultiple] = useState("");
  const [tpPct, setTpPct] = useState("");

  function addLevel() {
    if (!tpMultiple || !tpPct) return;
    setC({ ...c, takeProfitLevels: [...(c.takeProfitLevels || []), { multiple: tpMultiple, pct: tpPct }] });
    setTpMultiple(""); setTpPct("");
  }
  function removeLevel(i) {
    setC({ ...c, takeProfitLevels: c.takeProfitLevels.filter((_, idx) => idx !== i) });
  }

  return (
    <div>
      <div className="grid sm:grid-cols-2 gap-x-4">
        <Field label="Kripto aktīva nosaukums"><TextInput value={c.name} onChange={set("name")} placeholder="piem., Solana" /></Field>
        <Field label="Tikeris"><TextInput value={c.ticker} onChange={set("ticker")} placeholder="SOL" /></Field>
        <Field label="Turētais daudzums"><TextInput value={c.amount} onChange={set("amount")} placeholder="120" /></Field>
        <Field label="Vidējā iepirkuma cena"><TextInput value={c.avgEntry} onChange={set("avgEntry")} placeholder="$142" /></Field>
        <Field label="Kopā ieguldīts"><TextInput value={c.totalInvested} onChange={set("totalInvested")} placeholder="$5,000" /></Field>
        <Field label="Iegādes datums"><TextInput type="date" value={c.purchaseDate} onChange={set("purchaseDate")} /></Field>
        <Field label="Mērķa sadalījums %"><TextInput value={c.targetAllocation} onChange={set("targetAllocation")} placeholder="20" /></Field>
      </div>
      <Field label="Kāpēc es to nopirku"><TextArea value={c.thesis} onChange={set("thesis")} placeholder="Mana sākotnējā investīciju tēze" /></Field>
      <Field label="Kas anulētu manu tēzi"><TextArea value={c.invalidation} onChange={set("invalidation")} placeholder="Konkrēti fundamentāli iemesli, kas liktu pārdomāt" /></Field>
      <Field label="Kas NAV iemesls pārdot (atdalīts ar komatiem)"><TextArea value={c.notSellReasons} onChange={set("notSellReasons")} /></Field>

      <Field label="Peļņas fiksācijas plāns">
        <div className="flex flex-wrap gap-1.5 mb-2">
          {(c.takeProfitLevels || []).map((l, i) => (
            <span key={i} className="text-xs px-2 py-1 rounded border border-[#2C2F36] text-[#C9C7C0] flex items-center gap-1.5">
              {l.multiple}x \u2192 pārdot {l.pct}%
              <button onClick={() => removeLevel(i)} className="text-[#8B8D93] hover:text-[#C98369]"><X size={11} /></button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <TextInput placeholder="reizinājums, piem., 5" value={tpMultiple} onChange={(e) => setTpMultiple(e.target.value)} />
          <TextInput placeholder="pārdot %, piem., 20" value={tpPct} onChange={(e) => setTpPct(e.target.value)} />
          <Btn variant="ghost" onClick={addLevel}>Pievienot</Btn>
        </div>
      </Field>

      <div className="flex gap-2 pt-3 border-t border-[#23262B] mt-2">
        <Btn onClick={() => onSave(c)} disabled={!c.name}>Saglabāt</Btn>
        <Btn variant="ghost" onClick={onCancel}>Atcelt</Btn>
      </div>
    </div>
  );
}

/* ----------------------------- lock mode ----------------------------- */

function LockModeView({ core, setCore, portfolio, setTab, experiences = [], addJournalEntry }) {
  const lock = core.lock;
  const [duration, setDuration] = useState(90);
  const [custom, setCustom] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [emergency, setEmergency] = useState(false);

  if (lock.locked) {
    return (
      <div>
        <Eyebrow>Bloķēšanas režīms</Eyebrow>
        <SectionTitle>Bloķēšana aktīva</SectionTitle>
        <Panel className="p-6 space-y-2 text-sm">
          <Row label="Sākts" value={fmtDate(lock.startDate)} />
          <Row label="Ilgums" value={`${lock.durationDays} dienas`} />
          <Row label="Nākamais pārskats" value={fmtDate(lock.nextReview)} />
          <Row label="Bloķētas pozīcijas" value={`${portfolio.length}`} />
        </Panel>
        <p className="text-xs text-[#5A5D64] mt-4 mb-5">Bloķēšana automātiski beidzas Pārskata dienā. Agrīnas atbloķēšanas pogas apzināti nav.</p>

        <Panel className="p-5 border-[#7A4638]/50">
          <div className="flex items-center gap-2 mb-2">
            <ShieldAlert size={15} className="text-[#C98369]" />
            <Eyebrow>Ārkārtas pārskats</Eyebrow>
          </div>
          <p className="text-xs text-[#8B8D93] mb-4 max-w-md">
            Tikai nopietnai drošības problēmai, projekta uzlaušanai, tēzes fundamentālai anulēšanai, nopietnām tokenomikas izmaiņām vai iepriekš noteiktam peļņas fiksācijas notikumam. Ne cenas kustībai.
          </p>
          <Btn variant="danger" onClick={() => setEmergency(true)}>Sākt ārkārtas pārskatu</Btn>
        </Panel>

        {emergency && <EmergencyReview core={core} setCore={setCore} onClose={() => setEmergency(false)} experiences={experiences} addJournalEntry={addJournalEntry} />}
      </div>
    );
  }

  const days = custom ? parseInt(custom, 10) || 0 : duration;

  return (
    <div>
      <Eyebrow>Bloķēšanas režīms</Eyebrow>
      <SectionTitle sub="Izvēlies ilgumu. Kad tiks aktivizēta bloķēšana, tava tēze un peļņas fiksācijas plāns kļūs tikai lasāmi līdz Pārskata dienai.">
        Sākt bloķēšanas periodu
      </SectionTitle>

      {!confirming ? (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
            {[30, 60, 90, 120].map((d) => (
              <button key={d} onClick={() => { setDuration(d); setCustom(""); }}
                className={`py-3 rounded-md border text-sm font-mono ${duration === d && !custom ? "border-[#B8935F] text-[#B8935F]" : "border-[#2C2F36] text-[#8B8D93] hover:text-[#EDEAE3]"}`}>
                {d} dienas
              </button>
            ))}
          </div>
          <Field label="Vai savs periods (dienās)">
            <TextInput type="number" value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="piem., 45" />
          </Field>
          <Btn onClick={() => setConfirming(true)} disabled={!days || portfolio.length === 0}>Pārskatīt pirms bloķēšanas</Btn>
          {portfolio.length === 0 && <p className="text-xs text-[#8B8D93] mt-3">Vispirms pievieno vismaz vienu portfeļa pozīciju.</p>}
        </>
      ) : (
        <div>
          <Panel className="p-5 mb-4">
            <Eyebrow>Pēdējā pārbaude</Eyebrow>
            <div className="space-y-3 mt-2">
              <div>
                <div className="text-xs text-[#8B8D93] mb-1">Portfelis ({portfolio.length} pozīcijas)</div>
                {portfolio.map((c) => (
                  <div key={c.id} className="text-sm font-mono text-[#C9C7C0]">{c.ticker || c.name} \u2014 mērķis {c.targetAllocation || "\u2014"}%, tēze {c.thesis ? "\u2713 ir" : "\u2014 nav"}, peļņas fiksācija {c.takeProfitLevels?.length ? `\u2713 ${c.takeProfitLevels.length} līmeņi` : "\u2014 nav"}</div>
                ))}
              </div>
              <Row label="Bloķēšanas ilgums" value={`${days} dienas`} />
              <Row label="Nākamais pārskatīšanas datums" value={fmtDate(addDays(todayISO(), days))} />
            </div>
          </Panel>
          <div className="flex gap-2">
            <Btn onClick={() => {
              const start = todayISO();
              setCore((c) => ({ ...c, lock: { locked: true, startDate: start, durationDays: days, nextReview: addDays(start, days) } }));
              setConfirming(false);
              setTab("dashboard");
            }}>Sākt bloķēšanu</Btn>
            <Btn variant="ghost" onClick={() => setConfirming(false)}>Atpakaļ</Btn>
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-[#8B8D93] font-mono text-xs uppercase tracking-wider">{label}</span>
      <span className="text-[#EDEAE3]">{value}</span>
    </div>
  );
}

/* ----------------------------- parking lot ----------------------------- */

function ParkingLot({ parking, setParking, locked, onPromote }) {
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ name: "", ticker: "", source: "", reason: "", notes: "" });

  function add() {
    if (!form.name) return;
    setParking((p) => [{ id: uid(), dateDiscovered: todayISO(), ...form }, ...p]);
    setForm({ name: "", ticker: "", source: "", reason: "", notes: "" });
    setAdding(false);
  }
  function remove(id) { setParking((p) => p.filter((c) => c.id !== id)); }

  return (
    <div>
      <div className="flex items-start justify-between gap-4 mb-6">
        <SectionTitle sub="Kad kripto aktīvs piesaista tavu uzmanību, tas nonāk šeit, nevis izpētē. Ideja netiek noraidīta \u2014 tā tiek novietota stāvvietā.">
          {"\uD83C\uDD7F\uFE0F Coina ideju stāvvieta"}
        </SectionTitle>
        <Btn onClick={() => setAdding(true)}><Plus size={14} className="inline mr-1 -mt-0.5" />Novietot kripto aktīvu</Btn>
      </div>

      {locked && (
        <div className="text-xs text-[#B8935F] font-mono uppercase tracking-wider mb-4 flex items-center gap-1.5">
          <Lock size={11} /> Bloķēšana aktīva \u2014 novietot drīkst, pārcelt uz portfeli nedrīkst
        </div>
      )}

      {parking.length === 0 && <Panel className="p-8 text-center text-sm text-[#8B8D93]">Vēl nekas nav novietots.</Panel>}

      <div className="space-y-2.5">
        {parking.map((c) => {
          const parked = daysBetween(c.dateDiscovered, todayISO());
          return (
            <Panel key={c.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-serif text-base">{c.name} <span className="text-[#8B8D93] text-sm font-mono">{c.ticker}</span></div>
                  <div className="text-xs text-[#8B8D93] mt-1">{c.source && `no ${c.source} \u00b7 `}{c.reason}</div>
                  {c.notes && <div className="text-xs text-[#5A5D64] mt-1">{c.notes}</div>}
                  <div className="text-[10px] font-mono uppercase tracking-widest text-[#5A5D64] mt-2">
                    Novietots pirms {parked} dien{parked === 1 ? "as" : "ām"} \u00b7 nepēti bloķēšanas režīma laikā
                  </div>
                </div>
                <div className="flex flex-col gap-1.5 items-end shrink-0">
                  {!locked && <button onClick={() => onPromote(c)} className="text-[10px] font-mono uppercase tracking-wider text-[#B8935F] hover:underline">Pārcelt</button>}
                  <button onClick={() => remove(c.id)} className="text-[#5A5D64] hover:text-[#C98369]"><Trash2 size={13} /></button>
                </div>
              </div>
            </Panel>
          );
        })}
      </div>

      {adding && (
        <Modal title="Novietot kripto aktīvu" onClose={() => setAdding(false)}>
          <Field label="Kripto aktīva nosaukums"><TextInput value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Tikeris"><TextInput value={form.ticker} onChange={(e) => setForm({ ...form, ticker: e.target.value })} /></Field>
          <Field label="Kur to atklāji"><TextInput value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} placeholder="X, draugs, kopiena..." /></Field>
          <Field label="Kāpēc tas piesaistīja uzmanību"><TextArea value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} /></Field>
          <Field label="Piezīmes (nav obligāti)"><TextArea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Field>
          <div className="flex gap-2 pt-2">
            <Btn onClick={add} disabled={!form.name}>Novietot</Btn>
            <Btn variant="ghost" onClick={() => setAdding(false)}>Atcelt</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ----------------------------- impulse check ----------------------------- */

function ImpulseCheck({ onLog, setTab }) {
  const [step, setStep] = useState(0);
  const [action, setAction] = useState(null);
  const [reason, setReason] = useState(null);
  const [answers, setAnswers] = useState({ withoutPrice: null, fundamental: null, candle: null, recreate: null, canWait: null });
  const [coin, setCoin] = useState("");
  const [result, setResult] = useState(null);

  function reset() {
    setStep(0); setAction(null); setReason(null);
    setAnswers({ withoutPrice: null, fundamental: null, candle: null, recreate: null, canWait: null });
    setCoin(""); setResult(null);
  }

  function finish() {
    const emotional = EMOTIONAL_REASONS.has(reason) &&
      (answers.withoutPrice === "Nē" || answers.candle === "Jā" || answers.recreate === "Jā" || answers.fundamental === "Nē");
    const resolution = emotional ? "no-action" : "proceed-with-care";
    setResult(resolution);
    onLog({
      type: "impulse", coin, wantedTo: action, why: reason, emotionLevel: null,
      emotion: null, resolution, answers,
    });
  }

  if (result) {
    return (
      <div>
        <Eyebrow>Impulsu pārbaude</Eyebrow>
        {result === "no-action" ? (
          <>
            <SectionTitle>{"\uD83D\uDD12 Šodien bez darbības"}</SectionTitle>
            <Panel className="p-6 text-sm text-[#C9C7C0]">
              Pieraksti šo domu un pārskati to rīt. Tas ir saglabāts tavā Lēmumu žurnālā.
            </Panel>
          </>
        ) : (
          <>
            <SectionTitle>Ierakstīts</SectionTitle>
            <Panel className="p-6 text-sm text-[#C9C7C0]">
              Šķiet, ka tam varētu būt fundamentāls, nevis emocionāls pamats. Tas tik un tā ir saglabāts tavā žurnālā \u2014 ļauj tam nogulēt 24 stundas, pirms rīkojies, saskaņā ar taviem likumiem.
            </Panel>
          </>
        )}
        {(action === "PIRKT" || action === "ROTĒT / MAINĪT") && (
          <Panel className="p-4 mt-3 text-sm text-[#8B8D93] flex items-center justify-between gap-3">
            <span>Jebkuram pirkumam vai rotācijai joprojām nepieciešama pilna Pirkšanas pauze.</span>
            {setTab && <Btn variant="ghost" onClick={() => setTab("cooldown")}>Doties uz turieni <ArrowRight size={13} className="inline ml-1 -mt-0.5" /></Btn>}
          </Panel>
        )}
        <Btn className="mt-4" variant="ghost" onClick={reset}>Jauna pārbaude</Btn>
      </div>
    );
  }

  const steps = [
    {
      q: "Ko tu gribi darīt?",
      render: () => (
        <div className="grid grid-cols-3 gap-2">
          {["PIRKT", "PĀRDOT", "ROTĒT / MAINĪT"].map((a) => (
            <button key={a} onClick={() => { setAction(a); setStep(1); }} className="py-4 rounded-md border border-[#2C2F36] text-sm hover:border-[#B8935F]/60">{a}</button>
          ))}
        </div>
      ),
    },
    {
      q: "Par kuru kripto aktīvu ir runa? (nav obligāti)",
      render: () => (
        <div>
          <TextInput value={coin} onChange={(e) => setCoin(e.target.value)} placeholder="Kripto aktīvs / tikeris" />
          <Btn className="mt-4" onClick={() => setStep(2)}>Turpināt</Btn>
        </div>
      ),
    },
    {
      q: "Kāpēc tu gribi to darīt?",
      render: () => (
        <div className="grid sm:grid-cols-2 gap-2">
          {IMPULSE_REASONS.map((r) => (
            <button key={r} onClick={() => { setReason(r); setStep(3); }} className="py-3 px-3 rounded-md border border-[#2C2F36] text-sm text-left hover:border-[#B8935F]/60">{r}</button>
          ))}
        </div>
      ),
    },
    {
      q: "Vai tu joprojām pieņemtu šo lēmumu, ja nevarētu redzēt cenu?",
      render: () => <YesNo onPick={(v) => { setAnswers((a) => ({ ...a, withoutPrice: v })); setStep(4); }} />,
    },
    {
      q: "Vai kaut kas fundamentāli mainījās?",
      render: () => <YesNo onPick={(v) => { setAnswers((a) => ({ ...a, fundamental: v })); setStep(5); }} />,
    },
    {
      q: "Vai tu reaģē uz zaļu vai sarkanu sveci?",
      render: () => <YesNo onPick={(v) => { setAnswers((a) => ({ ...a, candle: v })); setStep(6); }} />,
    },
    {
      q: "Vai tu mēģini atkārtot iepriekšēju veiksmīgu darījumu?",
      render: () => <YesNo onPick={(v) => { setAnswers((a) => ({ ...a, recreate: v })); setStep(7); }} />,
    },
    {
      q: "Vai šis lēmums var pagaidīt 24 stundas?",
      render: () => <YesNo onPick={(v) => { setAnswers((a) => ({ ...a, canWait: v })); finish(); }} />,
    },
  ];

  const s = steps[step];

  return (
    <div>
      <Eyebrow>Impulsu pārbaude \u00b7 solis {step + 1} no {steps.length}</Eyebrow>
      <SectionTitle>{s.q}</SectionTitle>
      {s.render()}
      {step > 0 && <button onClick={() => setStep(step - 1)} className="text-xs text-[#5A5D64] mt-6 hover:text-[#8B8D93]">Atpakaļ</button>}
    </div>
  );
}

function YesNo({ onPick }) {
  return (
    <div className="grid grid-cols-2 gap-2 max-w-xs">
      <button onClick={() => onPick("Jā")} className="py-3 rounded-md border border-[#2C2F36] text-sm hover:border-[#B8935F]/60">Jā</button>
      <button onClick={() => onPick("Nē")} className="py-3 rounded-md border border-[#2C2F36] text-sm hover:border-[#B8935F]/60">Nē</button>
    </div>
  );
}

/* ----------------------------- decision journal ----------------------------- */

function DecisionJournal({ journal, emergencyReviews = [] }) {
  const [emotionFilter, setEmotionFilter] = useState("");
  const [note, setNote] = useState(null);

  const total = journal.length;
  const avoided = journal.filter((j) => j.resolution === "no-action").length;
  const cooling = emergencyReviews.length;

  const filtered = emotionFilter ? journal.filter((j) => j.why === emotionFilter || j.emotion === emotionFilter) : journal;

  const typeLabels = { impulse: "impulss", cooldown: "pauze", emergency: "ārkārtas" };

  return (
    <div>
      <Eyebrow>Lēmumu žurnāls</Eyebrow>
      <SectionTitle sub="Katrs impulss, doma vai kārdinājums \u2014 pierakstīts un pārskatāms.">Lēmumu žurnāls</SectionTitle>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <Stat label="Ieraksti kopā" value={total} />
        <Stat label="Novērsti impulsīvi darījumi" value={avoided} accent />
        <Stat label="24h atdzišanas periodi" value={cooling} />
        <Stat label="Žurnāla sērija" value={`${total ? daysBetween(journal[journal.length-1]?.datetime?.slice(0,10) || todayISO(), todayISO()) : 0} d.`} small />
      </div>

      {journal.length === 0 && <Panel className="p-8 text-center text-sm text-[#8B8D93]">Vēl nav ierakstu. Šeit parādīsies impulsu pārbaudes un ikdienas atzīmes.</Panel>}

      <div className="space-y-2">
        {filtered.map((j) => (
          <Panel key={j.id} className="p-4 text-sm cursor-pointer" onClick={() => setNote(j)}>
            <div className="flex items-center justify-between">
              <div className="font-mono text-xs text-[#8B8D93]">{new Date(j.datetime).toLocaleString("lv-LV", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</div>
              <span className={`text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded ${j.resolution === "no-action" ? "text-[#B8935F] border border-[#B8935F]/40" : "text-[#8B8D93] border border-[#2C2F36]"}`}>
                {j.resolution === "no-action" ? "Bez darbības" : (typeLabels[j.type] || j.type)}
              </span>
            </div>
            <div className="mt-1.5 text-[#C9C7C0]">
              {j.wantedTo && <>{j.wantedTo} {j.coin && `\u00b7 ${j.coin}`} \u2014 </>}{j.why || j.emotion}
            </div>
          </Panel>
        ))}
      </div>

      {note && (
        <Modal title="Ieraksts" onClose={() => setNote(null)}>
          <pre className="text-xs text-[#C9C7C0] whitespace-pre-wrap font-mono">{JSON.stringify(note, null, 2)}</pre>
        </Modal>
      )}
    </div>
  );
}

/* ----------------------------- rules ----------------------------- */

function RulesView({ core, setCore, locked }) {
  const [newRule, setNewRule] = useState("");

  function addRule() {
    if (!newRule.trim()) return;
    setCore((c) => ({ ...c, rules: [...c.rules, newRule.trim()] }));
    setNewRule("");
  }
  function removeRule(i) {
    setCore((c) => ({ ...c, rules: c.rules.filter((_, idx) => idx !== i) }));
  }

  return (
    <div>
      <Eyebrow>Pastāvīgi</Eyebrow>
      <SectionTitle sub="Lasāmi jebkurā brīdī, pat aktīvas bloķēšanas laikā.">Manas kripto likumi</SectionTitle>

      <div className="space-y-2 mb-6">
        {core.rules.map((r, i) => (
          <div key={i} className="flex items-start gap-3 py-2.5 border-b border-[#1B1D23]">
            <span className="font-mono text-xs text-[#5A5D64] mt-0.5 w-5 shrink-0">{String(i + 1).padStart(2, "0")}</span>
            <span className="text-sm text-[#C9C7C0] flex-1">{r}</span>
            <button onClick={() => removeRule(i)} className="text-[#5A5D64] hover:text-[#C98369] shrink-0"><Trash2 size={13} /></button>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <TextInput value={newRule} onChange={(e) => setNewRule(e.target.value)} placeholder="Pievienot likumu" onKeyDown={(e) => e.key === "Enter" && addRule()} />
        <Btn variant="ghost" onClick={addRule}>Pievienot</Btn>
      </div>
    </div>
  );
}

/* ----------------------------- review day ----------------------------- */

function ReviewDay({ core, setCore, portfolio, parking, journal, cooldowns = [], reviewReady, lock, setTab }) {
  const [thesisStatus, setThesisStatus] = useState({});
  const [parkingStatus, setParkingStatus] = useState({});
  const [nextDuration, setNextDuration] = useState(90);

  if (!reviewReady) {
    return (
      <div>
        <Eyebrow>Pārskata diena</Eyebrow>
        <SectionTitle sub="Šī sadaļa atbloķējas automātiski, kad beidzas tavs pašreizējais bloķēšanas periods.">Vēl nav pieejama</SectionTitle>
        <Panel className="p-8 text-center text-sm text-[#8B8D93]">
          {lock.locked ? `Tavs pārskats atveras ${fmtDate(lock.nextReview)}.` : "Vispirms sāc bloķēšanas periodu."}
        </Panel>
      </div>
    );
  }

  const totalImpulses = journal.filter((j) => j.type === "impulse").length;
  const avoidedImpulses = journal.filter((j) => j.resolution === "no-action").length;
  const triggerCounts = {};
  journal.forEach((j) => { if (j.why) triggerCounts[j.why] = (triggerCounts[j.why] || 0) + 1; });
  const topTriggers = Object.entries(triggerCounts).sort((a, b) => b[1] - a[1]).slice(0, 3);

  function startNext() {
    const start = todayISO();
    setCore((c) => ({ ...c, lock: { locked: true, startDate: start, durationDays: nextDuration, nextReview: addDays(start, nextDuration) } }));
    setTab("dashboard");
  }

  return (
    <div>
      <Eyebrow>Pārskata diena</Eyebrow>
      <SectionTitle sub="Izej cauri katram solim apzināti. Šis ir vienīgais brīdis, kad tavam plānam vajadzētu mainīties.">Pārskata diena</SectionTitle>

      <Panel className="p-5 mb-5">
        <Eyebrow>1. Portfeļa tēze</Eyebrow>
        <div className="space-y-3 mt-2">
          {portfolio.map((c) => (
            <div key={c.id} className="border-b border-[#1B1D23] pb-3 last:border-0">
              <div className="text-sm font-medium mb-1">{c.name} <span className="text-[#8B8D93] font-mono text-xs">{c.ticker}</span></div>
              <div className="text-xs text-[#8B8D93] mb-2">Vai tēze ir mainījusies?</div>
              <div className="flex gap-2">
                {["JĀ", "NĒ", "NEZINU"].map((o) => (
                  <button key={o} onClick={() => setThesisStatus((s) => ({ ...s, [c.id]: o }))}
                    className={`text-xs px-3 py-1.5 rounded border font-mono ${thesisStatus[c.id] === o ? "border-[#B8935F] text-[#B8935F]" : "border-[#2C2F36] text-[#8B8D93]"}`}>
                    {o}
                  </button>
                ))}
              </div>
            </div>
          ))}
          {portfolio.length === 0 && <div className="text-sm text-[#8B8D93]">Nav pozīciju.</div>}
        </div>
      </Panel>

      <Panel className="p-5 mb-5">
        <Eyebrow>2. Ideju stāvvieta</Eyebrow>
        <div className="space-y-3 mt-2">
          {parking.map((c) => {
            const parked = daysBetween(c.dateDiscovered, todayISO());
            return (
              <div key={c.id} className="border-b border-[#1B1D23] pb-3 last:border-0">
                <div className="text-sm font-medium mb-1">{c.name} <span className="text-[#5A5D64] text-xs font-mono">novietots pirms {parked} d.</span></div>
                <div className="text-xs text-[#8B8D93] mb-2">Vai tas joprojām interesē, vai tas bija īslaicīgs FOMO?</div>
                <div className="flex gap-2">
                  {["Joprojām interesē", "Bija FOMO", "Vēl nav pagājis pietiekami daudz laika"].map((o) => (
                    <button key={o} onClick={() => setParkingStatus((s) => ({ ...s, [c.id]: o }))}
                      className={`text-xs px-3 py-1.5 rounded border font-mono ${parkingStatus[c.id] === o ? "border-[#B8935F] text-[#B8935F]" : "border-[#2C2F36] text-[#8B8D93]"}`}>
                      {o}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
          {parking.length === 0 && <div className="text-sm text-[#8B8D93]">Nekas nav novietots.</div>}
        </div>
      </Panel>

      {cooldowns.some((c) => c.duringLock && c.status === "pending" && Date.now() >= c.coolOffUntil) && (
        <Panel className="p-5 mb-5 border-[#B8935F]/30">
          <Eyebrow>Pirkšanas idejas, kas gaida galīgo lēmumu</Eyebrow>
          <div className="space-y-2 mt-2">
            {cooldowns.filter((c) => c.duringLock && c.status === "pending" && Date.now() >= c.coolOffUntil).map((c) => (
              <div key={c.id} className="text-sm text-[#C9C7C0]">{c.coin} <span className="text-xs text-[#8B8D93] font-mono">\u2014 pauze pabeigta, novietots bloķēšanas laikā</span></div>
            ))}
          </div>
          <Btn variant="ghost" className="mt-3" onClick={() => setTab("cooldown")}>Pārskatīt Pirkšanas pauzē</Btn>
        </Panel>
      )}

      <Panel className="p-5 mb-5">
        <Eyebrow>3. Lēmumu žurnāls</Eyebrow>
        <div className="grid grid-cols-2 gap-3 mt-2">
          <Stat label="Impulsi" value={totalImpulses} small />
          <Stat label="Novērsti" value={avoidedImpulses} small accent />
        </div>
        {topTriggers.length > 0 && (
          <div className="mt-3 text-xs text-[#8B8D93]">
            Biežākie izraisītāji: {topTriggers.map(([t, n]) => `${t} (${n})`).join(", ")}
          </div>
        )}
      </Panel>

      <Panel className="p-5">
        <Eyebrow>4. Sākt nākamo bloķēšanas periodu</Eyebrow>
        <div className="grid grid-cols-4 gap-2 mt-3 mb-4 max-w-sm">
          {[30, 60, 90, 120].map((d) => (
            <button key={d} onClick={() => setNextDuration(d)} className={`py-2.5 rounded-md border text-xs font-mono ${nextDuration === d ? "border-[#B8935F] text-[#B8935F]" : "border-[#2C2F36] text-[#8B8D93]"}`}>{d} d.</button>
          ))}
        </div>
        <Btn onClick={startNext}>Sākt jaunu bloķēšanas periodu</Btn>
      </Panel>
    </div>
  );
}

/* ----------------------------- emergency review ----------------------------- */

function EmergencyReview({ core, setCore, onClose, experiences = [], addJournalEntry }) {
  const [step, setStep] = useState(0); // 0=questions,memory,recovery,1=cooling,2=done
  const [answers, setAnswers] = useState({
    whatChanged: "", invalidates: null, priceOrFundamental: null, withoutPrice: null, reacting: null,
  });
  const [pendingMemory, setPendingMemory] = useState(null);
  const [activeId, setActiveId] = useState(null);

  const active = (core.emergencyReviews || []).find((r) => r.id === activeId && !r.resolved);
  const pending = (core.emergencyReviews || []).find((r) => !r.resolved);

  useEffect(() => {
    if (pending) { setActiveId(pending.id); setStep(1); }
  }, []); // eslint-disable-line

  function goToMemoryOrSubmit() {
    const matches = relevantExperiences(experiences, answers.whatChanged);
    if (matches.length) setStep("memory");
    else setStep("recovery");
  }

  function submit(memoryResult, recoveryResult) {
    const id = uid();
    const record = {
      id, createdAt: new Date().toISOString(), ...answers,
      memoryDifferent: memoryResult?.different ?? null, memoryExplanation: memoryResult?.explanation || "",
      recoveryChasing: recoveryResult?.chasing ?? false, recoveryForcedNoAction: recoveryResult?.forcedNoAction ?? false,
      coolOffUntil: Date.now() + 24 * 3600 * 1000, resolved: false,
    };
    setCore((c) => ({ ...c, emergencyReviews: [record, ...(c.emergencyReviews || [])] }));
    addJournalEntry && addJournalEntry({ type: "emergency", coin: "", wantedTo: "Ārkārtas pārskats", why: answers.priceOrFundamental, resolution: "cooling-started" });
    setActiveId(id);
    setStep(1);
  }

  function resolve() {
    setCore((c) => ({ ...c, emergencyReviews: c.emergencyReviews.map((r) => r.id === activeId ? { ...r, resolved: true } : r) }));
    setStep(2);
  }

  const now = Date.now();
  const remainingMs = active ? active.coolOffUntil - now : 0;
  const canDecide = active && remainingMs <= 0;

  return (
    <Modal title="Ārkārtas pārskats" onClose={onClose} wide>
      {step === 0 && (
        <div className="space-y-4">
          <Field label="Kas tieši mainījās?">
            <TextArea value={answers.whatChanged} onChange={(e) => setAnswers({ ...answers, whatChanged: e.target.value })} />
          </Field>
          <QuestionYesNo label="Vai tas anulē tavu sākotnējo tēzi?" value={answers.invalidates} onChange={(v) => setAnswers({ ...answers, invalidates: v })} />
          <QuestionChoice label="Vai tā ir cenas kustība vai fundamentālas izmaiņas?" options={["Cenas kustība", "Fundamentālas izmaiņas"]} value={answers.priceOrFundamental} onChange={(v) => setAnswers({ ...answers, priceOrFundamental: v })} />
          <QuestionYesNo label="Vai es pieņemtu šo lēmumu, ja cena nebūtu redzama?" value={answers.withoutPrice} onChange={(v) => setAnswers({ ...answers, withoutPrice: v })} />
          <QuestionYesNo label="Vai es reaģēju uz bailēm, FOMO vai citu kripto aktīvu?" value={answers.reacting} onChange={(v) => setAnswers({ ...answers, reacting: v })} />
          <Btn onClick={goToMemoryOrSubmit} disabled={!answers.whatChanged || !answers.invalidates || !answers.priceOrFundamental || !answers.withoutPrice || !answers.reacting}>
            Sākt 24 stundu atdzišanas periodu
          </Btn>
        </div>
      )}
      {step === "memory" && (
        <MemoryCheckBlock experiences={experiences} queryText={answers.whatChanged}
          onResolved={(memoryResult) => { setPendingMemory(memoryResult); setStep("recovery"); }} />
      )}
      {step === "recovery" && (
        <RecoveryTrapCheck onResolved={(recoveryResult) => submit(pendingMemory, recoveryResult)} />
      )}
      {step === 1 && active && (
        <div className="text-center py-4">
          <Clock size={26} className="mx-auto text-[#C98369] mb-3" />
          {canDecide ? (
            <>
              <p className="text-sm text-[#C9C7C0] mb-5">Atdzišanas periods ir beidzies. Pārskati savas rakstiskās atbildes pirms lēmuma pieņemšanas.</p>
              <Panel className="text-left p-4 mb-5 text-xs text-[#8B8D93] space-y-1">
                <div><span className="text-[#C9C7C0]">Kas mainījās:</span> {active.whatChanged}</div>
                <div><span className="text-[#C9C7C0]">Anulē tēzi:</span> {active.invalidates}</div>
                <div><span className="text-[#C9C7C0]">Cena vai fundamentāls:</span> {active.priceOrFundamental}</div>
              </Panel>
              <Btn onClick={resolve}>Atzīmēt kā pārskatītu</Btn>
            </>
          ) : (
            <>
              <p className="text-sm text-[#C9C7C0] mb-2">Vēl nepieņem lēmumu. Tavs emocionālais stāvoklis var mainīties.</p>
              <p className="font-mono text-xs text-[#8B8D93]">Atbloķēsies pēc {Math.ceil(remainingMs / 3600000)} st {Math.ceil((remainingMs % 3600000) / 60000)} min</p>
            </>
          )}
        </div>
      )}
      {step === 2 && (
        <div className="text-center py-6 text-sm text-[#C9C7C0]">Pārskatīts un ierakstīts. Dodies uz Pārskata dienu vai savu portfeli nākamajam iepriekš noteiktajam solim.</div>
      )}
    </Modal>
  );
}

function QuestionYesNo({ label, value, onChange }) {
  return (
    <div>
      <div className="text-sm text-[#C9C7C0] mb-2">{label}</div>
      <div className="grid grid-cols-2 gap-2 max-w-xs">
        {["Jā", "Nē"].map((v) => (
          <button key={v} onClick={() => onChange(v)} className={`py-2.5 rounded-md border text-sm font-mono ${value === v ? "border-[#B8935F] text-[#B8935F]" : "border-[#2C2F36] text-[#8B8D93]"}`}>{v}</button>
        ))}
      </div>
    </div>
  );
}
function QuestionChoice({ label, options, value, onChange }) {
  return (
    <div>
      <div className="text-sm text-[#C9C7C0] mb-2">{label}</div>
      <div className="grid grid-cols-2 gap-2 max-w-sm">
        {options.map((v) => (
          <button key={v} onClick={() => onChange(v)} className={`py-2.5 rounded-md border text-xs font-mono ${value === v ? "border-[#B8935F] text-[#B8935F]" : "border-[#2C2F36] text-[#8B8D93]"}`}>{v}</button>
        ))}
      </div>
    </div>
  );
}

/* ----------------------------- memory check (shared) ----------------------------- */

function MemoryCheckBlock({ experiences, queryText, onResolved }) {
  const matches = relevantExperiences(experiences, queryText);
  const [different, setDifferent] = useState(null);
  const [explanation, setExplanation] = useState("");

  useEffect(() => {
    if (matches.length === 0) onResolved(null);
  }, []); // eslint-disable-line

  if (matches.length === 0) {
    // nothing relevant on file \u2014 continue without gating
    return <div className="text-center py-6 text-sm text-[#8B8D93]">Nav saistītas iepriekšējās pieredzes. Turpinām\u2026</div>;
  }

  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <AlertTriangle size={15} className="text-[#B8935F]" />
        <span className="font-serif text-lg">{"\u26A0\uFE0F Tu jau esi bijis šajā situācijā"}</span>
      </div>
      <div className="space-y-3 mb-5">
        {matches.map((e) => (
          <Panel key={e.id} className="p-4">
            <div className="text-xs font-mono text-[#8B8D93] mb-1">{fmtDate(e.date)} \u00b7 {e.type}</div>
            <div className="text-sm text-[#C9C7C0] mb-2 whitespace-pre-wrap">{(e.story || "").slice(0, 220)}{(e.story || "").length > 220 ? "\u2026" : ""}</div>
            {e.lesson && (
              <div className="text-xs px-2.5 py-1.5 rounded border border-[#B8935F]/40 text-[#B8935F] inline-block">
                {"\uD83D\uDCA1 Mana mācība:"} {e.lesson}
              </div>
            )}
          </Panel>
        ))}
      </div>
      <div className="text-sm text-[#C9C7C0] mb-2">Vai šī situācija patiešām atšķiras no tavas iepriekšējās pieredzes?</div>
      <div className="grid grid-cols-2 gap-2 max-w-xs mb-3">
        {["Jā", "Nē"].map((v) => (
          <button key={v} onClick={() => setDifferent(v)} className={`py-2.5 rounded-md border text-sm font-mono ${different === v ? "border-[#B8935F] text-[#B8935F]" : "border-[#2C2F36] text-[#8B8D93]"}`}>{v}</button>
        ))}
      </div>
      {different === "Jā" && (
        <Field label="Paskaidro, kas tieši ir citādi">
          <TextArea value={explanation} onChange={(e) => setExplanation(e.target.value)} />
        </Field>
      )}
      <Btn onClick={() => onResolved({ different: different === "Jā", explanation })} disabled={!different || (different === "Jā" && !explanation.trim())}>
        Turpināt
      </Btn>
    </div>
  );
}

/* ----------------------------- recovery trap check (shared) ----------------------------- */

function RecoveryTrapCheck({ onResolved }) {
  const [q1, setQ1] = useState(null); // Jā / Nē / Neesmu pārliecināts
  const [q2, setQ2] = useState(null); // Jā / Nē / Nezinu

  if (q1 === null) {
    return (
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Anchor size={15} className="text-[#B8935F]" />
          <span className="font-serif text-lg">Pagātnes enkura pārbaude</span>
        </div>
        <div className="text-sm text-[#C9C7C0] mb-3">Vai tu šo lēmumu pieņem, lai atgūtu pagātnē zaudēto vai atgrieztos pie iepriekšējā portfolio maksimuma?</div>
        <div className="grid grid-cols-3 gap-2 max-w-sm">
          {["Jā", "Nē", "Neesmu pārliecināts"].map((v) => (
            <button key={v} onClick={() => v === "Nē" ? onResolved({ chasing: false }) : setQ1(v)}
              className="py-2.5 rounded-md border border-[#2C2F36] text-xs font-mono hover:border-[#B8935F]/60">{v}</button>
          ))}
        </div>
      </div>
    );
  }

  if (q2 === null) {
    return (
      <div>
        <Panel className="p-4 mb-4 border-[#7A4638]/50">
          <div className="flex items-center gap-2 mb-1.5">
            <AlertTriangle size={14} className="text-[#C98369]" />
            <span className="text-xs font-mono uppercase tracking-wider text-[#C98369]">{"\u26A0\uFE0F Pagātnes enkura brīdinājums"}</span>
          </div>
          <p className="text-sm text-[#C9C7C0]">Tu šobrīd, iespējams, mēģini labot pagātni, nevis pieņemt labāko lēmumu šodien.</p>
        </Panel>
        <div className="text-sm text-[#C9C7C0] mb-3">Ja tu nekad nebūtu redzējis savu iepriekšējo portfolio maksimumu, vai tu joprojām pieņemtu tieši šo pašu lēmumu?</div>
        <div className="grid grid-cols-3 gap-2 max-w-sm">
          {["Jā", "Nē", "Nezinu"].map((v) => (
            <button key={v} onClick={() => setQ2(v)}
              className="py-2.5 rounded-md border border-[#2C2F36] text-xs font-mono hover:border-[#B8935F]/60">{v}</button>
          ))}
        </div>
      </div>
    );
  }

  if (q2 !== "Jā") {
    return (
      <div className="text-center py-4">
        <div className="text-[10px] font-mono uppercase tracking-widest text-[#B8935F] mb-2">{"\uD83D\uDD12 Šodien bez darbības"}</div>
        <p className="text-sm text-[#C9C7C0] mb-5">Ieteicams 24 stundu atdzišanas periods, pirms turpini.</p>
        <Btn onClick={() => onResolved({ chasing: true, forcedNoAction: true })}>Saprotu</Btn>
      </div>
    );
  }

  return (
    <div className="text-center py-4">
      <p className="text-sm text-[#C9C7C0] mb-5">Labi \u2014 tu apstiprināji, ka šis lēmums būtu tas pats arī bez pagātnes maksimuma. Turpini tālāk.</p>
      <Btn onClick={() => onResolved({ chasing: true, forcedNoAction: false })}>Turpināt</Btn>
    </div>
  );
}

/* ----------------------------- buying cooldown ----------------------------- */

function emptyCooldownForm() {
  return { coin: "", buyType: BUY_TYPES[0], rotateFrom: "", why: "", source: "", trigger: "", confidence: 5, fomo: 5 };
}

function BuyingCooldownView({ cooldowns, setCooldowns, portfolio, parking, setParking, experiences, lock, addJournalEntry, onReadyToBuy, recovery, setRecovery }) {
  const [form, setForm] = useState(emptyCooldownForm());
  const [phase, setPhase] = useState("form"); // form | memory | recovery
  const [pendingMemory, setPendingMemory] = useState(null);
  const [, forceTick] = useState(0);

  useEffect(() => {
    const t = setInterval(() => forceTick((n) => n + 1), 30000);
    return () => clearInterval(t);
  }, []);

  function isNewCoin(coinName) {
    const n = (coinName || "").trim().toLowerCase();
    return !portfolio.some((c) => (c.ticker || "").toLowerCase() === n || (c.name || "").toLowerCase() === n);
  }

  function startCooldown() {
    if (!form.coin || !form.why) return;
    const matches = relevantExperiences(experiences, `${form.coin} ${form.why} ${form.trigger}`);
    if (matches.length) setPhase("memory");
    else setPhase("recovery");
  }

  function finalizeCooldown(memoryResult, recoveryResult) {
    const newCoin = isNewCoin(form.coin);
    const duringLock = lock.locked && form.buyType !== "Pievienot esošai pozīcijai" && newCoin;
    const record = {
      id: uid(), createdAt: new Date().toISOString(), ...form,
      isNewCoin: newCoin, duringLock,
      memoryDifferent: memoryResult?.different ?? null, memoryExplanation: memoryResult?.explanation || "",
      recoveryChasing: recoveryResult?.chasing ?? false, recoveryForcedNoAction: recoveryResult?.forcedNoAction ?? false,
      coolOffUntil: Date.now() + 24 * 3600 * 1000,
      status: "pending", extensions: 0, whatChangedIfNo: "", followUp: null,
    };
    setCooldowns((c) => [record, ...c]);
    addJournalEntry({ type: "cooldown", coin: form.coin, wantedTo: `Pirkt \u00b7 ${form.buyType}`, why: form.trigger || form.why, resolution: "cooling-started" });
    if (duringLock) {
      setParking((p) => [{ id: uid(), dateDiscovered: todayISO(), name: form.coin, ticker: form.coin, source: form.source, reason: form.why, notes: "Automātiski novietots \u2014 bloķēšana aktīva, galīgais lēmums Pārskata dienā" }, ...p]);
    }
    setForm(emptyCooldownForm());
    setPendingMemory(null);
    setPhase("form");
  }

  function updateCooldown(id, patch) {
    setCooldowns((cs) => cs.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }

  const active = cooldowns.filter((c) => c.status === "pending" || c.status === "reconsider");
  const resolved = cooldowns.filter((c) => c.status === "avoided" || c.status === "ready");

  const total = cooldowns.length;
  const completed = cooldowns.filter((c) => Date.now() >= c.coolOffUntil).length;
  const avoided = cooldowns.filter((c) => c.status === "avoided").length;
  const stillConsidered = cooldowns.filter((c) => c.status === "ready" || c.status === "reconsider").length;
  const avgFomo = total ? Math.round((cooldowns.reduce((s, c) => s + (Number(c.fomo) || 0), 0) / total) * 10) / 10 : 0;
  const triggerCounts = {};
  cooldowns.forEach((c) => { if (c.trigger) triggerCounts[c.trigger] = (triggerCounts[c.trigger] || 0) + 1; });
  const topTrigger = Object.entries(triggerCounts).sort((a, b) => b[1] - a[1])[0];
  const avoidanceRate = completed ? Math.round((avoided / completed) * 100) : 0;

  return (
    <div>
      <Eyebrow>Obligāti pirms jebkura pirkuma</Eyebrow>
      <SectionTitle sub="Jauna kripto aktīva pirkšana, pievienošana esošai pozīcijai vai rotācija \u2014 viss sākas šeit. Nekas netiek apstiprināts tajā pašā dienā.">
        {"\u23F3 Pirkšanas pauze"}
      </SectionTitle>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <Stat label="Pirkšanas impulsi" value={total} />
        <Stat label="Pabeigtas pauzes" value={completed} />
        <Stat label="Novērsti impulsi" value={avoided} accent />
        <Stat label="Novēršanas rādītājs" value={`${avoidanceRate}%`} accent />
      </div>
      {topTrigger && (
        <div className="text-xs text-[#8B8D93] mb-6 font-mono">Vidējais FOMO {avgFomo}/10 \u00b7 biežākais izraisītājs: {topTrigger[0]} ({topTrigger[1]})</div>
      )}

      <Panel className="p-5 mb-8">
        <Eyebrow>Ieraksti jaunu ideju</Eyebrow>
        {phase === "form" ? (
          <div className="mt-2">
            <div className="grid sm:grid-cols-2 gap-x-4">
              <Field label="Kuru kripto aktīvu tu gribi pirkt?"><TextInput value={form.coin} onChange={(e) => setForm({ ...form, coin: e.target.value })} /></Field>
              <Field label="Veids">
                <Select value={form.buyType} onChange={(e) => setForm({ ...form, buyType: e.target.value })}>
                  {BUY_TYPES.map((t) => <option key={t}>{t}</option>)}
                </Select>
              </Field>
            </div>
            {form.buyType === BUY_TYPES[2] && (
              <Field label="No kura kripto aktīva tu rotē?"><TextInput value={form.rotateFrom} onChange={(e) => setForm({ ...form, rotateFrom: e.target.value })} /></Field>
            )}
            <Field label="Kāpēc tu gribi to pirkt?"><TextArea value={form.why} onChange={(e) => setForm({ ...form, why: e.target.value })} /></Field>
            <Field label="Kur tu to atklāji?"><TextInput value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} /></Field>
            <Field label="Kas tieši šodien tevi rosināja to pirkt?"><TextArea value={form.trigger} onChange={(e) => setForm({ ...form, trigger: e.target.value })} /></Field>
            <div className="grid sm:grid-cols-2 gap-x-4">
              <Field label={`Pārliecība (1\u201310): ${form.confidence}`}>
                <input type="range" min="1" max="10" value={form.confidence} onChange={(e) => setForm({ ...form, confidence: e.target.value })} className="w-full accent-[#B8935F]" />
              </Field>
              <Field label={`FOMO līmenis (1\u201310): ${form.fomo}`}>
                <input type="range" min="1" max="10" value={form.fomo} onChange={(e) => setForm({ ...form, fomo: e.target.value })} className="w-full accent-[#B8935F]" />
              </Field>
            </div>
            <Btn onClick={startCooldown} disabled={!form.coin || !form.why}>Sākt 24 stundu pauzi</Btn>
          </div>
        ) : phase === "memory" ? (
          <div className="mt-2">
            <MemoryCheckBlock experiences={experiences} queryText={`${form.coin} ${form.why} ${form.trigger}`}
              onResolved={(memoryResult) => { setPendingMemory(memoryResult); setPhase("recovery"); }} />
          </div>
        ) : (
          <div className="mt-2">
            <RecoveryTrapCheck onResolved={(recoveryResult) => finalizeCooldown(pendingMemory, recoveryResult)} />
          </div>
        )}
      </Panel>

      {active.length > 0 && (
        <div className="mb-8">
          <Eyebrow>Aktīvās</Eyebrow>
          <div className="space-y-3 mt-2">
            {active.map((c) => (
              <CooldownCard key={c.id} record={c} lock={lock} experiences={experiences}
                onUpdate={(patch) => updateCooldown(c.id, patch)}
                onLog={addJournalEntry} onReadyToBuy={onReadyToBuy} />
            ))}
          </div>
        </div>
      )}

      {resolved.length > 0 && (
        <div>
          <Eyebrow>Vēsture</Eyebrow>
          <div className="space-y-2 mt-2">
            {resolved.map((c) => (
              <Panel key={c.id} className="p-3 text-sm flex items-center justify-between">
                <div>
                  <span className="text-[#C9C7C0]">{c.coin}</span>
                  <span className="text-[#5A5D64] text-xs font-mono ml-2">{fmtDate(c.createdAt?.slice(0, 10))}</span>
                </div>
                <span className={`text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded ${c.status === "avoided" ? "text-[#B8935F] border border-[#B8935F]/40" : "text-[#8B8D93] border border-[#2C2F36]"}`}>
                  {c.status === "avoided" ? "Impulss novērsts \u2713" : "Gatavs"}
                </span>
              </Panel>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const EMPTY_FOLLOWUP = { thesisSame: null, wouldBuyLower: null, withoutCandle: null, holdVolatility: null, partOfPlan: null };

function CooldownCard({ record, lock, experiences, onUpdate, onLog, onReadyToBuy }) {
  const now = Date.now();
  const remaining = record.coolOffUntil - now;
  const due = remaining <= 0;
  const [whatChanged, setWhatChanged] = useState("");
  const [followUp, setFollowUp] = useState(EMPTY_FOLLOWUP);
  const [showYesNo, setShowYesNo] = useState(null); // null | "no" | "yes"

  // Reset the local decision flow whenever a fresh round starts (new extension).
  useEffect(() => {
    setShowYesNo(null);
    setFollowUp(EMPTY_FOLLOWUP);
    setWhatChanged("");
  }, [record.extensions]);

  const lockedNewCoin = lock.locked && record.isNewCoin && record.buyType !== "Pievienot esošai pozīcijai";

  function markAvoided() {
    onUpdate({ status: "avoided", whatChangedIfNo: whatChanged });
    onLog({ type: "cooldown", coin: record.coin, wantedTo: "Pirkt", why: record.trigger, resolution: "no-action" });
  }

  function submitFollowUp() {
    const emotional = ["thesisSame", "wouldBuyLower", "withoutCandle", "holdVolatility", "partOfPlan"]
      .some((k) => followUp[k] === "Nē");
    if (emotional) {
      onUpdate({ status: "reconsider", coolOffUntil: Date.now() + 24 * 3600 * 1000, extensions: (record.extensions || 0) + 1 });
      onLog({ type: "cooldown", coin: record.coin, wantedTo: "Pirkt", why: record.trigger, resolution: "extended" });
    } else {
      onUpdate({ status: "ready", followUp });
      onLog({ type: "cooldown", coin: record.coin, wantedTo: "Pirkt", why: record.trigger, resolution: "proceed" });
    }
  }

  let phase;
  if (!due) phase = "waiting";
  else if (lockedNewCoin) phase = "lockedNewCoin";
  else if (record.status === "ready") phase = "ready";
  else if (!showYesNo) phase = "askYesNo";
  else if (showYesNo === "no") phase = "avoidForm";
  else phase = "followUp";

  return (
    <Panel className="p-5">
      <div className="flex items-start justify-between gap-3 mb-1">
        <div>
          <div className="font-serif text-lg">{record.coin}</div>
          <div className="text-xs text-[#8B8D93] font-mono">{record.buyType} \u00b7 pārliecība {record.confidence}/10 \u00b7 FOMO {record.fomo}/10</div>
        </div>
        {record.extensions > 0 && <span className="text-[10px] font-mono text-[#C98369] uppercase tracking-wider shrink-0">pagarināts {record.extensions}x</span>}
      </div>

      {phase === "waiting" && (
        <div className="mt-4 text-center py-4">
          <div className="text-[10px] font-mono uppercase tracking-widest text-[#B8935F] mb-2">{"\u23F3 Pirkšanas pauze aktīva"}</div>
          <div className="font-serif text-2xl mb-3">{fmtDuration(remaining)}</div>
          <p className="text-xs text-[#8B8D93] italic">"Tev nav jāizlemj tagad."</p>
          <p className="text-xs text-[#8B8D93] italic">"Ja tā ir laba ideja šodien, tā var būt laba ideja arī rīt."</p>
          <p className="text-xs text-[#8B8D93] italic">"Nepērc sveci. Ļauj idejai pārdzīvot nakti."</p>
          {record.duringLock && (
            <div className="mt-3 text-[10px] font-mono uppercase tracking-widest text-[#5A5D64]">Automātiski novietots \u2014 bloķēšana aktīva</div>
          )}
        </div>
      )}

      {phase === "lockedNewCoin" && (
        <div className="mt-4">
          <Panel className="p-4 text-sm text-[#8B8D93]">
            Pauze ir beigusies, taču seifs ir bloķēts un šis ir jauns kripto aktīvs. Tas ir ierakstīts Coina ideju stāvvietā \u2014 galīgais lēmums tiek pieņemts Pārskata dienā.
          </Panel>
        </div>
      )}

      {phase === "askYesNo" && (
        <div className="mt-4">
          <div className="text-sm text-[#C9C7C0] mb-3">Vai tu joprojām gribi pirkt šo kripto aktīvu?</div>
          <div className="grid grid-cols-2 gap-2 max-w-xs">
            <button onClick={() => setShowYesNo("no")} className="py-2.5 rounded-md border border-[#2C2F36] text-sm font-mono hover:border-[#B8935F]/60">NĒ</button>
            <button onClick={() => setShowYesNo("yes")} className="py-2.5 rounded-md border border-[#2C2F36] text-sm font-mono hover:border-[#B8935F]/60">JĀ</button>
          </div>
        </div>
      )}

      {phase === "avoidForm" && (
        <div className="mt-4">
          <Field label="Kas mainījās? (nav obligāti)"><TextArea value={whatChanged} onChange={(e) => setWhatChanged(e.target.value)} /></Field>
          <div className="flex gap-2">
            <Btn onClick={markAvoided}>{"Atzīmēt impulsu kā novērstu \u2713"}</Btn>
            <Btn variant="ghost" onClick={() => setShowYesNo(null)}>Atpakaļ</Btn>
          </div>
        </div>
      )}

      {phase === "followUp" && (
        <div className="mt-4 space-y-4">
          <QuestionYesNo label="Vai tava investīciju tēze ir mainījusies, vai tas joprojām ir tas pats iemesls?" value={followUp.thesisSame} onChange={(v) => setFollowUp({ ...followUp, thesisSame: v })} />
          <QuestionYesNo label="Vai tu pirktu šo kripto aktīvu, ja cena šobrīd būtu par 20% zemāka?" value={followUp.wouldBuyLower} onChange={(v) => setFollowUp({ ...followUp, wouldBuyLower: v })} />
          <QuestionYesNo label="Vai tu pirktu šo kripto aktīvu, ja nevarētu redzēt šodienas sveci?" value={followUp.withoutCandle} onChange={(v) => setFollowUp({ ...followUp, withoutCandle: v })} />
          <QuestionYesNo label="Vai tu esi gatavs to turēt cauri normālai volatilitātei?" value={followUp.holdVolatility} onChange={(v) => setFollowUp({ ...followUp, holdVolatility: v })} />
          <QuestionYesNo label="Vai tas ir daļa no tava iepriekš noteiktā investīciju plāna?" value={followUp.partOfPlan} onChange={(v) => setFollowUp({ ...followUp, partOfPlan: v })} />
          <Btn onClick={submitFollowUp} disabled={Object.values(followUp).some((v) => !v)}>Iesniegt</Btn>
        </div>
      )}

      {phase === "ready" && (
        <div className="mt-4">
          <Panel className="p-4 text-sm text-[#C9C7C0] mb-3">Atzīmēts kā gatavs. Šis joprojām ir tavs lēmums \u2014 nekas nenopērkas pats.</Panel>
          <Btn variant="ghost" onClick={() => onReadyToBuy({ name: record.coin, ticker: record.coin })}>Pievienot portfelim</Btn>
        </div>
      )}
    </Panel>
  );
}

/* ----------------------------- experience library ----------------------------- */

function emptyExperience() {
  return {
    id: uid(), title: "", date: todayISO(), type: "Mācība", coins: "", moneyLost: "", moneyGained: "",
    situationType: [], emotionalState: [], story: "",
    q1: "", q2: "", q3: "", q4: "", q5: "", q6: "", q7: "", q8: "", q9: "", q10: "",
    lesson: "", pinned: false,
  };
}

function ExperienceLibrary({ experiences, setExperiences }) {
  const [view, setView] = useState("list"); // list | timeline
  const [editing, setEditing] = useState(null);
  const [openExp, setOpenExp] = useState(null);
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("");

  function save(exp) {
    setExperiences((es) => {
      const exists = es.some((e) => e.id === exp.id);
      return exists ? es.map((e) => (e.id === exp.id ? exp : e)) : [exp, ...es];
    });
    setEditing(null);
  }
  function remove(id) {
    setExperiences((es) => es.filter((e) => e.id !== id));
    setOpenExp(null);
  }
  function togglePin(exp) {
    const updated = { ...exp, pinned: !exp.pinned };
    setExperiences((es) => es.map((e) => (e.id === exp.id ? updated : e)));
    setOpenExp(updated);
  }

  const q = query.toLowerCase();
  const filtered = experiences.filter((e) => {
    if (typeFilter && e.type !== typeFilter) return false;
    if (!q) return true;
    const hay = [e.title, e.story, e.lesson, e.coins, (e.situationType || []).join(" "), (e.emotionalState || []).join(" ")].join(" ").toLowerCase();
    return hay.includes(q);
  });
  const sorted = [...filtered].sort((a, b) => (b.date || "").localeCompare(a.date || ""));

  return (
    <div>
      <div className="flex items-start justify-between gap-4 mb-6">
        <SectionTitle sub="Tava reālā kripto vēsture, tavos pašos vārdos. Tavas iepriekšējās kļūdas ir dārgas mācības \u2014 nemaksā par vienu un to pašu mācību divreiz.">
          {"\uD83D\uDCD6 Mana pieredze"}
        </SectionTitle>
        <Btn onClick={() => setEditing(emptyExperience())}><Plus size={14} className="inline mr-1 -mt-0.5" />Pievienot pieredzi</Btn>
      </div>

      <div className="flex flex-wrap gap-2 mb-5">
        <button onClick={() => setView("list")} className={`text-xs px-3 py-1.5 rounded border font-mono ${view === "list" ? "border-[#B8935F] text-[#B8935F]" : "border-[#2C2F36] text-[#8B8D93]"}`}>Saraksts</button>
        <button onClick={() => setView("timeline")} className={`text-xs px-3 py-1.5 rounded border font-mono ${view === "timeline" ? "border-[#B8935F] text-[#B8935F]" : "border-[#2C2F36] text-[#8B8D93]"}`}>Mans kripto stāsts</button>
      </div>

      <div className="flex flex-col sm:flex-row gap-2 mb-6">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5A5D64]" />
          <TextInput className="pl-9" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Meklēt kripto aktīvu, atslēgvārdu, mācību\u2026" />
        </div>
        <Select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="sm:w-56">
          <option value="">Visi veidi</option>
          {EXPERIENCE_TYPES.map((t) => <option key={t}>{t}</option>)}
        </Select>
      </div>

      {sorted.length === 0 && <Panel className="p-8 text-center text-sm text-[#8B8D93]">Vēl nav ierakstītas pieredzes.</Panel>}

      {view === "list" ? (
        <div className="grid sm:grid-cols-2 gap-3">
          {sorted.map((e) => (
            <Panel key={e.id} className="p-4 cursor-pointer hover:border-[#B8935F]/40 transition-colors" onClick={() => setOpenExp(e)}>
              <div className="flex items-start justify-between gap-2">
                <div className="font-serif text-base leading-snug">{e.title || "Bez nosaukuma"}</div>
                {e.pinned && <Star size={13} className="text-[#B8935F] shrink-0 mt-0.5" />}
              </div>
              <div className="text-xs text-[#8B8D93] mt-1 font-mono">{fmtDate(e.date)} \u00b7 {e.type}{e.coins ? ` \u00b7 ${e.coins}` : ""}</div>
              {e.lesson && <div className="text-xs text-[#B8935F] mt-2 line-clamp-2">{e.lesson}</div>}
            </Panel>
          ))}
        </div>
      ) : (
        <div className="relative pl-5 border-l border-[#23262B] space-y-6">
          {sorted.map((e) => (
            <div key={e.id} className="relative cursor-pointer" onClick={() => setOpenExp(e)}>
              <div className="absolute -left-[25px] top-1 w-2.5 h-2.5 rounded-full bg-[#B8935F]" />
              <div className="text-xs font-mono text-[#8B8D93]">{fmtDate(e.date)}</div>
              <div className="font-serif text-lg mt-0.5">{e.title || "Bez nosaukuma"} {e.pinned && <Star size={12} className="inline text-[#B8935F] -mt-1" />}</div>
              <div className="text-xs text-[#5A5D64]">{e.type}{e.coins ? ` \u00b7 ${e.coins}` : ""}</div>
            </div>
          ))}
        </div>
      )}

      {openExp && (
        <Modal title={openExp.title || "Pieredze"} onClose={() => setOpenExp(null)} wide>
          <ExperienceDetail exp={openExp} onEdit={() => { setEditing(openExp); setOpenExp(null); }} onDelete={() => remove(openExp.id)} onTogglePin={() => togglePin(openExp)} />
        </Modal>
      )}
      {editing && (
        <Modal title={editing.title ? "Rediģēt pieredzi" : "Pievienot pieredzi"} onClose={() => setEditing(null)} wide>
          <ExperienceForm exp={editing} onSave={save} onCancel={() => setEditing(null)} />
        </Modal>
      )}
    </div>
  );
}

function ExperienceDetail({ exp, onEdit, onDelete, onTogglePin }) {
  const guided = [
    ["Kas notika?", exp.q1], ["Ko es domāju tajā brīdī?", exp.q2], ["Ko es izdarīju?", exp.q3],
    ["Kāpēc es pieņēmu šo lēmumu?", exp.q4], ["Kāda emocija mani ietekmēja?", exp.q5], ["Kāds bija rezultāts?", exp.q6],
    ["Cik aptuveni naudas es ieguvu vai zaudēju?", exp.q7], ["Ko man vajadzēja darīt savādāk?", exp.q8],
    ["Kāda ir mācība, ko es gribu atcerēties?", exp.q9], ["Ja tieši tāda pati situācija atkārtotos, ko es darītu savādāk?", exp.q10],
  ].filter(([, a]) => a);

  return (
    <div className="space-y-5 text-sm">
      <div className="flex flex-wrap gap-3 text-xs font-mono text-[#8B8D93]">
        <span>{fmtDate(exp.date)}</span><span>\u00b7</span><span>{exp.type}</span>
        {exp.coins && <><span>\u00b7</span><span>{exp.coins}</span></>}
        {exp.moneyLost && <><span>\u00b7</span><span className="text-[#C98369]">zaudēts {exp.moneyLost}</span></>}
        {exp.moneyGained && <><span>\u00b7</span><span className="text-[#8FA88F]">iegūts {exp.moneyGained}</span></>}
      </div>
      {(exp.situationType?.length > 0 || exp.emotionalState?.length > 0) && (
        <div className="flex flex-wrap gap-1.5">
          {(exp.situationType || []).map((s) => <span key={s} className="text-xs px-2 py-1 rounded border border-[#2C2F36] text-[#8B8D93]">{s}</span>)}
          {(exp.emotionalState || []).map((s) => <span key={s} className="text-xs px-2 py-1 rounded border border-[#2C2F36] text-[#B8935F]">{s}</span>)}
        </div>
      )}
      <div>
        <Eyebrow>Kas notika</Eyebrow>
        <p className="text-[#C9C7C0] whitespace-pre-wrap">{exp.story || "\u2014"}</p>
      </div>
      {guided.length > 0 && (
        <div className="space-y-3">
          {guided.map(([q, a], i) => (
            <div key={i}>
              <div className="text-xs text-[#8B8D93] font-mono">{q}</div>
              <div className="text-[#C9C7C0] mt-0.5 whitespace-pre-wrap">{a}</div>
            </div>
          ))}
        </div>
      )}
      {exp.lesson && (
        <Panel className="p-4 border-[#B8935F]/40">
          <Eyebrow>{"\uD83D\uDCA1 Mana mācība"}</Eyebrow>
          <p className="text-[#EDEAE3] font-serif text-base mt-1">{exp.lesson}</p>
        </Panel>
      )}
      <div className="flex gap-2 pt-2 border-t border-[#23262B]">
        <Btn variant="ghost" onClick={onEdit}>Rediģēt</Btn>
        <Btn variant="ghost" onClick={onTogglePin}><Star size={13} className={`inline mr-1 -mt-0.5 ${exp.pinned ? "text-[#B8935F]" : ""}`} />{exp.pinned ? "Noņemt piespraudi" : "Piespraust pie sākuma"}</Btn>
        <Btn variant="danger" onClick={onDelete}><Trash2 size={13} className="inline mr-1 -mt-0.5" />Dzēst</Btn>
      </div>
    </div>
  );
}

function ExperienceForm({ exp, onSave, onCancel }) {
  const [e, setE] = useState(exp);
  const set = (k) => (ev) => setE({ ...e, [k]: ev.target.value });
  const [showGuided, setShowGuided] = useState(false);

  function toggleTag(field, val) {
    const list = e[field] || [];
    setE({ ...e, [field]: list.includes(val) ? list.filter((x) => x !== val) : [...list, val] });
  }

  return (
    <div>
      <div className="grid sm:grid-cols-2 gap-x-4">
        <Field label="Nosaukums"><TextInput value={e.title} onChange={set("title")} placeholder="Es dzinos pakaļ zaļajai svecei un pārdevu korekcijas laikā" /></Field>
        <Field label="Datums"><TextInput type="date" value={e.date} onChange={set("date")} /></Field>
        <Field label="Veids">
          <Select value={e.type} onChange={set("type")}>
            {EXPERIENCE_TYPES.map((t) => <option key={t}>{t}</option>)}
          </Select>
        </Field>
        <Field label="Iesaistītais(-ie) kripto aktīvs(-i) (nav obligāti)"><TextInput value={e.coins} onChange={set("coins")} /></Field>
        <Field label="Zaudētā nauda (nav obligāti)"><TextInput value={e.moneyLost} onChange={set("moneyLost")} /></Field>
        <Field label="Iegūtā nauda (nav obligāti)"><TextInput value={e.moneyGained} onChange={set("moneyGained")} /></Field>
      </div>

      <Field label="Situācijas veids">
        <div className="flex flex-wrap gap-1.5">
          {SITUATION_TYPES.map((s) => (
            <button key={s} type="button" onClick={() => toggleTag("situationType", s)}
              className={`text-xs px-2.5 py-1.5 rounded border font-mono ${(e.situationType || []).includes(s) ? "border-[#B8935F] text-[#B8935F]" : "border-[#2C2F36] text-[#8B8D93]"}`}>
              {s}
            </button>
          ))}
        </div>
      </Field>
      <Field label="Emocionālais stāvoklis">
        <div className="flex flex-wrap gap-1.5">
          {EXPERIENCE_EMOTIONS.map((s) => (
            <button key={s} type="button" onClick={() => toggleTag("emotionalState", s)}
              className={`text-xs px-2.5 py-1.5 rounded border font-mono ${(e.emotionalState || []).includes(s) ? "border-[#B8935F] text-[#B8935F]" : "border-[#2C2F36] text-[#8B8D93]"}`}>
              {s}
            </button>
          ))}
        </div>
      </Field>

      <Field label="Kas notika \u2014 raksti brīvi savos vārdos"><TextArea value={e.story} onChange={set("story")} className="min-h-[140px]" /></Field>

      <button type="button" onClick={() => setShowGuided((s) => !s)} className="text-xs text-[#8B8D93] hover:text-[#EDEAE3] font-mono uppercase tracking-wider mb-3 flex items-center gap-1">
        <ChevronDown size={13} className={showGuided ? "rotate-180" : ""} /> Papildu vadītie jautājumi
      </button>
      {showGuided && (
        <div className="space-y-3 mb-4 border-l border-[#23262B] pl-4">
          <Field label="Ko es domāju tajā brīdī?"><TextArea value={e.q2} onChange={set("q2")} /></Field>
          <Field label="Ko es izdarīju?"><TextArea value={e.q3} onChange={set("q3")} /></Field>
          <Field label="Kāpēc es pieņēmu šo lēmumu?"><TextArea value={e.q4} onChange={set("q4")} /></Field>
          <Field label="Kāda emocija mani ietekmēja?"><TextArea value={e.q5} onChange={set("q5")} /></Field>
          <Field label="Kāds bija rezultāts?"><TextArea value={e.q6} onChange={set("q6")} /></Field>
          <Field label="Cik aptuveni naudas es ieguvu vai zaudēju?"><TextInput value={e.q7} onChange={set("q7")} /></Field>
          <Field label="Ko man vajadzēja darīt savādāk?"><TextArea value={e.q8} onChange={set("q8")} /></Field>
          <Field label="Ja tieši tāda pati situācija atkārtotos, ko es darītu savādāk?"><TextArea value={e.q10} onChange={set("q10")} /></Field>
        </div>
      )}

      <Field label="Mana mācība"><TextArea value={e.lesson} onChange={set("lesson")} placeholder="Nepērc tikai tāpēc, ka svece ir sākusi kāpt." /></Field>

      <label className="flex items-center gap-2 mb-4 text-sm text-[#C9C7C0]">
        <input type="checkbox" checked={!!e.pinned} onChange={(ev) => setE({ ...e, pinned: ev.target.checked })} className="accent-[#B8935F]" />
        Piespraust pie sākuma
      </label>

      <div className="flex gap-2 pt-3 border-t border-[#23262B]">
        <Btn onClick={() => onSave(e)} disabled={!e.title || !e.story}>Saglabāt</Btn>
        <Btn variant="ghost" onClick={onCancel}>Atcelt</Btn>
      </div>
    </div>
  );
}

/* ----------------------------- recovery anchor ----------------------------- */

function emptyRecoveryEntry() {
  return { id: uid(), date: todayISO(), previousSituation: "", tryingToRecover: "", actionFelt: "", whyUrgency: "", emotionLevel: 5 };
}

function RecoveryAnchor({ recovery, setRecovery }) {
  const [resetOpen, setResetOpen] = useState(false);
  const [entryForm, setEntryForm] = useState(null);
  const [lossForm, setLossForm] = useState(false);
  const [gainForm, setGainForm] = useState(false);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");

  function saveEntry() {
    setRecovery((r) => ({ ...r, journal: [{ ...entryForm }, ...r.journal] }));
    setEntryForm(null);
  }
  function removeEntry(id) {
    setRecovery((r) => ({ ...r, journal: r.journal.filter((e) => e.id !== id) }));
  }
  function addLoss() {
    if (!amount) return;
    setRecovery((r) => ({ ...r, realLosses: [{ id: uid(), date: todayISO(), amount, note }, ...r.realLosses] }));
    setAmount(""); setNote(""); setLossForm(false);
  }
  function addGain() {
    if (!amount) return;
    setRecovery((r) => ({ ...r, theoreticalGains: [{ id: uid(), date: todayISO(), amount, note }, ...r.theoreticalGains] }));
    setAmount(""); setNote(""); setGainForm(false);
  }
  function removeLoss(id) { setRecovery((r) => ({ ...r, realLosses: r.realLosses.filter((x) => x.id !== id) })); }
  function removeGain(id) { setRecovery((r) => ({ ...r, theoreticalGains: r.theoreticalGains.filter((x) => x.id !== id) })); }

  return (
    <div>
      <Eyebrow>{"\u2693 Pagātnes enkurs"}</Eyebrow>
      <SectionTitle sub="Tava iepriekšējā portfolio vērtība nedrīkst kontrolēt tavu šodienas lēmumu.">
        Pagātnes enkurs
      </SectionTitle>

      <Panel className="p-5 mb-6 border-[#B8935F]/30">
        <div className="flex items-center gap-2 mb-2">
          <XCircle size={14} className="text-[#B8935F]" />
          <Eyebrow>{"\uD83D\uDEAB \u201CKā būtu, ja...\u201D slazds"}</Eyebrow>
        </div>
        <p className="text-sm text-[#C9C7C0] mb-2">
          "Ja es būtu turējis...", "Ja es nebūtu pārdevis...", "Ja es būtu nopircis vairāk..." \u2014 "Man tagad būtu \u20ac_____."
        </p>
        <p className="text-sm text-[#B8935F] font-serif">Tā nav informācija nākamajam lēmumam. Tā ir pagātnes simulācija.</p>
      </Panel>

      <div className="grid sm:grid-cols-2 gap-3 mb-6">
        <Panel className="p-4">
          <Eyebrow>Reāls zaudējums</Eyebrow>
          <p className="text-[10px] text-[#5A5D64] mb-2">Nauda, kas tiešām tika zaudēta</p>
          <div className="space-y-1.5 mb-3">
            {recovery.realLosses.length === 0 && <div className="text-xs text-[#5A5D64]">Nekas nav ierakstīts.</div>}
            {recovery.realLosses.map((l) => (
              <div key={l.id} className="flex items-center justify-between text-sm">
                <span className="text-[#C9C7C0] font-mono">{l.amount} <span className="text-[#5A5D64] text-xs">{fmtDate(l.date)}</span></span>
                <button onClick={() => removeLoss(l.id)} className="text-[#5A5D64] hover:text-[#C98369]"><Trash2 size={12} /></button>
              </div>
            ))}
          </div>
          {lossForm ? (
            <div>
              <TextInput className="mb-2" placeholder="Summa, piem., \u20ac400" value={amount} onChange={(e) => setAmount(e.target.value)} />
              <TextInput className="mb-2" placeholder="Piezīme (nav obligāti)" value={note} onChange={(e) => setNote(e.target.value)} />
              <div className="flex gap-2"><Btn onClick={addLoss}>Saglabāt</Btn><Btn variant="ghost" onClick={() => setLossForm(false)}>Atcelt</Btn></div>
            </div>
          ) : <Btn variant="ghost" onClick={() => setLossForm(true)}><Plus size={13} className="inline mr-1 -mt-0.5" />Pievienot reālu zaudējumu</Btn>}
        </Panel>

        <Panel className="p-4">
          <Eyebrow>Neiegūtā teorētiskā peļņa</Eyebrow>
          <p className="text-[10px] text-[#5A5D64] mb-2">Nauda, kas nekad netika reāli realizēta</p>
          <div className="space-y-1.5 mb-3">
            {recovery.theoreticalGains.length === 0 && <div className="text-xs text-[#5A5D64]">Nekas nav ierakstīts.</div>}
            {recovery.theoreticalGains.map((l) => (
              <div key={l.id} className="flex items-center justify-between text-sm">
                <span className="text-[#C9C7C0] font-mono">{l.amount} <span className="text-[#5A5D64] text-xs">{fmtDate(l.date)}</span></span>
                <button onClick={() => removeGain(l.id)} className="text-[#5A5D64] hover:text-[#C98369]"><Trash2 size={12} /></button>
              </div>
            ))}
          </div>
          {gainForm ? (
            <div>
              <TextInput className="mb-2" placeholder="Summa, piem., \u20ac400" value={amount} onChange={(e) => setAmount(e.target.value)} />
              <TextInput className="mb-2" placeholder="Piezīme (nav obligāti)" value={note} onChange={(e) => setNote(e.target.value)} />
              <div className="flex gap-2"><Btn onClick={addGain}>Saglabāt</Btn><Btn variant="ghost" onClick={() => setGainForm(false)}>Atcelt</Btn></div>
            </div>
          ) : <Btn variant="ghost" onClick={() => setGainForm(true)}><Plus size={13} className="inline mr-1 -mt-0.5" />Pievienot teorētisko peļņu</Btn>}
        </Panel>
      </div>

      <Panel className="p-5 mb-6 text-center">
        <Btn onClick={() => setResetOpen(true)}><RotateCcw size={14} className="inline mr-1.5 -mt-0.5" />Atgriezties šodienā</Btn>
      </Panel>

      <div className="flex items-start justify-between gap-4 mb-4">
        <Eyebrow>Pagātnes enkura žurnāls</Eyebrow>
        <Btn variant="ghost" onClick={() => setEntryForm(emptyRecoveryEntry())}><Plus size={13} className="inline mr-1 -mt-0.5" />Pievienot ierakstu</Btn>
      </div>

      {recovery.journal.length === 0 && <Panel className="p-8 text-center text-sm text-[#8B8D93]">Vēl nav ierakstu.</Panel>}
      <div className="space-y-2">
        {recovery.journal.map((e) => (
          <Panel key={e.id} className="p-4 text-sm">
            <div className="flex items-center justify-between mb-1">
              <span className="font-mono text-xs text-[#8B8D93]">{fmtDate(e.date)} \u00b7 emocijas {e.emotionLevel}/10</span>
              <button onClick={() => removeEntry(e.id)} className="text-[#5A5D64] hover:text-[#C98369]"><Trash2 size={12} /></button>
            </div>
            <div className="text-[#C9C7C0]">{e.tryingToRecover}</div>
            {e.previousSituation && <div className="text-xs text-[#8B8D93] mt-1">{e.previousSituation}</div>}
          </Panel>
        ))}
      </div>

      {entryForm && (
        <Modal title="Pagātnes enkura ieraksts" onClose={() => setEntryForm(null)}>
          <Field label="Datums"><TextInput type="date" value={entryForm.date} onChange={(e) => setEntryForm({ ...entryForm, date: e.target.value })} /></Field>
          <Field label="Par kādu iepriekšējo summu vai situāciju es domāju?"><TextArea value={entryForm.previousSituation} onChange={(e) => setEntryForm({ ...entryForm, previousSituation: e.target.value })} /></Field>
          <Field label="Ko es mēģinu atgūt?"><TextArea value={entryForm.tryingToRecover} onChange={(e) => setEntryForm({ ...entryForm, tryingToRecover: e.target.value })} /></Field>
          <Field label="Kādu darbību es jūtu vēlmi veikt?"><TextArea value={entryForm.actionFelt} onChange={(e) => setEntryForm({ ...entryForm, actionFelt: e.target.value })} /></Field>
          <Field label="Kāpēc es jūtu steigu?"><TextArea value={entryForm.whyUrgency} onChange={(e) => setEntryForm({ ...entryForm, whyUrgency: e.target.value })} /></Field>
          <Field label={`Emociju līmenis (1\u201310): ${entryForm.emotionLevel}`}>
            <input type="range" min="1" max="10" value={entryForm.emotionLevel} onChange={(e) => setEntryForm({ ...entryForm, emotionLevel: e.target.value })} className="w-full accent-[#B8935F]" />
          </Field>
          <Panel className="p-3 mb-4 text-xs text-[#8B8D93] italic">Vai šis lēmums būtu loģisks arī tad, ja tu nekad nebūtu zaudējis šo naudu?</Panel>
          <div className="flex gap-2">
            <Btn onClick={saveEntry} disabled={!entryForm.tryingToRecover}>Saglabāt</Btn>
            <Btn variant="ghost" onClick={() => setEntryForm(null)}>Atcelt</Btn>
          </div>
        </Modal>
      )}

      {resetOpen && <ResetToTodayModal onClose={() => setResetOpen(false)} />}
    </div>
  );
}

function ResetToTodayModal({ onClose }) {
  return (
    <Modal title={"\uD83D\uDD04 Atgriezties šodienā"} onClose={onClose} wide>
      <div className="grid grid-cols-3 gap-2 mb-5 text-center">
        <div className="p-3 rounded-md border border-[#2C2F36]">
          <div className="text-[10px] font-mono uppercase tracking-widest text-[#5A5D64] mb-1">Pagātne</div>
          <div className="text-xs text-[#8B8D93]">Nevar mainīt.</div>
        </div>
        <div className="p-3 rounded-md border border-[#2C2F36]">
          <div className="text-[10px] font-mono uppercase tracking-widest text-[#5A5D64] mb-1">Nākotne</div>
          <div className="text-xs text-[#8B8D93]">Nevar garantēt.</div>
        </div>
        <div className="p-3 rounded-md border border-[#B8935F]">
          <div className="text-[10px] font-mono uppercase tracking-widest text-[#B8935F] mb-1">Šodiena</div>
          <div className="text-xs text-[#C9C7C0]">Šeit tiek pieņemts nākamais lēmums.</div>
        </div>
      </div>
      <div className="text-sm text-[#C9C7C0] space-y-1.5 mb-5">
        <p>Es netirgoju, lai atgūtu pagātni.</p>
        <p>Es neveidoju pozīciju, lai atgrieztos pie iepriekšēja portfolio maksimuma.</p>
        <p>Katrs jaunais lēmums sākas no šodienas.</p>
      </div>
      <Eyebrow>Ko es varu kontrolēt tieši tagad</Eyebrow>
      <div className="grid sm:grid-cols-2 gap-1.5 mt-2">
        {CONTROL_LIST.map((c) => (
          <div key={c} className="text-sm text-[#C9C7C0] flex items-center gap-2 py-1">
            <CheckCircle2 size={13} className="text-[#B8935F] shrink-0" /> {c}
          </div>
        ))}
      </div>
    </Modal>
  );
}

/* ----------------------------- discipline routine ----------------------------- */

const ROUTINE_TABS = [
  { id: "morning", label: "Rīts", icon: Sun },
  { id: "windows", label: "Pārbaudes logi", icon: Clock },
  { id: "urge", label: "Impulsa pārbaude", icon: AlertTriangle },
  { id: "drop", label: "Krituma protokols", icon: TrendingDown },
  { id: "pump", label: "Kāpuma protokols", icon: TrendingUp },
  { id: "evening", label: "Vakars", icon: Moon },
  { id: "weekly", label: "Nedēļas pārskats", icon: CalendarClock },
];

function DisciplineRoutine({ routine, setRoutine, portfolio, experiences, journal, addJournalEntry, streak, setTab }) {
  const [sub, setSub] = useState("morning");
  const avoided = journal.filter((j) => j.resolution === "no-action").length;

  return (
    <div>
      <Eyebrow>{"\uD83E\uDDE0 Mana disciplīnas rutīna"}</Eyebrow>
      <SectionTitle sub="Emocionālais es nedrīkst mainīt plānu, ko izveidoja mierīgais es.">
        Disciplīnas rutīna
      </SectionTitle>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <Stat label={"\uD83D\uDD25 Disciplīnas sērija"} value={`${streak} d.`} accent />
        <Stat label="Rīta atzīmes" value={routine.morningCheckins.length} />
        <Stat label="Vakara atzīmes" value={routine.eveningCheckins.length} />
        <Stat label="Novērsti impulsi" value={avoided} />
      </div>

      <div className="flex flex-wrap gap-1.5 mb-6">
        {ROUTINE_TABS.map((t) => (
          <button key={t.id} onClick={() => setSub(t.id)}
            className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded border font-mono ${sub === t.id ? "border-[#B8935F] text-[#B8935F]" : "border-[#2C2F36] text-[#8B8D93]"}`}>
            <t.icon size={12} /> {t.label}
          </button>
        ))}
      </div>

      {sub === "morning" && <MorningRoutine routine={routine} setRoutine={setRoutine} />}
      {sub === "windows" && <CheckWindows routine={routine} setRoutine={setRoutine} />}
      {sub === "urge" && <UrgeCheck addJournalEntry={addJournalEntry} setTab={setTab} />}
      {sub === "drop" && <DropProtocol routine={routine} setRoutine={setRoutine} portfolio={portfolio} addJournalEntry={addJournalEntry} />}
      {sub === "pump" && <PumpProtocol portfolio={portfolio} addJournalEntry={addJournalEntry} setTab={setTab} />}
      {sub === "evening" && <EveningCheckin routine={routine} setRoutine={setRoutine} />}
      {sub === "weekly" && <WeeklyReview routine={routine} setRoutine={setRoutine} setTab={setTab} />}
    </div>
  );
}

function MorningRoutine({ routine, setRoutine }) {
  const doneToday = routine.morningCheckins.includes(todayISO());
  function complete() {
    setRoutine((r) => ({ ...r, morningCheckins: r.morningCheckins.includes(todayISO()) ? r.morningCheckins : [...r.morningCheckins, todayISO()] }));
  }
  return (
    <div>
      <Panel className="p-5 mb-5">
        <Field label="Cik ilgi pēc pamošanās nepārbaudīt crypto (minūtes)">
          <TextInput type="number" value={routine.noCryptoMinutes} onChange={(e) => setRoutine((r) => ({ ...r, noCryptoMinutes: e.target.value }))} />
        </Field>
      </Panel>
      <Panel className="p-5 mb-5">
        <Eyebrow>Rīta rutīnas saraksts</Eyebrow>
        <div className="space-y-2 mt-2">
          {["Neatver X.", "Neatver DexScreener vai citus kripto aktīvu atklāšanas rīkus.", "Nepārbaudi portfeli uzreiz.", "Sāc dienu normāli.", "Ja jūti vēlmi pārbaudīt tirgu \u2014 vispirms atver Kripto Seifu."].map((s, i) => (
            <div key={i} className="flex items-start gap-2.5 text-sm text-[#C9C7C0]">
              <span className="font-mono text-xs text-[#5A5D64] mt-0.5">{i + 1}.</span> {s}
            </div>
          ))}
        </div>
      </Panel>
      <Panel className="p-5 mb-5 border-[#B8935F]/30">
        <div className="text-sm text-[#C9C7C0] space-y-1.5">
          <p>{"\uD83D\uDD12 Mans plāns ir aktīvs."}</p>
          <p>Man šodien nav jāpieņem impulsīvi investīciju lēmumi.</p>
          <p>Cenas kustība pati par sevi nemaina manu plānu.</p>
          <p>Es jau zināju, ka crypto tirgū būs kāpumi un kritumi.</p>
          <p className="text-[#EDEAE3] font-serif">Mans uzdevums šodien ir ievērot plānu.</p>
        </div>
      </Panel>
      <Btn variant={doneToday ? "ghost" : "primary"} onClick={complete} disabled={doneToday}>
        {doneToday ? "\u2713 Šodien atzīmēts" : "\u2713 Šodien mans uzdevums ir: IEVĒROT PLĀNU"}
      </Btn>
    </div>
  );
}

function CheckWindows({ routine, setRoutine }) {
  const [, tick] = useState(0);
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 30000); return () => clearInterval(t); }, []);
  const nowHM = new Date().toTimeString().slice(0, 5);
  const inWindow = routine.checkWindows.some((w) => withinWindow(nowHM, w.start, w.end));

  function updateWindow(id, patch) {
    setRoutine((r) => ({ ...r, checkWindows: r.checkWindows.map((w) => (w.id === id ? { ...w, ...patch } : w)) }));
  }
  function addWindow() {
    setRoutine((r) => ({ ...r, checkWindows: [...r.checkWindows, { id: uid(), start: "12:00", end: "12:10" }] }));
  }
  function removeWindow(id) {
    setRoutine((r) => ({ ...r, checkWindows: r.checkWindows.filter((w) => w.id !== id) }));
  }

  return (
    <div>
      <Panel className={`p-5 mb-5 text-center ${inWindow ? "border-[#B8935F]/40" : "border-[#7A4638]/40"}`}>
        {inWindow ? (
          <p className="text-sm text-[#C9C7C0]">Pārbaudes logs ir atvērts.</p>
        ) : (
          <>
            <p className="text-sm text-[#C9C7C0] mb-1">Vai tev tiešām tagad ir jāpieņem lēmums?</p>
            <p className="text-xs text-[#8B8D93]">Atgriezies pie sava nākamā pārbaudes laika.</p>
          </>
        )}
      </Panel>
      <div className="space-y-2 mb-4">
        {routine.checkWindows.map((w) => (
          <Panel key={w.id} className="p-3 flex items-center gap-2">
            <TextInput type="time" value={w.start} onChange={(e) => updateWindow(w.id, { start: e.target.value })} />
            <span className="text-[#5A5D64] text-xs">\u2014</span>
            <TextInput type="time" value={w.end} onChange={(e) => updateWindow(w.id, { end: e.target.value })} />
            <button onClick={() => removeWindow(w.id)} className="text-[#5A5D64] hover:text-[#C98369] shrink-0"><Trash2 size={14} /></button>
          </Panel>
        ))}
      </div>
      <Btn variant="ghost" onClick={addWindow}><Plus size={13} className="inline mr-1 -mt-0.5" />Pievienot pārbaudes logu</Btn>
    </div>
  );
}

function UrgeCheck({ addJournalEntry, setTab }) {
  const [step, setStep] = useState(0);
  const [reason, setReason] = useState(null);
  const [newInfo, setNewInfo] = useState(null);

  function reset() { setStep(0); setReason(null); setNewInfo(null); }
  function choose(r) {
    setReason(r);
    addJournalEntry({ type: "urge", coin: "", wantedTo: "Pārbaudīt / mainīt", why: r, resolution: "pending" });
    setStep(1);
  }

  if (step === 0) {
    return (
      <div>
        <Panel className="p-6 text-center mb-5">
          <div className="font-serif text-lg mb-4">{"\u26A0\uFE0F Man gribas kaut ko pārbaudīt vai mainīt"}</div>
          <p className="text-sm text-[#8B8D93] mb-4">Ko tu šobrīd ceri ieraudzīt vai panākt?</p>
          <div className="grid sm:grid-cols-2 gap-2">
            {URGE_REASONS.map((r) => (
              <button key={r} onClick={() => choose(r)} className="py-3 px-3 rounded-md border border-[#2C2F36] text-sm text-left hover:border-[#B8935F]/60">{r}</button>
            ))}
          </div>
        </Panel>
      </div>
    );
  }
  if (step === 1) {
    return (
      <Panel className="p-6 text-center">
        <p className="text-sm text-[#C9C7C0] mb-4">Vai šobrīd tev ir jauna fundamentāla informācija?</p>
        <div className="grid grid-cols-2 gap-2 max-w-xs mx-auto">
          <button onClick={() => { setNewInfo("NĒ"); setStep(2); }} className="py-2.5 rounded-md border border-[#2C2F36] text-sm font-mono hover:border-[#B8935F]/60">NĒ</button>
          <button onClick={() => { setNewInfo("JĀ"); setStep(2); }} className="py-2.5 rounded-md border border-[#2C2F36] text-sm font-mono hover:border-[#B8935F]/60">JĀ</button>
        </div>
      </Panel>
    );
  }
  return (
    <div>
      {newInfo === "NĒ" ? (
        <Panel className="p-6 text-center mb-5">
          <p className="text-sm text-[#C9C7C0] mb-5">Visticamāk, tev šobrīd nav vajadzīga analīze. Tev ir vajadzīga pauze.</p>
          <div className="grid sm:grid-cols-2 gap-2 max-w-md mx-auto text-left">
            {URGE_OFFERS.map((o, i) => (
              <button key={o} onClick={() => { if (i === 3) setTab && setTab("experiences"); }}
                className="py-2.5 px-3 rounded-md border border-[#2C2F36] text-sm hover:border-[#B8935F]/60">{o}</button>
            ))}
          </div>
        </Panel>
      ) : (
        <Panel className="p-6 text-center mb-5">
          <p className="text-sm text-[#C9C7C0]">Ja tā ir patiešām fundamentāla informācija, izmanto Pirkšanas pauzi vai Ārkārtas pārskatu \u2014 nevis tūlītēju rīcību.</p>
        </Panel>
      )}
      <Btn variant="ghost" onClick={reset}>Jauna pārbaude</Btn>
    </div>
  );
}

function emptyThreshold() {
  return { id: uid(), label: "", thresholdPct: "", waitingHours: 24, emergencyAllowed: true };
}

function DropProtocol({ routine, setRoutine, portfolio, addJournalEntry }) {
  const [editing, setEditing] = useState(null);
  const [running, setRunning] = useState(null); // threshold being run through the questions
  const [answers, setAnswers] = useState({});
  const [coinId, setCoinId] = useState("");

  function save(t) {
    setRoutine((r) => {
      const exists = r.dropThresholds.some((x) => x.id === t.id);
      return { ...r, dropThresholds: exists ? r.dropThresholds.map((x) => (x.id === t.id ? t : x)) : [...r.dropThresholds, t] };
    });
    setEditing(null);
  }
  function remove(id) { setRoutine((r) => ({ ...r, dropThresholds: r.dropThresholds.filter((x) => x.id !== id) })); }

  const affectedCoin = portfolio.find((c) => c.id === coinId);

  const DROP_QUESTIONS = [
    ["q1", "Vai es jau iepriekš zināju, ka šāda korekcija ir iespējama?"],
    ["q2", "Vai ir noticis kaut kas fundamentāli negaidīts?"],
    ["q3", "Vai mana sākotnējā tēze ir salauzta?"],
    ["q4", "Vai es gribu pārdot tikai tāpēc, ka man nepatīk redzēt sarkanu portfolio?"],
    ["q5", "Ja es neredzētu šodienas portfolio vērtību, vai es joprojām gribētu pārdot?"],
  ];

  if (running) {
    const noFundamental = answers.q2 === "Nē" && answers.q3 === "Nē";
    const allAnswered = DROP_QUESTIONS.every(([k]) => answers[k]);
    return (
      <div>
        <Panel className="p-5 mb-5 border-[#7A4638]/50 text-center">
          <div className="text-[10px] font-mono uppercase tracking-widest text-[#C98369] mb-1">STOP</div>
          <div className="font-serif text-lg">{running.label || `Kritums \u2265 ${running.thresholdPct}%`}</div>
        </Panel>
        {portfolio.length > 0 && (
          <Field label="Skarto kripto aktīvu">
            <Select value={coinId} onChange={(e) => setCoinId(e.target.value)}>
              <option value="">\u2014</option>
              {portfolio.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.ticker})</option>)}
            </Select>
          </Field>
        )}
        {affectedCoin?.thesis && (
          <Panel className="p-3 mb-4 text-xs text-[#8B8D93]"><span className="text-[#C9C7C0]">Sākotnējā tēze:</span> {affectedCoin.thesis}</Panel>
        )}
        <div className="space-y-4 mb-5">
          {DROP_QUESTIONS.map(([k, q]) => (
            <QuestionYesNo key={k} label={q} value={answers[k]} onChange={(v) => setAnswers({ ...answers, [k]: v })} />
          ))}
        </div>
        {allAnswered && (
          noFundamental ? (
            <Panel className="p-5 text-center border-[#B8935F]/40">
              <div className="text-[10px] font-mono uppercase tracking-widest text-[#B8935F] mb-2">{"\uD83D\uDD12 Šobrīd neveic nekādu darbību"}</div>
              <p className="text-sm text-[#C9C7C0] mb-4">Atgriezies pie šī jautājuma pēc {running.waitingHours} stundu atdzišanas perioda.</p>
              <Btn variant="ghost" onClick={() => { addJournalEntry({ type: "drop-protocol", coin: affectedCoin?.name || "", wantedTo: "Pārdot", why: "Tirgus kritums", resolution: "no-action" }); setRunning(null); setAnswers({}); }}>Saprotu</Btn>
            </Panel>
          ) : (
            <Panel className="p-5 text-center">
              <p className="text-sm text-[#C9C7C0] mb-4">{running.emergencyAllowed ? "Ja tas ir fundamentāli, izmanto Ārkārtas pārskatu \u2014 nevis tūlītēju darbību." : "Šim slieksnim Ārkārtas pārskats nav atļauts \u2014 pagaidi līdz Pārskata dienai."}</p>
              <Btn variant="ghost" onClick={() => { setRunning(null); setAnswers({}); }}>Aizvērt</Btn>
            </Panel>
          )
        )}
      </div>
    );
  }

  return (
    <div>
      <Eyebrow>{"\uD83D\uDD34 Ko darīt, kad tirgus krīt"}</Eyebrow>
      <p className="text-sm text-[#8B8D93] mb-4">Definē savus sliekšņus \u2014 sistēma neizmanto universālus procentus.</p>
      <div className="space-y-2 mb-4">
        {routine.dropThresholds.map((t) => (
          <Panel key={t.id} className="p-4 flex items-center justify-between gap-3">
            <div>
              <div className="text-sm text-[#EDEAE3]">{t.label || `Kritums \u2265 ${t.thresholdPct}%`}</div>
              <div className="text-xs text-[#8B8D93] font-mono">gaidīšana {t.waitingHours} st \u00b7 {t.emergencyAllowed ? "Ārkārtas pārskats atļauts" : "Ārkārtas pārskats nav atļauts"}</div>
            </div>
            <div className="flex gap-2 shrink-0">
              <Btn variant="ghost" onClick={() => setRunning(t)}>STOP</Btn>
              <button onClick={() => setEditing(t)} className="text-[#8B8D93] hover:text-[#EDEAE3] text-xs font-mono">Rediģēt</button>
              <button onClick={() => remove(t.id)} className="text-[#5A5D64] hover:text-[#C98369]"><Trash2 size={14} /></button>
            </div>
          </Panel>
        ))}
        {routine.dropThresholds.length === 0 && <Panel className="p-6 text-center text-sm text-[#8B8D93]">Vēl nav definētu sliekšņu.</Panel>}
      </div>
      <Btn variant="ghost" onClick={() => setEditing(emptyThreshold())}><Plus size={13} className="inline mr-1 -mt-0.5" />Pievienot slieksni</Btn>

      {editing && (
        <Modal title="Kritumu slieksnis" onClose={() => setEditing(null)}>
          <Field label="Apraksts"><TextInput value={editing.label} onChange={(e) => setEditing({ ...editing, label: e.target.value })} placeholder="piem., Portfolio kritums 20%" /></Field>
          <Field label="Sliekšņa procenti"><TextInput value={editing.thresholdPct} onChange={(e) => setEditing({ ...editing, thresholdPct: e.target.value })} placeholder="20" /></Field>
          <Field label="Gaidīšanas periods (stundās)"><TextInput type="number" value={editing.waitingHours} onChange={(e) => setEditing({ ...editing, waitingHours: e.target.value })} /></Field>
          <label className="flex items-center gap-2 mb-4 text-sm text-[#C9C7C0]">
            <input type="checkbox" checked={editing.emergencyAllowed} onChange={(e) => setEditing({ ...editing, emergencyAllowed: e.target.checked })} className="accent-[#B8935F]" />
            Ārkārtas pārskats ir atļauts šim slieksnim
          </label>
          <div className="flex gap-2">
            <Btn onClick={() => save(editing)} disabled={!editing.thresholdPct}>Saglabāt</Btn>
            <Btn variant="ghost" onClick={() => setEditing(null)}>Atcelt</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

function PumpProtocol({ portfolio, addJournalEntry, setTab }) {
  const [coinId, setCoinId] = useState("");
  const [wantsChange, setWantsChange] = useState(null);
  const coin = portfolio.find((c) => c.id === coinId);

  return (
    <div>
      <Eyebrow>{"\uD83D\uDFE2 Ko darīt, kad tirgus strauji aug"}</Eyebrow>
      <Panel className="p-4 mb-5 border-[#B8935F]/30">
        <p className="text-sm text-[#C9C7C0] font-serif">Neizdomā jaunu plānu eiforijā.</p>
      </Panel>
      {portfolio.length > 0 && (
        <Field label="Kurš kripto aktīvs aug?">
          <Select value={coinId} onChange={(e) => { setCoinId(e.target.value); setWantsChange(null); }}>
            <option value="">\u2014</option>
            {portfolio.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.ticker})</option>)}
          </Select>
        </Field>
      )}
      {coin && (
        <Panel className="p-4 mb-4">
          <Eyebrow>Tavs iepriekš noteiktais peļņas fiksācijas plāns</Eyebrow>
          {coin.takeProfitLevels?.length ? (
            <ul className="text-[#C9C7C0] space-y-1 mt-2">
              {coin.takeProfitLevels.map((l, i) => <li key={i} className="font-mono text-sm">{l.multiple}x \u2192 pārdot {l.pct}%</li>)}
            </ul>
          ) : <p className="text-sm text-[#8B8D93] mt-2">Nav noteiktu līmeņu.</p>}
        </Panel>
      )}
      <div className="text-sm text-[#C9C7C0] mb-2">Vai tu šobrīd gribi mainīt plānu tikai tāpēc, ka cena aug?</div>
      <div className="grid grid-cols-2 gap-2 max-w-xs mb-5">
        {["JĀ", "NĒ"].map((v) => (
          <button key={v} onClick={() => setWantsChange(v)} className={`py-2.5 rounded-md border text-sm font-mono ${wantsChange === v ? "border-[#B8935F] text-[#B8935F]" : "border-[#2C2F36] text-[#8B8D93]"}`}>{v}</button>
        ))}
      </div>
      {wantsChange === "JĀ" && (
        <div>
          <Panel className="p-4 mb-4 border-[#7A4638]/50">
            <p className="text-sm text-[#C9C7C0]">Atceries: arī eiforija ir emocionāls stāvoklis.</p>
          </Panel>
          <div className="grid sm:grid-cols-2 gap-2">
            <Btn variant="ghost" onClick={() => setWantsChange(null)}>Sekot esošajam plānam</Btn>
            <Btn variant="ghost" onClick={() => addJournalEntry({ type: "pump-protocol", coin: coin?.name || "", wantedTo: "Mainīt plānu", why: "Cena aug", resolution: "no-action" })}>Ierakstīt impulsu</Btn>
            <Btn variant="ghost" onClick={() => setTab && setTab("cooldown")}>Sākt atdzišanas periodu</Btn>
            <Btn variant="ghost" onClick={() => setTab && setTab("experiences")}>Lasīt manu pagātnes pieredzi</Btn>
          </div>
        </div>
      )}
    </div>
  );
}

function EveningCheckin({ routine, setRoutine }) {
  const already = routine.eveningCheckins.find((c) => c.date === todayISO());
  const [urge, setUrge] = useState(null);
  const [trigger, setTrigger] = useState(null);
  const [followed, setFollowed] = useState(null);
  const [note, setNote] = useState("");
  const [done, setDone] = useState(!!already);

  function submit() {
    setRoutine((r) => ({ ...r, eveningCheckins: [{ date: todayISO(), urge, trigger, followedPlan: followed, note }, ...r.eveningCheckins] }));
    setDone(true);
  }

  if (done) {
    const today = already || routine.eveningCheckins.find((c) => c.date === todayISO());
    return (
      <div>
        <Panel className="p-6 text-center">
          <Eyebrow>Disciplīnas rādītājs šodien</Eyebrow>
          <div className="font-serif text-2xl mt-2 text-[#B8935F]">{today?.followedPlan === "JĀ" ? "Plāns ievērots" : "Plāns nebija ievērots"}</div>
          <p className="text-xs text-[#5A5D64] mt-2">Šis rādītājs nav balstīts uz peļņu vai zaudējumu \u2014 tikai uz to, vai tu ievēroji savu procesu.</p>
        </Panel>
      </div>
    );
  }

  return (
    <div>
      <div className="text-sm text-[#C9C7C0] mb-2">Vai man šodien bija vēlme kaut ko pirkt, pārdot vai mainīt?</div>
      <div className="grid grid-cols-2 gap-2 max-w-xs mb-5">
        {["JĀ", "NĒ"].map((v) => <button key={v} onClick={() => setUrge(v)} className={`py-2.5 rounded-md border text-sm font-mono ${urge === v ? "border-[#B8935F] text-[#B8935F]" : "border-[#2C2F36] text-[#8B8D93]"}`}>{v}</button>)}
      </div>
      {urge === "JĀ" && (
        <div className="mb-5">
          <div className="text-sm text-[#C9C7C0] mb-2">Kas to izraisīja?</div>
          <div className="grid sm:grid-cols-2 gap-2">
            {EVENING_TRIGGERS.map((t) => (
              <button key={t} onClick={() => setTrigger(t)} className={`py-2 px-3 rounded-md border text-sm text-left ${trigger === t ? "border-[#B8935F] text-[#B8935F]" : "border-[#2C2F36] text-[#8B8D93]"}`}>{t}</button>
            ))}
          </div>
        </div>
      )}
      <div className="text-sm text-[#C9C7C0] mb-2">Vai es šodien ievēroju savu plānu?</div>
      <div className="grid grid-cols-2 gap-2 max-w-xs mb-5">
        {["JĀ", "NĒ"].map((v) => <button key={v} onClick={() => setFollowed(v)} className={`py-2.5 rounded-md border text-sm font-mono ${followed === v ? "border-[#B8935F] text-[#B8935F]" : "border-[#2C2F36] text-[#8B8D93]"}`}>{v}</button>)}
      </div>
      <Field label="Piezīme (nav obligāti)"><TextArea value={note} onChange={(e) => setNote(e.target.value)} /></Field>
      <Btn onClick={submit} disabled={!urge || !followed}>Saglabāt vakara atzīmi</Btn>
    </div>
  );
}

function WeeklyReview({ routine, setRoutine, setTab }) {
  const daysSince = routine.lastWeeklyReview ? daysBetween(routine.lastWeeklyReview, todayISO()) : null;
  const links = [
    ["Pārskatīt portfeli", "portfolio"],
    ["Pārskatīt Lēmumu žurnālu", "journal"],
    ["Pārskatīt Pirkšanas pauzes", "cooldown"],
    ["Pārskatīt Coina ideju stāvvietu", "parking"],
    ["Pārskatīt Manu pieredzi", "experiences"],
  ];
  return (
    <div>
      <Panel className="p-5 mb-5">
        <Field label="Nedēļas pārskata biežums (dienās)">
          <TextInput type="number" value={routine.weeklyReviewDays} onChange={(e) => setRoutine((r) => ({ ...r, weeklyReviewDays: e.target.value }))} />
        </Field>
        <Row label="Pēdējais nedēļas pārskats" value={routine.lastWeeklyReview ? `${fmtDate(routine.lastWeeklyReview)} (${daysSince} d. atpakaļ)` : "Vēl nav veikts"} />
      </Panel>

      <Panel className="p-4 mb-5 border-[#7A4638]/50 text-center">
        <p className="text-sm text-[#C9C7C0]">Nedēļas pārskats nav trading session.</p>
      </Panel>

      <div className="space-y-2 mb-5">
        {links.map(([label, id]) => (
          <button key={id} onClick={() => setTab && setTab(id)} className="w-full text-left">
            <Panel className="p-3 flex items-center justify-between hover:border-[#B8935F]/40 transition-colors">
              <span className="text-sm text-[#C9C7C0]">{label}</span>
              <ChevronRight size={14} className="text-[#5A5D64]" />
            </Panel>
          </button>
        ))}
      </div>

      <Btn onClick={() => setRoutine((r) => ({ ...r, lastWeeklyReview: todayISO() }))}>Atzīmēt nedēļas pārskatu kā pabeigtu</Btn>
    </div>
  );
}

/* ----------------------------- digital discipline ----------------------------- */

function DigitalDiscipline({ core, setCore }) {
  const dl = core.digitalLimits;
  const set = (k) => (e) => setCore((c) => ({ ...c, digitalLimits: { ...c.digitalLimits, [k]: e.target.value } }));

  return (
    <div>
      <Eyebrow>Digitālā disciplīna</Eyebrow>
      <SectionTitle sub="Nosaki limitus vienreiz. Šī nav vēl viena informācijas panele, kas jāpārbauda kompulsīvi.">Ekrānlaiks un lietotņu disciplīna</SectionTitle>

      <Panel className="p-5 space-y-1">
        <Field label="X \u2014 maksimums minūtēs dienā"><TextInput type="number" value={dl.x} onChange={set("x")} /></Field>
        <Field label="Kripto izpēte \u2014 maksimums minūtēs dienā"><TextInput type="number" value={dl.research} onChange={set("research")} /></Field>
        <Field label="Jaunu kripto aktīvu izpēte Bloķēšanas režīma laikā \u2014 minūtes"><TextInput type="number" value={dl.newCoin} onChange={set("newCoin")} /></Field>
        <Field label="Piezīmes (piem., TradingView \u2014 tikai esošajam portfelim un iepriekš noteiktajam vērošanas sarakstam)">
          <TextArea value={dl.notes} onChange={set("notes")} placeholder="TradingView atļauts tikai esošajam portfelim un iepriekš noteiktajam vērošanas sarakstam" />
        </Field>
      </Panel>
    </div>
  );
}

/* ----------------------------- replacement activities ----------------------------- */

function ReplacementActivities() {
  const [suggestion, setSuggestion] = useState(null);

  function choose() {
    const bucket = pick(Object.keys(REPLACEMENT_ACTIVITIES));
    const activity = pick(REPLACEMENT_ACTIVITIES[bucket]);
    setSuggestion({ bucket, activity });
  }

  return (
    <div>
      <Eyebrow>Dari šo vietā</Eyebrow>
      <SectionTitle sub="Kaut kas, ko darīt ar laiku, kas citādi aizietu izpētei un skrollēšanai.">Ko darīt vietā</SectionTitle>

      <Panel className="p-6 text-center mb-6">
        <Btn onClick={choose}><Dice5 size={14} className="inline mr-1.5 -mt-0.5" />Izvēlies manā vietā</Btn>
        {suggestion && (
          <div className="mt-4">
            <div className="text-[10px] font-mono uppercase tracking-widest text-[#8B8D93]">{suggestion.bucket}</div>
            <div className="font-serif text-xl mt-1">{suggestion.activity}</div>
          </div>
        )}
      </Panel>

      <div className="space-y-5">
        {Object.entries(REPLACEMENT_ACTIVITIES).map(([bucket, list]) => (
          <div key={bucket}>
            <Eyebrow>{bucket}</Eyebrow>
            <div className="flex flex-wrap gap-1.5">
              {list.map((a) => <span key={a} className="text-xs px-2.5 py-1.5 rounded border border-[#2C2F36] text-[#C9C7C0]">{a}</span>)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ----------------------------- building real value ----------------------------- */

function BuildingRealValue({ core, setCore }) {
  const [cat, setCat] = useState("Career");
  const [text, setText] = useState("");

  function add() {
    if (!text.trim()) return;
    setCore((c) => ({ ...c, goals: { ...c.goals, [cat]: [...c.goals[cat], { id: uid(), text: text.trim(), done: false }] } }));
    setText("");
  }
  function toggle(category, id) {
    setCore((c) => ({ ...c, goals: { ...c.goals, [category]: c.goals[category].map((g) => g.id === id ? { ...g, done: !g.done } : g) } }));
  }
  function del(category, id) {
    setCore((c) => ({ ...c, goals: { ...c.goals, [category]: c.goals[category].filter((g) => g.id !== id) } }));
  }

  return (
    <div>
      <Eyebrow>Novirzi uzmanību</Eyebrow>
      <SectionTitle sub="Tā vietā, lai meklētu nākamo kripto aktīvu, izveido kaut ko.">Veido reālu vērtību</SectionTitle>

      <Panel className="p-4 mb-6 flex flex-col sm:flex-row gap-2">
        <Select value={cat} onChange={(e) => setCat(e.target.value)} className="sm:w-40">
          {GOAL_CATEGORIES.map((g) => <option key={g} value={g}>{GOAL_CATEGORY_LABELS[g]}</option>)}
        </Select>
        <TextInput value={text} onChange={(e) => setText(e.target.value)} placeholder="piem., Papēti augstsprieguma kabeļu savienošanu 30 minūtes" onKeyDown={(e) => e.key === "Enter" && add()} />
        <Btn onClick={add} className="shrink-0">Pievienot</Btn>
      </Panel>

      <div className="space-y-6">
        {GOAL_CATEGORIES.map((category) => (
          <div key={category}>
            <Eyebrow>{GOAL_CATEGORY_LABELS[category]}</Eyebrow>
            {core.goals[category]?.length ? (
              <div className="space-y-1.5">
                {core.goals[category].map((g) => (
                  <div key={g.id} className="flex items-center gap-2.5 py-1.5">
                    <button onClick={() => toggle(category, g.id)}>
                      {g.done ? <CheckCircle2 size={16} className="text-[#B8935F]" /> : <div className="w-4 h-4 rounded-full border border-[#2C2F36]" />}
                    </button>
                    <span className={`text-sm flex-1 ${g.done ? "line-through text-[#5A5D64]" : "text-[#C9C7C0]"}`}>{g.text}</span>
                    <button onClick={() => del(category, g.id)} className="text-[#5A5D64] hover:text-[#C98369]"><X size={13} /></button>
                  </div>
                ))}
              </div>
            ) : <div className="text-xs text-[#5A5D64]">Vēl nav mērķu.</div>}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ----------------------------- daily check-in ----------------------------- */

function DailyCheckin({ checkins, setCheckins }) {
  const already = checkins.find((c) => c.date === todayISO());
  const [feeling, setFeeling] = useState(null);
  const [urge, setUrge] = useState(null);
  const [followed, setFollowed] = useState(null);
  const [notes, setNotes] = useState("");
  const [done, setDone] = useState(!!already);

  function submit() {
    setCheckins((c) => [{ id: uid(), date: todayISO(), feeling, urge, followed, notes }, ...c]);
    setDone(true);
  }

  if (done) {
    return (
      <div>
        <Eyebrow>Ikdienas atzīme</Eyebrow>
        <SectionTitle>Šodienai pabeigts</SectionTitle>
        <Panel className="p-6 text-sm text-[#C9C7C0]">Ierakstīts{already ? "" : " \u2014"} atgriezies rīt.</Panel>
        <div className="mt-6">
          <Eyebrow>Nesenās</Eyebrow>
          <div className="space-y-1.5 mt-2">
            {checkins.slice(0, 7).map((c) => (
              <div key={c.id} className="flex items-center gap-3 text-xs font-mono text-[#8B8D93]">
                <span className="w-24">{fmtDate(c.date)}</span>
                <span className="text-[#C9C7C0]">{c.feeling}</span>
                <span>vēlme: {c.urge}</span>
                <span>plāns ievērots: {c.followed}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Eyebrow>Ikdienas atzīme \u00b7 30 sekundes</Eyebrow>
      <SectionTitle>Kā es jūtos šodien?</SectionTitle>
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-6">
        {CHECKIN_FEELINGS.map((f) => (
          <button key={f} onClick={() => setFeeling(f)} className={`py-3 rounded-md border text-xs font-mono ${feeling === f ? "border-[#B8935F] text-[#B8935F]" : "border-[#2C2F36] text-[#8B8D93]"}`}>{f}</button>
        ))}
      </div>

      <div className="text-sm text-[#C9C7C0] mb-2">Vai man šodien bija vēlme pirkt vai rotēt kripto aktīvu?</div>
      <div className="grid grid-cols-2 gap-2 max-w-xs mb-6">
        {["JĀ", "NĒ"].map((v) => (
          <button key={v} onClick={() => setUrge(v)} className={`py-2.5 rounded-md border text-sm font-mono ${urge === v ? "border-[#B8935F] text-[#B8935F]" : "border-[#2C2F36] text-[#8B8D93]"}`}>{v}</button>
        ))}
      </div>

      <div className="text-sm text-[#C9C7C0] mb-2">Vai es šodien ievēroju savu plānu?</div>
      <div className="grid grid-cols-2 gap-2 max-w-xs mb-6">
        {["JĀ", "NĒ"].map((v) => (
          <button key={v} onClick={() => setFollowed(v)} className={`py-2.5 rounded-md border text-sm font-mono ${followed === v ? "border-[#B8935F] text-[#B8935F]" : "border-[#2C2F36] text-[#8B8D93]"}`}>{v}</button>
        ))}
      </div>

      <Field label="Piezīmes (nav obligāti)"><TextArea value={notes} onChange={(e) => setNotes(e.target.value)} /></Field>
      <Btn onClick={submit} disabled={!feeling || !urge || !followed}>Saglabāt atzīmi</Btn>
    </div>
  );
}
