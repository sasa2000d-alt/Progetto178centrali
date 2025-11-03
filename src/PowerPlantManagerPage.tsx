import {
  useState,
  useEffect,
  useRef,
  type FC,
  type ReactNode,
  type ChangeEvent,
} from "react";
import * as XLSX from "xlsx";
import {
  LayoutDashboard,
  Building,
  Zap,
  Cpu,
  ChevronDown,
  ChevronUp,
  FileText,
  Euro,
  Bolt,
  Calendar,
  Wrench,
  Battery,
  Snowflake,
  Save,
  Upload,
  Download,
  RotateCcw,
  PlusCircle,
  Copy,
  Trash2,
} from "lucide-react";
import CsvImport from './components/CsvImport'; // AGGIUNTA: Import CSV

// --- TYPES --- //
type NavItem = "dashboard" | "anagrafica" | "collegamenti" | "componenti";
type Variant =
  | "blue"
  | "indigo"
  | "emerald"
  | "violet"
  | "amber"
  | "rose"
  | "gray"
  | "slate"
  | "teal"
  | "sky"
  | "cyan";

// --- VARIANT UTILS (colori input/label) --- //
const inputFocusClasses: Record<Variant, string> = {
  blue: "focus:ring-blue-500 focus:border-blue-500",
  indigo: "focus:ring-indigo-500 focus:border-indigo-500",
  emerald: "focus:ring-emerald-500 focus:border-emerald-500",
  violet: "focus:ring-violet-500 focus:border-violet-500",
  amber: "focus:ring-amber-500 focus:border-amber-500",
  rose: "focus:ring-rose-500 focus:border-rose-500",
  gray: "focus:ring-gray-500 focus:border-gray-500",
  slate: "focus:ring-slate-500 focus:border-slate-500",
  teal: "focus:ring-teal-500 focus:border-teal-500",
  sky: "focus:ring-sky-500 focus:border-sky-500",
  cyan: "focus:ring-cyan-500 focus:border-cyan-500",
};

const labelColorClasses: Record<Variant, string> = {
  blue: "text-blue-700",
  indigo: "text-indigo-700",
  emerald: "text-emerald-700",
  violet: "text-violet-700",
  amber: "text-amber-700",
  rose: "text-rose-700",
  gray: "text-gray-700",
  slate: "text-slate-700",
  teal: "text-teal-700",
  sky: "text-sky-700",
  cyan: "text-cyan-700",
};
// --- HELPER COMPONENTS --- //
const InputField: FC<{
  label: string;
  id: string;
  value: string | number;
  onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  type?: string;
  placeholder?: string;
  className?: string;
  variant?: Variant;
}> = ({
  label,
  id,
  value,
  onChange,
  type = "text",
  placeholder,
  className = "",
  variant = "slate" as Variant,
}) => (
  <div className={`flex flex-col space-y-1 ${className}`}>
    <label htmlFor={id} className={`text-sm font-medium ${labelColorClasses[variant]}`}>
      {label}
    </label>
    <input
      type={type}
      id={id}
      name={id}
      value={value}
      onChange={onChange}
      placeholder={placeholder || `Inserisci ${label.toLowerCase()}`}
      className={`p-2 border border-gray-300 rounded-md shadow-sm text-sm bg-white placeholder-gray-400 hover:border-gray-400 focus:outline-none focus:ring-2 ${inputFocusClasses[variant]} transition-colors`}
    />
  </div>
);

const Card: FC<{
  title: string;
  icon?: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
}> = ({ title, icon, children, defaultOpen = true }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm mb-6">
      <button
        className="w-full flex justify-between items-center p-4 border-b border-gray-200"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center space-x-3">
          {icon && <div className="text-blue-600">{icon}</div>}
          <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
        </div>
        {isOpen ? <ChevronUp className="h-5 w-5 text-gray-500" /> : <ChevronDown className="h-5 w-5 text-gray-500" />}
      </button>
      {isOpen && (
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">{children}</div>
        </div>
      )}
    </div>
  );
};
// --- INITIAL DATA --- //
const initialFormData = {
  identificazione: {
    nomeCentrale: "",
    tipoLocale: "",
    indirizzo: "",
    coordinate: "",
    programmaLavori: "",
    annoProgramma: "",
    arcoRete: "",
    progressivoSDF: "",
  },
  budget: {
    costiCCCA: "",
    costiCDZ: "",
    costiStazioneEnergia: "",
    costiCondizionatori: "",
    costiBatterie: "",
    costiAltro: "",
    budgetIniziale: "",
    nuovoBudget: "",
    deltaBudget: "",
    dataApprovazioneSDF: "",
    dataRilascioFinanziamento: "",
    progressivoCAI: "",
    dataInvioPDB: "",
    progressivoPDB: "",
  },
  analisi: {
    tipologiaRichiesta: "",
    potenzaRichiesta: "",
    potenzaDisponibile: "",
    modalitaIncremento: "",
    disponibilitaProvvisorio: "NO",
    dataDisponibilitaProvvisorio: "",
    kwDisponibili: "",
    note: "",
  },
  tempistiche: {
    invioProgettoPreliminareCCCA: "",
    invioProgettoPreliminareCDZ: "",
    previstaConsegnaPreventivoCCCA: "",
    previstaConsegnaPreventivoCDZ: "",
    consegnaPreventivoCCCA: "",
    consegnaPreventivoCDZ: "",
    previstoInizioLavoriCCCA: "",
    previstoInizioLavoriCDZ: "",
    cilCCCA: "",
    cilCDZ: "",
    previstaFineLavoriCCCA: "",
    previstaFineLavoriCDZ: "",
    fineLavoriCCCA: "",
    fineLavoriCDZ: "",
    previstaConsegnaConsuntivoCCCA: "",
    previstaConsegnaConsuntivoCDZ: "",
    consegnaConsuntivoCCCA: "",
    consegnaConsuntivoCDZ: "",
    previstaCollaudoStazioneEnergia: "",
    collaudoStazioneEnergia: "",
    previstoInizioInstallazioneBatterie: "",
    cilNuoveBatterie: "",
    fineLavoriNuoveBatterie: "",
    ritiroVecchieBatterie: "",
    previstaConsegnaCondizionatori: "",
    consegnaCondizionatori: "",
    previstoCollaudoCondizionatori: "",
    collaudoCondizionatori: "",
    chiusuraAttivita: "",
  },
  collegamenti_cc_ca: {
    doc: {
      nomeDitta: "",
      progPreventivo: "",
      progConsuntivo: "",
      prevConsegnaRelazione: "",
      consegnaRelazionePreliminare: "",
      relazioneMassima: "",
      prestazioneFino30k: "",
      statoFino30k: "",
      prestazioneOltre30k: "",
      statoOltre30k: "",
      dataConformita: "",
    },
    proc: {
      progPDB: "",
      importoPreventivo: "",
      progNetwork: "",
      contrattoSAP: "",
      fornitoreMerci: "",
      progRDA: "",
      importoRDA: "",
      progODA: "",
      dataEmissioneODA: "",
      progCUIPaziale: "",
      dataCUIPaziale: "",
      importoCUIPaziale: "",
      importoConsuntivo: "",
      deltaPreventivoConsuntivo: "",
      progCUISaldo: "",
      dataCUISaldo: "",
      importoCUISaldo: "",
      progCUITotale: "",
      dataCUITotale: "",
      importoCUITotale: "",
      deltaCUIPazialeSaldo: "",
      dataAvvisoParziale: "",
      dataAvvisoSaldo: "",
      dataAvvisoTotale: "",
      progAvvisoParziale: "",
      progAvvisoSaldo: "",
      progAvvisoTotale: "",
    },
  },
  collegamenti_cdz: {
    doc: {
      nomeDitta: "",
      progPreventivo: "",
      progConsuntivo: "",
      prevConsegnaRelazione: "",
      consegnaRelazionePreliminare: "",
      relazioneMassima: "",
      prestazioneFino30k: "",
      statoFino30k: "",
      prestazioneOltre30k: "",
      statoOltre30k: "",
      dataConformita: "",
    },
    proc: {
      progPDB: "",
      importoPreventivo: "",
      progNetwork: "",
      contrattoSAP: "",
      fornitoreMerci: "",
      progRDA: "",
      importoRDA: "",
      progODA: "",
      dataEmissioneODA: "",
      progCUIPaziale: "",
      dataCUIPaziale: "",
      importoCUIPaziale: "",
      importoConsuntivo: "",
      deltaPreventivoConsuntivo: "",
      progCUISaldo: "",
      dataCUISaldo: "",
      importoCUISaldo: "",
      progCUITotale: "",
      dataCUITotale: "",
      importoCUITotale: "",
      deltaCUIPazialeSaldo: "",
      dataAvvisoParziale: "",
      dataAvvisoSaldo: "",
      dataAvvisoTotale: "",
      progAvvisoParziale: "",
      progAvvisoSaldo: "",
      progAvvisoTotale: "",
    },
  },
  stazione_energia: {
    esistente: {
      costruttore: "",
      tipo: "",
      tagliaQD: "",
      numRaddrizzatori: "",
      tagliaRaddrizzatori: "",
      assorbimento: "",
      annoInstallazione: "",
      situazioneRaddrizzatori: "",
    },
    nuova: {
      fornitore: "",
      tipo: "",
      tagliaQD: "",
      numRaddrizzatori: "",
      tagliaRaddrizzatori: "",
    },
    proc: {
      progPDB: "",
      progNetwork: "",
      contrattoSAP: "",
      fornitoreMerci: "",
      progRDA: "",
      importoRDA: "",
      progODA: "",
      dataEmissioneODA: "",
      progCUIPaziale: "",
      dataCUIPaziale: "",
      importoCUIPaziale: "",
      progCUISaldo: "",
      dataCUISaldo: "",
      importoCUISaldo: "",
      progCUITotale: "",
      dataCUITotale: "",
      importoCUITotale: "",
      deltaCUIPazialeSaldo: "",
      dataAvvisoParziale: "",
      dataAvvisoSaldo: "",
      dataAvvisoTotale: "",
      progAvvisoParziale: "",
      progAvvisoSaldo: "",
      progAvvisoTotale: "",
      dataConformita: "",
      rapportoCollaudo: "",
    },
  },
  batterie: {
    esistenti: {
      costruttore: "",
      modello: "",
      numPacchi: "",
      capacita: "",
      tipo: "",
      annoInstallazione: "",
      presenzaGE: "",
    },
    nuove: {
      fornitore: "",
      modello: "",
      numPacchi: "",
      capacita: "",
      tipo: "",
    },
    proc: {
      progPDB: "",
      progNetwork: "",
      progPDBDismissione: "",
      progNetworkDismissione: "",
      contrattoSAP: "",
      fornitoreMerci: "",
      progRDA: "",
      importoRDA: "",
      progRDADismissione: "",
      importoRDADismissione: "",
      progODA: "",
      dataEmissioneODA: "",
      progODADismissione: "",
      dataEmissioneODADismissione: "",
      progCUIPaziale: "",
      dataCUIPaziale: "",
      importoCUIPaziale: "",
      progCUISaldo: "",
      dataCUISaldo: "",
      importoCUISaldo: "",
      progCUITotale: "",
      dataCUITotale: "",
      importoCUITotale: "",
      progCUITotaleDismissione: "",
      dataCUITotaleDismissione: "",
      importoCUITotaleDismissione: "",
      dataAvvisoParziale: "",
      dataAvvisoSaldo: "",
      dataAvvisoTotale: "",
      progAvvisoParziale: "",
      progAvvisoSaldo: "",
      progAvvisoTotale: "",
      dataAvvisoTotaleDismissione: "",
      progAvvisoTotaleDismissione: "",
      dataConformita: "",
      rapportoCollaudo: "",
    },
  },
  condizionatori: {
    esistenti: {
      costruttore: "",
      modello: "",
      numero: "",
      taglia: "",
      tipo: "",
      annoInstallazione: "",
    },
    nuovi: {
      fornitore: "",
      modello: "",
      numero: "",
      taglia: "",
      tipo: "",
    },
    proc: {
      progPDB: "",
      progNetwork: "",
      contrattoSAP: "",
      fornitoreMerci: "",
      progRDA: "",
      importoRDA: "",
      progODA: "",
      dataEmissioneODA: "",
      progCUIPaziale: "",
      dataCUIPaziale: "",
      importoCUIPaziale: "",
      progCUISaldo: "",
      dataCUISaldo: "",
      importoCUISaldo: "",
      dataCUITotale: "",
      importoCUITotale: "",
      dataAvvisoParziale: "",
      dataAvvisoSaldo: "",
      progAvvisoParziale: "",
      progAvvisoSaldo: "",
      dataConformita: "",
      rapportoCollaudo: "",
    },
  },
};
// --- UTILS (flatten/unflatten per Excel) --- //
const sanitizeSheetName = (s: string) => {
  const cleaned = (s || "Centrale").replace(/[\\/?*[\]:]/g, "_").slice(0, 31);
  return cleaned || "Centrale";
};

const setByPath = (obj: any, path: string, value: any) => {
  const parts = path.split(".");
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    const p = parts[i];
    if (cur[p] == null || typeof cur[p] !== "object") cur[p] = {};
    cur = cur[p];
  }
  cur[parts[parts.length - 1]] = value;
};

const flatten = (obj: any, prefix = "", out: Record<string, any> = {}): Record<string, any> => {
  for (const [k, v] of Object.entries(obj || {})) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) flatten(v, key, out);
    else out[key] = v ?? "";
  }
  return out;
};

const unflattenToShape = (shape: any, rows: Record<string, any>): any => {
  const base = JSON.parse(JSON.stringify(shape));
  for (const [k, v] of Object.entries(rows)) {
    setByPath(base, k, v);
  }
  return base;
};
// --- MAIN PAGE (multi-centrale + base handlers) --- //
const PowerPlantManagerPage: FC = () => {
  const [activeNav, setActiveNav] = useState<NavItem>("dashboard");
  const [showCsvImport, setShowCsvImport] = useState(false); // AGGIUNTA: State per CSV Import

  // Storage keys
  const STORAGE_MAP = "ppm-centrali";
  const STORAGE_CURRENT = "ppm-current";
  const STORAGE_LEGACY = "ppm-data";

  // Mappa nome -> dati (migra da legacy 'ppm-data' se presente)
  const [centrali, setCentrali] = useState<Record<string, typeof initialFormData>>(() => {
    try {
      const s = localStorage.getItem(STORAGE_MAP);
      if (s) return JSON.parse(s);
      const legacy = localStorage.getItem(STORAGE_LEGACY);
      if (legacy) {
        const data = JSON.parse(legacy);
        const name = data?.identificazione?.nomeCentrale?.trim() || "Centrale 1";
        return { [name]: data };
      }
    } catch {}
    return {};
  });

  const initialName = (() => {
    try {
      const s = localStorage.getItem(STORAGE_CURRENT);
      if (s) return s;
      const keys = Object.keys(centrali);
      return keys[0] || "Bozza";
    } catch {
      return "Bozza";
    }
  })();

  const [currentName, setCurrentName] = useState<string>(initialName);
  const [formData, setFormData] = useState<typeof initialFormData>(
    centrali[initialName] || initialFormData
  );

  // Ricerca nel selettore
  const [search, setSearch] = useState("");
  const namesSorted = Object.keys(centrali).sort((a, b) =>
    a.localeCompare(b, "it", { sensitivity: "base" })
  );
  const filteredNames = namesSorted.filter((n) =>
    n.toLowerCase().includes(search.toLowerCase())
  );
  const namesToShow =
    filteredNames.includes(currentName) || currentName === "" || namesSorted.length === 0
      ? filteredNames
      : [currentName, ...filteredNames.filter((n) => n !== currentName)];

  // Persistenza
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MAP, JSON.stringify(centrali));
      localStorage.setItem(STORAGE_CURRENT, currentName);
    } catch {}
  }, [centrali, currentName]);

  // Autosave centrale corrente
  useEffect(() => {
    setCentrali((prev) => ({ ...prev, [currentName]: formData }));
  }, [formData, currentName]);

  // deep clone
  const deepClone = <T,>(obj: T): T => JSON.parse(JSON.stringify(obj));

  // Aggiorna campo per path
  const handleInputChange = (path: string, value: any) => {
    setFormData((prev) => {
      const keys = path.split(".");
      const cloned = deepClone(prev);
      let cur: any = cloned;
      for (let i = 0; i < keys.length - 1; i++) cur = cur[keys[i]];
      cur[keys[keys.length - 1]] = value;
      return cloned;
    });
  };

  // Nomi
  const ensureUniqueName = (base: string) => {
    const clean = (base || "Centrale").trim();
    let n = 1;
    let candidate = clean;
    const keys = Object.keys(centrali);
    while (keys.includes(candidate)) {
      n += 1;
      candidate = `${clean} ${n}`;
    }
    return candidate;
  };

  const handleSelectCentrale = (name: string) => {
    setCurrentName(name);
    setFormData(centrali[name] || initialFormData);
  };

  // Nuova: crea sempre "Bozza", "Bozza 2", ...
  const handleNewCentrale = () => {
    const suggested = ensureUniqueName("Bozza");
    setCurrentName(suggested);
    setFormData(initialFormData);
  };

  const handleSaveCentrale = () => {
    let name = currentName?.trim();
    if (!name || name.toLowerCase().startsWith("bozza")) {
      const proposed =
        formData.identificazione?.nomeCentrale?.trim() || name || "Centrale";
      const input = prompt("Nome della centrale da salvare:", proposed);
      if (!input) return;
      name = input.trim();
    }
    setCentrali((prev) => {
      const next = { ...prev, [name]: formData };
      // se stavi su una Bozza e salvi con nome, rimuovi la Bozza
      if (currentName !== name && currentName.toLowerCase().startsWith("bozza")) {
        delete next[currentName];
      }
      return next;
    });
    setCurrentName(name);
  };

  const handleSaveAsCentrale = () => {
    const proposed = ensureUniqueName(
      formData.identificazione?.nomeCentrale?.trim() || currentName || "Centrale"
    );
    const input = prompt("Salva come (nome centrale):", proposed);
    if (!input) return;
    const name = input.trim();
    if (!name) return;
    if (centrali[name] && !confirm(`Esiste già "${name}". Sovrascrivere?`)) return;
    setCurrentName(name);
    setCentrali((prev) => ({ ...prev, [name]: formData }));
  };

  const handleDuplicateCentrale = () => {
    const suggested = ensureUniqueName(`${currentName || "Centrale"} copia`);
    const input = prompt("Nome per la copia:", suggested);
    if (!input) return;
    const name = input.trim();
    if (!name) return;
    if (centrali[name] && !confirm(`Esiste già "${name}". Sovrascrivere?`)) return;
    setCurrentName(name);
    setCentrali((prev) => ({ ...prev, [name]: deepClone(formData) }));
  };

  const handleDeleteCentrale = () => {
    if (!confirm(`Eliminare la centrale "${currentName}"?`)) return;
    setCentrali((prev) => {
      const copy = { ...prev };
      delete copy[currentName];
      const keys = Object.keys(copy);
      const next = keys[0] || "Bozza";
      setCurrentName(next);
      setFormData(copy[next] || initialFormData);
      return copy;
    });
  };

  // AGGIUNTA: Gestione importazione CSV
  const handleCsvImportSelect = (dati: any) => {
    console.log('Dati importati da CSV:', dati);
    setFormData(dati);
    alert(`Dati importati per: ${dati.identificazione.nomeCentrale}`);
  };
    // --- Import/Export JSON --- //
    const fileInputRef = useRef<HTMLInputElement>(null);
    const importAllRef = useRef<HTMLInputElement>(null);
  
    const handleExport = () => {
      const blob = new Blob([JSON.stringify(formData, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const centrale =
        formData?.identificazione?.nomeCentrale?.trim() || currentName || "centrale";
      a.download = `data-centrale-${centrale}.json`;
      a.click();
      URL.revokeObjectURL(url);
    };
  
    const handleExportAll = () => {
      const stamp = new Date().toISOString().replace(/[:T]/g, "-").slice(0, 19);
      const blob = new Blob([JSON.stringify(centrali, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `centrali-backup-${stamp}.json`;
      a.click();
      URL.revokeObjectURL(url);
    };
  
    const handleImportClick = () => fileInputRef.current?.click();
  
    const handleImportChange = (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const data = JSON.parse(String(ev.target?.result ?? ""));
          setFormData(data as typeof initialFormData);
          alert("Dati importati (JSON singolo)");
        } catch {
          alert("JSON non valido");
        }
      };
      reader.readAsText(file);
      e.currentTarget.value = "";
    };
  
    const handleImportAllChange = (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const json = JSON.parse(String(ev.target?.result ?? ""));
          const existing = { ...centrali };
          const duplicates = Object.keys(json).filter((n) => existing[n]).length;
          const overwrite =
            duplicates > 0
              ? confirm(
                  `Trovate ${duplicates} centrali con lo stesso nome.\n` +
                    "OK = sovrascrivi quelle esistenti\n" +
                    "Annulla = crea copie con nomi univoci"
                )
              : false;
  
          const ensureUniqueAgainst = (base: string, taken: Set<string>) => {
            const clean = (base || "Centrale").trim();
            let n = 1;
            let candidate = clean;
            while (taken.has(candidate)) {
              n += 1;
              candidate = `${clean} ${n}`;
            }
            return candidate;
          };
  
          const taken = new Set(Object.keys(existing));
          let last = currentName;
          for (const [nameIn, data] of Object.entries(json)) {
            let name = (nameIn || "Centrale").toString().trim();
            if (taken.has(name)) {
              if (overwrite) {
                (existing as any)[name] = data as typeof initialFormData;
              } else {
                const unique = ensureUniqueAgainst(name, taken);
                (existing as any)[unique] = data as typeof initialFormData;
                name = unique;
              }
            } else {
              (existing as any)[name] = data as typeof initialFormData;
            }
            taken.add(name);
            last = name;
          }
          setCentrali(existing);
          setCurrentName(last);
          setFormData(existing[last]);
          alert("Import tutte (JSON) completato");
        } catch (err) {
          alert(`Import fallito: ${(err as Error).message || "JSON non valido"}`);
        }
      };
      reader.readAsText(file);
      e.currentTarget.value = "";
    };
  
    // --- Import/Export Excel (XLSX) --- //
    const xlsxInputRef = useRef<HTMLInputElement>(null);
    const xlsxAllRef = useRef<HTMLInputElement>(null);
  
    const handleExportExcel = () => {
      const flat = flatten(formData);
      const rows = Object.entries(flat).map(([key, value]) => ({ key, value }));
      const ws = XLSX.utils.json_to_sheet(rows, { header: ["key", "value"] });
      const wb = XLSX.utils.book_new();
      const sheetName = sanitizeSheetName(
        currentName || formData.identificazione?.nomeCentrale || "Centrale"
      );
      XLSX.utils.book_append_sheet(wb, ws, sheetName);
      XLSX.writeFile(wb, `centrale-${sheetName}.xlsx`);
    };
  
    const handleExportAllExcel = () => {
      const wb = XLSX.utils.book_new();
      for (const [name, data] of Object.entries(centrali)) {
        const flat = flatten(data);
        const rows = Object.entries(flat).map(([key, value]) => ({ key, value }));
        const ws = XLSX.utils.json_to_sheet(rows, { header: ["key", "value"] });
        XLSX.utils.book_append_sheet(wb, ws, sanitizeSheetName(name));
      }
      const stamp = new Date().toISOString().replace(/[:T]/g, "-").slice(0, 19);
      XLSX.writeFile(wb, `centrali-${stamp}.xlsx`);
    };
  
    const handleImportExcelClick = () => xlsxInputRef.current?.click();
    const handleImportAllExcelClick = () => xlsxAllRef.current?.click();
  
    const handleImportExcelChange = (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const data = ev.target?.result as ArrayBuffer;
          const wb = XLSX.read(data, { type: "array" });
          const firstSheet = wb.SheetNames[0];
          if (!firstSheet) throw new Error("Nessun foglio trovato nel file.");
          const ws = wb.Sheets[firstSheet];
          const rows = XLSX.utils.sheet_to_json<{ key: string; value: any }>(ws, { defval: "" });
          const map: Record<string, any> = {};
          for (const r of rows) if (r.key != null) map[r.key] = r.value;
          const restored = unflattenToShape(initialFormData, map);
          setFormData(restored);
          alert(`Import Excel (foglio: ${firstSheet}) completato`);
        } catch (err) {
          alert(`Errore import Excel: ${(err as Error).message || "formato non valido"}`);
        }
      };
      reader.readAsArrayBuffer(file);
      e.currentTarget.value = "";
    };
  
    const handleImportAllExcelChange = (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const data = ev.target?.result as ArrayBuffer;
          const wb = XLSX.read(data, { type: "array" });
  
          const existing = { ...centrali };
          const namesInFile = wb.SheetNames.map((n) => n.trim()).filter(Boolean);
          const duplicates = namesInFile.filter((n) => existing[n]).length;
          const overwrite =
            duplicates > 0
              ? confirm(
                  `Nel file Excel ci sono ${duplicates} fogli con nomi già presenti.\n` +
                    "OK = sovrascrivi quelle esistenti\n" +
                    "Annulla = crea copie con nomi univoci"
                )
              : false;
  
          const ensureUniqueAgainst = (base: string, taken: Set<string>) => {
            const clean = (base || "Centrale").trim();
            let n = 1;
            let candidate = clean;
            while (taken.has(candidate)) {
              n += 1;
              candidate = `${clean} ${n}`;
            }
            return candidate;
          };
  
          const taken = new Set(Object.keys(existing));
          let last = currentName;
  
          for (const sheet of wb.SheetNames) {
            const ws = wb.Sheets[sheet];
            const rows = XLSX.utils.sheet_to_json<{ key: string; value: any }>(ws, { defval: "" });
            const map: Record<string, any> = {};
            for (const r of rows) if (r.key != null) map[r.key] = r.value;
            let name = sheet.trim() || "Centrale";
            const restored = unflattenToShape(initialFormData, map);
  
            if (taken.has(name)) {
              if (overwrite) {
                (existing as any)[name] = restored;
              } else {
                const unique = ensureUniqueAgainst(name, taken);
                (existing as any)[unique] = restored;
                name = unique;
              }
            } else {
              (existing as any)[name] = restored;
            }
            taken.add(name);
            last = name;
          }
  
          setCentrali(existing);
          setCurrentName(last);
          setFormData(existing[last]);
          alert("Import Excel (tutti i fogli) completato");
        } catch (err) {
          alert(`Errore import Excel: ${(err as Error).message || "formato non valido"}`);
        }
      };
      reader.readAsArrayBuffer(file);
      e.currentTarget.value = "";
    };
  
    // Reset / Azzera
    const handleReset = () => {
      if (confirm("Resettare tutti i campi della centrale corrente?")) {
        setFormData(initialFormData);
      }
    };
  
    const handleClearAll = () => {
      if (!confirm("Vuoi eliminare tutte le centrali salvate? Operazione irreversibile.")) return;
      try {
        localStorage.removeItem(STORAGE_MAP);
        localStorage.removeItem(STORAGE_CURRENT);
      } catch {}
      setCentrali({});
      setCurrentName("Bozza");
      setFormData(initialFormData);
      setSearch("");
      alert("Tutte le centrali sono state azzerate.");
    };
  
    // Render contenuti sezioni
    const renderContent = () => {
      switch (activeNav) {
        case "dashboard":
          return <DashboardSection data={formData.tempistiche} onChange={handleInputChange} />;
        case "anagrafica":
          return (
            <AnagraficaSection
              data={{
                ...formData.identificazione,
                ...formData.budget,
                ...formData.analisi,
              }}
              onChange={handleInputChange}
            />
          );
        case "collegamenti":
          return (
            <CollegamentiSection
              data={{ cc_ca: formData.collegamenti_cc_ca, cdz: formData.collegamenti_cdz }}
              onChange={handleInputChange}
            />
          );
        case "componenti":
          return (
            <ComponentiSection
              data={{
                stazione: formData.stazione_energia,
                batterie: formData.batterie,
                condizionatori: formData.condizionatori,
              }}
              onChange={handleInputChange}
            />
          );
        default:
          return <DashboardSection data={formData.tempistiche} onChange={handleInputChange} />;
      }
    };
  
    const handleSave = () => {
      console.log("Dati salvati:", JSON.stringify(formData, null, 2));
      alert("Dati salvati! Controlla la console per vedere l'output JSON.");
    };
      // --- RETURN con header (selettore, JSON/Excel, Reset/Azzera) --- //
  return (
    <div className="flex h-screen bg-gray-50 font-sans">
      <Sidebar activeNav={activeNav} setActiveNav={setActiveNav} />
      <main className="flex-1 flex flex-col h-screen">
        <header className="flex items-center justify-between p-4 bg-white border-b border-gray-200 sticky top-0 z-10">
          <h1 className="text-2xl font-bold text-gray-800">Gestione Lavori Centrali</h1>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Selettore + Ricerca + Azioni multi-centrale */}
            <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-2 py-1">
              <select
                value={currentName}
                onChange={(e) => handleSelectCentrale(e.target.value)}
                className="text-sm bg-transparent outline-none"
                title="Seleziona centrale"
              >
                {(namesToShow.length === 0
                  ? [currentName].filter(Boolean)
                  : namesToShow
                ).map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cerca..."
                className="text-sm bg-transparent outline-none border border-gray-200 rounded px-2 py-1"
                title="Filtra l'elenco"
              />

              <button
                onClick={handleNewCentrale}
                className="flex items-center gap-1 px-2 py-1 text-sm bg-white border border-gray-200 rounded hover:bg-gray-50"
                title="Nuova centrale"
              >
                <PlusCircle className="h-4 w-4" />
                Nuova
              </button>

              <button
                onClick={handleSaveCentrale}
                className="flex items-center gap-1 px-2 py-1 text-sm bg-white border border-gray-200 rounded hover:bg-gray-50"
                title="Salva"
              >
                <Save className="h-4 w-4" />
                Salva
              </button>

              <button
                onClick={handleSaveAsCentrale}
                className="flex items-center gap-1 px-2 py-1 text-sm bg-white border border-gray-200 rounded hover:bg-gray-50"
                title="Salva come"
              >
                <Copy className="h-4 w-4" />
                Salva come
              </button>

              <button
                onClick={handleDuplicateCentrale}
                className="flex items-center gap-1 px-2 py-1 text-sm bg-white border border-gray-200 rounded hover:bg-gray-50"
                title="Duplica centrale"
              >
                <Copy className="h-4 w-4" />
                Duplica
              </button>

              <button
                onClick={handleDeleteCentrale}
                className="flex items-center gap-1 px-2 py-1 text-sm bg-white border border-gray-200 rounded hover:bg-gray-50 text-rose-600"
                title="Elimina centrale"
              >
                <Trash2 className="h-4 w-4" />
                Elimina
              </button>
            </div>

            {/* Input file nascosti (JSON / Excel, singolo e multiplo) */}
            <input ref={fileInputRef} type="file" accept="application/json" hidden onChange={handleImportChange} />
            <input ref={importAllRef} type="file" accept="application/json" hidden onChange={handleImportAllChange} />
            <input ref={xlsxInputRef} type="file" accept=".xlsx,.xls" hidden onChange={handleImportExcelChange} />
            <input ref={xlsxAllRef} type="file" accept=".xlsx,.xls" hidden onChange={handleImportAllExcelChange} />

            {/* Import/Export JSON */}
            <button
              onClick={handleImportClick}
              className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
              title="Importa (JSON) nella centrale corrente"
            >
              <Upload className="h-5 w-5" />
              <span>Importa</span>
            </button>

            <button
              onClick={() => importAllRef.current?.click()}
              className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
              title="Importa un backup JSON con più centrali"
            >
              <Upload className="h-5 w-5" />
              <span>Importa tutte</span>
            </button>

            <button
              onClick={handleExport}
              className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
              title="Esporta la centrale corrente (JSON)"
            >
              <Download className="h-5 w-5" />
              <span>Esporta</span>
            </button>

            <button
              onClick={handleExportAll}
              className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
              title="Esporta tutte le centrali (JSON)"
            >
              <Download className="h-5 w-5" />
              <span>Esporta tutte</span>
            </button>

            {/* Import/Export Excel */}
            <button
              onClick={handleImportExcelClick}
              className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
              title="Importa Excel (foglio singolo → centrale corrente)"
            >
              <Upload className="h-5 w-5" />
              <span>Importa Excel</span>
            </button>

            <button
              onClick={handleImportAllExcelClick}
              className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
              title="Importa Excel (tutti i fogli → più centrali)"
            >
              <Upload className="h-5 w-5" />
              <span>Importa tutte Excel</span>
            </button>

            <button
              onClick={handleExportExcel}
              className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
              title="Esporta la centrale corrente in Excel"
            >
              <Download className="h-5 w-5" />
              <span>Esporta Excel</span>
            </button>

            <button
              onClick={handleExportAllExcel}
              className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
              title="Esporta tutte le centrali in Excel (un foglio per nome)"
            >
              <Download className="h-5 w-5" />
              <span>Esporta tutte Excel</span>
            </button>

            {/* AGGIUNTA: Importa da CSV */}
            <button
              onClick={() => setShowCsvImport(true)}
              className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
              title="Importa da CSV (ricerca per nome)"
            >
              <Upload className="h-5 w-5" />
              <span>Importa da CSV</span>
            </button>

            {/* Reset / Azzera / Debug */}
            <button
              onClick={handleReset}
              className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
              title="Svuota i campi della centrale corrente"
            >
              <RotateCcw className="h-5 w-5" />
              <span>Reset</span>
            </button>

            <button
              onClick={handleClearAll}
              className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 text-rose-600"
              title="Elimina tutte le centrali salvate"
            >
              <Trash2 className="h-5 w-5" />
              <span>Azzera tutto</span>
            </button>

            <button
              onClick={handleSave}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              title="Stampa JSON in console"
            >
              <Save className="h-5 w-5" />
              <span>Salva Modifiche</span>
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8">{renderContent()}</div>

        {/* AGGIUNTA: Modal CSV Import */}
        {showCsvImport && (
          <CsvImport 
            onCentraleSelect={handleCsvImportSelect}
            onClose={() => setShowCsvImport(false)}
          />
        )}
      </main>
    </div>
  );
}; // <-- chiude la funzione PowerPlantManagerPage

// --- SIDEBAR --- //
const Sidebar: FC<{ activeNav: NavItem; setActiveNav: (nav: NavItem) => void }> = ({
  activeNav,
  setActiveNav,
}) => {
  const navItems = [
    { id: "dashboard", label: "Cruscotto Tempistiche", icon: <LayoutDashboard /> },
    { id: "anagrafica", label: "Anagrafica Centrale", icon: <Building /> },
    { id: "collegamenti", label: "Collegamenti", icon: <Zap /> },
    { id: "componenti", label: "Componenti", icon: <Cpu /> },
  ];
  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-xl font-bold text-blue-700">Project Power</h2>
      </div>
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveNav(item.id as NavItem)}
            className={`w-full flex items-center space-x-3 p-3 rounded-lg text-left transition-colors ${
              activeNav === (item.id as NavItem)
                ? "bg-blue-100 text-blue-700 font-semibold"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <div className="w-6 h-6">{item.icon}</div>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
};

// --- SECTION COMPONENTS --- //
const DashboardSection: FC<{ data: any; onChange: (path: string, value: any) => void }> = ({
  data,
  onChange,
}) => (
  <Card title="Cruscotto Tempistiche Lavori" icon={<Calendar className="h-6 w-6" />} defaultOpen>
    {Object.entries(data).map(([key, value]) => (
      <InputField
        key={key}
        label={formatLabel(key)}
        id={`tempistiche.${key}`}
        value={(value as string) ?? ""}
        onChange={(e) => onChange(`tempistiche.${key}`, e.target.value)}
        type="date"
        variant="amber"
      />
    ))}
  </Card>
);

const AnagraficaSection: FC<{ data: any; onChange: (path: string, value: any) => void }> = ({
  data,
  onChange,
}) => (
  <>
    <Card title="Identificazione Centrale e Piano Intervento" icon={<Building className="h-6 w-6" />} defaultOpen>
      {Object.keys(initialFormData.identificazione).map((key) => (
        <InputField
          key={key}
          label={formatLabel(key)}
          id={`identificazione.${key}`}
          value={data[key] ?? ""}
          onChange={(e) => onChange(`identificazione.${key}`, e.target.value)}
          variant="blue"
        />
      ))}
    </Card>
    <Card title="Budget e Costi Fattibilità" icon={<Euro className="h-6 w-6" />} defaultOpen>
      {Object.keys(initialFormData.budget).map((key) => (
        <InputField
          key={key}
          label={formatLabel(key)}
          id={`budget.${key}`}
          value={data[key] ?? ""}
          onChange={(e) => onChange(`budget.${key}`, e.target.value)}
          type={key.toLowerCase().includes("data") ? "date" : "text"}
          variant="emerald"
        />
      ))}
    </Card>
    <Card title="Analisi Richiesta OA/C.DP.AT" icon={<Bolt className="h-6 w-6" />} defaultOpen>
      {Object.keys(initialFormData.analisi).map((key) => (
        <InputField
          key={key}
          label={formatLabel(key)}
          id={`analisi.${key}`}
          value={data[key] ?? ""}
          onChange={(e) => onChange(`analisi.${key}`, e.target.value)}
          type={key.toLowerCase().includes("data") ? "date" : "text"}
          variant="violet"
        />
      ))}
    </Card>
  </>
);

const CollegamentiSection: FC<{ data: any; onChange: (path: string, value: any) => void }> = ({
  data,
  onChange,
}) => {
  const [activeTab, setActiveTab] = useState<"cc_ca" | "cdz">("cc_ca");
  const currentData = activeTab === "cc_ca" ? data.cc_ca : data.cdz;
  const basePath = activeTab === "cc_ca" ? "collegamenti_cc_ca" : "collegamenti_cdz";

  return (
    <>
      <div className="flex border-b border-gray-200 mb-6">
        <button
          onClick={() => setActiveTab("cc_ca")}
          className={`px-6 py-3 font-medium text-sm ${
            activeTab === "cc_ca" ? "border-b-2 border-blue-600 text-blue-600" : "text-gray-500"
          }`}
        >
          Collegamenti CC/CA
        </button>
        <button
          onClick={() => setActiveTab("cdz")}
          className={`px-6 py-3 font-medium text-sm ${
            activeTab === "cdz" ? "border-b-2 border-blue-600 text-blue-600" : "text-gray-500"
          }`}
        >
          Collegamenti CDZ
        </button>
      </div>

      <Card title="Documentazione Progettuale" icon={<FileText className="h-6 w-6" />} defaultOpen>
        {Object.keys(currentData.doc).map((key) => (
          <InputField
            key={key}
            label={formatLabel(key)}
            id={`${basePath}.doc.${key}`}
            value={currentData.doc[key]}
            onChange={(e) => onChange(`${basePath}.doc.${key}`, e.target.value)}
            variant="sky"
          />
        ))}
      </Card>

      <Card title="Processo Amministrativo" icon={<Euro className="h-6 w-6" />} defaultOpen>
        {Object.keys(currentData.proc).map((key) => (
          <InputField
            key={key}
            label={formatLabel(key)}
            id={`${basePath}.proc.${key}`}
            value={currentData.proc[key]}
            onChange={(e) => onChange(`${basePath}.proc.${key}`, e.target.value)}
            type={key.toLowerCase().includes("data") ? "date" : "text"}
            variant="teal"
          />
        ))}
      </Card>
    </>
  );
};

const ComponentiSection: FC<{ data: any; onChange: (path: string, value: any) => void }> = ({
  data,
  onChange,
}) => {
  const [activeTab, setActiveTab] = useState<"stazione" | "batterie" | "condizionatori">("stazione");
  const renderComponentContent = () => {
    switch (activeTab) {
      case "stazione":
        return (
          <ComponentDetail
            data={data.stazione}
            basePath="stazione_energia"
            title="Stazione di Energia"
            icon={<Wrench className="h-6 w-6" />}
            onChange={onChange}
          />
        );
      case "batterie":
        return (
          <ComponentDetail
            data={data.batterie}
            basePath="batterie"
            title="Batterie"
            icon={<Battery className="h-6 w-6" />}
            onChange={onChange}
          />
        );
      case "condizionatori":
        return (
          <ComponentDetail
            data={data.condizionatori}
            basePath="condizionatori"
            title="Condizionatori"
            icon={<Snowflake className="h-6 w-6" />}
            onChange={onChange}
          />
        );
      default:
        return null;
    }
  };
  return (
    <>
      <div className="flex border-b border-gray-200 mb-6">
        <button
          onClick={() => setActiveTab("stazione")}
          className={`px-6 py-3 font-medium text-sm ${
            activeTab === "stazione" ? "border-b-2 border-blue-600 text-blue-600" : "text-gray-500"
          }`}
        >
          Stazione Energia
        </button>
        <button
          onClick={() => setActiveTab("batterie")}
          className={`px-6 py-3 font-medium text-sm ${
            activeTab === "batterie" ? "border-b-2 border-blue-600 text-blue-600" : "text-gray-500"
          }`}
        >
          Batterie
        </button>
        <button
          onClick={() => setActiveTab("condizionatori")}
          className={`px-6 py-3 font-medium text-sm ${
            activeTab === "condizionatori" ? "border-b-2 border-blue-600 text-blue-600" : "text-gray-500"
          }`}
        >
          Condizionatori
        </button>
      </div>
      {renderComponentContent()}
    </>
  );
};

const ComponentDetail: FC<{
  data: any;
  basePath: string;
  title: string;
  icon: ReactNode;
  onChange: (path: string, value: any) => void;
}> = ({ data, basePath, title, icon, onChange }) => {
  const existingKey = data.esistente ? "esistente" : "esistenti";
  const newKey = data.nuova ? "nuova" : data.nuove ? "nuove" : "nuovi";
  const existingGroup = data[existingKey] || {};
  const newGroup = data[newKey] || {};
  const newLabel = newKey === "nuova" ? "Nuova" : newKey === "nuove" ? "Nuove" : "Nuovi";
  const existingLabel = existingKey === "esistente" ? "Esistente" : "Esistenti";

  return (
    <>
      <Card title={`${title} ${existingLabel}`} icon={icon} defaultOpen>
        {Object.keys(existingGroup).map((key) => (
          <InputField
            key={key}
            label={formatLabel(key)}
            id={`${basePath}.${existingKey}.${key}`}
            value={existingGroup[key] ?? ""}
            onChange={(e) => onChange(`${basePath}.${existingKey}.${key}`, e.target.value)}
            variant="slate"
          />
        ))}
      </Card>

      <Card title={`${title} ${newLabel}`} icon={icon} defaultOpen>
        {Object.keys(newGroup).map((key) => (
          <InputField
            key={key}
            label={formatLabel(key)}
            id={`${basePath}.${newKey}.${key}`}
            value={newGroup[key] ?? ""}
            onChange={(e) => onChange(`${basePath}.${newKey}.${key}`, e.target.value)}
            variant="cyan"
          />
        ))}
      </Card>

      <Card title={`Processo Amministrativo ${title}`} icon={<Euro className="h-6 w-6" />} defaultOpen>
        {Object.keys(data.proc).map((key) => (
          <InputField
            key={key}
            label={formatLabel(key)}
            id={`${basePath}.proc.${key}`}
            value={data.proc[key] ?? ""}
            onChange={(e) => onChange(`${basePath}.proc.${key}`, e.target.value)}
            type={key.toLowerCase().includes("data") ? "date" : "text"}
            variant="emerald"
          />
        ))}
      </Card>
    </>
  );
};

// --- UTILS --- //
function formatLabel(key: string) {
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (str) => str.toUpperCase())
    .replace(/_/g, " ");
}

export default PowerPlantManagerPage;