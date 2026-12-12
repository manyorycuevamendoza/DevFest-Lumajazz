"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { getFirebaseClient, isFirebaseConfigured } from "./firebase";
import {
  deleteMealRemote,
  detectChildMealConflicts,
  type MealRecord,
  type TimelineConflictView,
} from "./api";
import {
  DEFAULT_PLATE_HERO_IMAGE,
  DEFAULT_SUGGESTION_IMAGE,
  getChildDailyGoalMg,
  normalizeFoodKey,
} from "./constants";
import { Button } from "@/components/ui/button";

export interface ChildProfileItem {
  id: string;
  firstName: string;
  lastName: string;
  ageMonths: number;
  hasSupplement: boolean;
}

interface AppContextValue {
  ready: boolean;
  authChecked: boolean;
  sessionMode: "guest" | "demo" | "firebase";
  firebaseUser: User | null;
  caregiverName: string;
  onboardingCompleted: boolean;
  childrenProfiles: ChildProfileItem[];
  activeChild: ChildProfileItem;
  activeChildMeals: MealRecord[];
  todayMeals: MealRecord[];
  activeChildConflicts: TimelineConflictView[];
  dailyGoalMg: number;
  dailyAbsorbableMg: number;
  dailyTotalIronMg: number;
  dailyAbsorptionPct: number;
  dailyHemoMg: number;
  dailyNoHemoMg: number;
  hasVitaminCActive: boolean;
  continueWithGoogle: () => Promise<void>;
  continueWithEmail: (email: string, pass: string) => Promise<void>;
  continueAsGuest: () => void;
  logout: () => Promise<void>;
  setActiveChild: (childId: string) => void;
  addChildProfile: (
    child: Omit<ChildProfileItem, "id">,
    setAsActive?: boolean
  ) => ChildProfileItem;
  removeChildProfile: (childId: string) => void;
  completeOnboarding: () => void;
  addMealForActiveChild: (meal: MealRecord) => void;
  removeMealForActiveChild: (mealId: string) => Promise<void>;
}

const STORAGE_KEY = "ironcoach_stitch_v3";

const DEFAULT_CHILDREN: ChildProfileItem[] = [
  {
    id: "mateo",
    firstName: "Mateo",
    lastName: "Quispe",
    ageMonths: 18,
    hasSupplement: true,
  },
  {
    id: "sofia",
    firstName: "Sofía",
    lastName: "Quispe",
    ageMonths: 9,
    hasSupplement: true,
  },
  {
    id: "lucas",
    firstName: "Lucas",
    lastName: "Quispe",
    ageMonths: 28,
    hasSupplement: false,
  },
  {
    id: "valentina",
    firstName: "Valentina",
    lastName: "Quispe",
    ageMonths: 50,
    hasSupplement: false,
  },
];

const DEFAULT_MATEO_MEALS: MealRecord[] = [
  {
    meal_id: "demo_almuerzo_1230",
    meal_date: "2026-12-12",
    display_title: "Hígado de pollo + naranja",
    timestamp: "2026-12-12T12:30:00",
    meal_time: "12:30",
    meal_type: "almuerzo",
    photoUrl: DEFAULT_PLATE_HERO_IMAGE,
    foods: [
      {
        food_id: "higado_pollo",
        name: "Hígado de pollo",
        quantity_grams: 100,
        confidence: 0.96,
        category: "carne",
      },
      {
        food_id: "arroz_blanco",
        name: "Arroz blanco",
        quantity_grams: 150,
        confidence: 0.91,
        category: "cereal",
      },
      {
        food_id: "jugo_naranja",
        name: "Jugo de naranja",
        quantity_ml: 200,
        confidence: 0.94,
        category: "fruta",
      },
    ],
    analysis: {
      iron_total_mg: 8.7,
      iron_absorbable_mg: 2.6,
      baseline_absorbable_mg: 2.1,
      enhancer_gain_mg: 0.5,
      absorption_rate: 0.3,
      daily_target_mg: 1.5,
      daily_coverage_pct: 173,
      estimated_cost_soles: 3.18,
      enhancers: [
        {
          type: "vitamin_c",
          source: "Jugo de naranja",
          effect: "aumenta absorción 3x",
        },
      ],
      inhibitors: [],
      iron_sources: [
        {
          food: "Hígado de pollo",
          quantity: 100,
          unit: "g",
          iron_mg: 8.5,
          iron_absorbable_mg: 2.1,
          type: "hemo",
        },
        {
          food: "Arroz blanco",
          quantity: 150,
          unit: "g",
          iron_mg: 0.2,
          iron_absorbable_mg: 0.5,
          type: "no_hemo",
        },
      ],
      recommendations: [
        "Excelente combinación: la vitamina C de la naranja potenció el hierro del arroz.",
      ],
      score: 95,
    },
    conflicts: [],
    recommendations: [
      "Excelente combinación: la vitamina C de la naranja potenció el hierro del arroz.",
    ],
    score: 95,
  },
  {
    meal_id: "demo_snack_1400",
    meal_date: "2026-12-12",
    display_title: "Yogurt natural",
    timestamp: "2026-12-12T14:00:00",
    meal_time: "14:00",
    meal_type: "snack",
    foods: [
      {
        food_id: "yogurt",
        name: "Yogurt natural",
        quantity_ml: 200,
        confidence: 0.95,
        category: "lacteo",
      },
    ],
    analysis: {
      iron_total_mg: 0,
      iron_absorbable_mg: 0,
      baseline_absorbable_mg: 0,
      enhancer_gain_mg: 0,
      absorption_rate: 0,
      daily_target_mg: 1.5,
      daily_coverage_pct: 0,
      estimated_cost_soles: 1.7,
      enhancers: [],
      inhibitors: [
        {
          type: "calcium",
          source: "Yogurt natural",
          effect: "El calcio reduce la absorción del hierro ~50%",
        },
      ],
      iron_sources: [],
      recommendations: [
        "Espera al menos 3 horas después del almuerzo con hierro antes de dar lácteos.",
      ],
      score: 40,
    },
    conflicts: [],
    recommendations: [
      "Espera al menos 3 horas después del almuerzo con hierro antes de dar lácteos.",
    ],
    score: 40,
  },
  {
    meal_id: "demo_desayuno_0830",
    meal_date: "2026-12-11",
    display_title: "Sangrecita con papa",
    timestamp: "2026-12-11T08:30:00",
    meal_time: "08:30",
    meal_type: "desayuno",
    photoUrl: DEFAULT_SUGGESTION_IMAGE,
    foods: [
      {
        food_id: "sangrecita",
        name: "Sangre de pollo cocida",
        quantity_grams: 20,
        confidence: 0.96,
        category: "carne",
      },
      {
        food_id: "papa",
        name: "Papa amarilla sancochada",
        quantity_grams: 100,
        confidence: 0.92,
        category: "vegetal",
      },
    ],
    analysis: {
      iron_total_mg: 6.4,
      iron_absorbable_mg: 1.8,
      baseline_absorbable_mg: 1.8,
      enhancer_gain_mg: 0,
      absorption_rate: 0.28,
      daily_target_mg: 1.5,
      daily_coverage_pct: 120,
      estimated_cost_soles: 1.2,
      enhancers: [],
      inhibitors: [],
      iron_sources: [
        {
          food: "Sangre de pollo cocida",
          quantity: 20,
          unit: "g",
          iron_mg: 5.9,
          iron_absorbable_mg: 1.77,
          type: "hemo",
        },
        {
          food: "Papa amarilla sancochada",
          quantity: 100,
          unit: "g",
          iron_mg: 0.5,
          iron_absorbable_mg: 0.03,
          type: "no_hemo",
        },
      ],
      recommendations: [
        "Buena fuente de hierro hemo de alta absorción para iniciar el día.",
      ],
      score: 92,
    },
    conflicts: [],
    recommendations: [
      "Buena fuente de hierro hemo de alta absorción para iniciar el día.",
    ],
    score: 92,
  },
];

// IDs de los hijos ficticios — detectar contaminación demo en cuentas reales
const DEMO_CHILD_IDS = new Set(["mateo", "sofia", "lucas", "valentina"]);

// Hijo vacío para cuando no hay perfiles (evita crash durante onboarding)
const EMPTY_CHILD: ChildProfileItem = {
  id: "",
  firstName: "",
  lastName: "",
  ageMonths: 0,
  hasSupplement: false,
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [sessionMode, setSessionMode] = useState<"guest" | "demo" | "firebase">("guest");
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [caregiverName, setCaregiverName] = useState("María");
  const [onboardingCompleted, setOnboardingCompleted] = useState(false);
  // Inicio vacío: Firebase asigna datos reales; invitado recibe demo en continueAsGuest
  const [childrenProfiles, setChildrenProfiles] = useState<ChildProfileItem[]>([]);
  const [activeChildId, setActiveChildId] = useState("");
  const [mealsByChild, setMealsByChild] = useState<Record<string, MealRecord[]>>({});
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const { auth } = getFirebaseClient();

    const restoreDemoSession = () => {
      try {
        const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "null");
        if (parsed?.sessionMode !== "demo") return;
        const profiles: ChildProfileItem[] = parsed.childrenProfiles?.length
          ? parsed.childrenProfiles
          : DEFAULT_CHILDREN;
        setSessionMode("demo");
        setCaregiverName(parsed.caregiverName || "Invitado");
        setOnboardingCompleted(true);
        setChildrenProfiles(profiles);
        setActiveChildId(parsed.activeChildId || profiles[0].id);
        setMealsByChild(parsed.mealsByChild || { mateo: DEFAULT_MATEO_MEALS });
      } catch { /* ignorar */ }
    };

    if (!auth || !isFirebaseConfigured) {
      restoreDemoSession();
      setReady(true);
      setAuthChecked(true);
      return;
    }

    setReady(true);

    const { db } = getFirebaseClient();
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setLoadError(false);
      if (user) {
        // Evita redirigir con datos a medio cargar
        setAuthChecked(false);
        setSessionMode("firebase");
        if (user.displayName) setCaregiverName(user.displayName.split(" ")[0]);
        if (db) {
          try {
            const snap = await getDoc(doc(db, "users", user.uid));
            if (snap.exists()) {
              const data = snap.data();
              if (data.caregiverName) setCaregiverName(data.caregiverName);

              const rawProfiles = Array.isArray(data.childrenProfiles) ? data.childrenProfiles as ChildProfileItem[] : [];
              const hasDemo = rawProfiles.some((p) => DEMO_CHILD_IDS.has(p.id));

              if (hasDemo || rawProfiles.length === 0) {
                // Limpiar datos demo → inicio limpio con onboarding
                setChildrenProfiles([]);
                setMealsByChild({});
                setActiveChildId("");
                setOnboardingCompleted(false);
                void setDoc(
                  doc(db, "users", user.uid),
                  { onboardingCompleted: false, childrenProfiles: [], mealsByChild: {}, activeChildId: "", updatedAt: serverTimestamp() },
                  { merge: true }
                );
              } else {
                // Usuario real con datos propios
                setChildrenProfiles(rawProfiles);
                setOnboardingCompleted(typeof data.onboardingCompleted === "boolean" ? data.onboardingCompleted : true);
                setMealsByChild(
                  data.mealsByChild && typeof data.mealsByChild === "object"
                    ? data.mealsByChild as Record<string, MealRecord[]>
                    : {}
                );
                setActiveChildId(data.activeChildId || rawProfiles[0]?.id || "");
              }
            } else {
              // Usuario nuevo: inicio limpio, debe pasar onboarding
              setChildrenProfiles([]);
              setMealsByChild({});
              setActiveChildId("");
              setOnboardingCompleted(false);
              void setDoc(
                doc(db, "users", user.uid),
                {
                  caregiverName: user.displayName?.split(" ")[0] || "Usuario",
                  onboardingCompleted: false,
                  childrenProfiles: [],
                  mealsByChild: {},
                  activeChildId: "",
                  createdAt: serverTimestamp(),
                  updatedAt: serverTimestamp(),
                },
                { merge: true }
              );
            }
          } catch {
            // Sin lectura no se muestra un perfil vacío: guardarlo pisaría los datos reales
            setLoadError(true);
          }
        }
      } else {
        restoreDemoSession();
      }
      setAuthChecked(true);
    });

    return () => unsub();
  }, []);

  useEffect(() => {
    if (!ready) return;
    // Solo persistir la demo: un estado vacío no debe pisar la sesión guardada
    if (sessionMode !== "demo") return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          sessionMode,
          caregiverName,
          onboardingCompleted,
          childrenProfiles,
          activeChildId,
          mealsByChild,
        })
      );
    } catch {
      // Ignorar cuota de almacenamiento
    }
  }, [
    ready,
    sessionMode,
    caregiverName,
    onboardingCompleted,
    childrenProfiles,
    activeChildId,
    mealsByChild,
  ]);

  const syncFirebaseUser = async (patch: Record<string, unknown>) => {
    const { db } = getFirebaseClient();
    if (db && firebaseUser) {
      try {
        await setDoc(
          doc(db, "users", firebaseUser.uid),
          { ...patch, updatedAt: serverTimestamp() },
          { merge: true }
        );
      } catch {
        // Persistido localmente
      }
    }
  };

  const continueWithGoogle = async () => {
    const { auth } = getFirebaseClient();
    if (auth && isFirebaseConfigured) {
      await signInWithPopup(auth, new GoogleAuthProvider());
      return;
    }
    setSessionMode("demo");
    setCaregiverName("María");
  };

  const continueWithEmail = async (email: string, pass: string) => {
    const { auth } = getFirebaseClient();
    if (auth && isFirebaseConfigured) {
      try {
        await signInWithEmailAndPassword(auth, email, pass);
      } catch {
        await createUserWithEmailAndPassword(auth, email, pass);
      }
      return;
    }
    const cleanName = email.split("@")[0].trim();
    if (cleanName) {
      setCaregiverName(cleanName.charAt(0).toUpperCase() + cleanName.slice(1));
    }
    setSessionMode("demo");
  };

  const continueAsGuest = () => {
    setSessionMode("demo");
    setOnboardingCompleted(true);
    setCaregiverName("Invitado");
    // Solo el modo invitado recibe datos ficticios
    setChildrenProfiles(DEFAULT_CHILDREN);
    setMealsByChild({ mateo: DEFAULT_MATEO_MEALS });
    setActiveChildId("mateo");
  };

  const logout = async () => {
    const { auth } = getFirebaseClient();
    if (auth && firebaseUser) {
      await signOut(auth);
    }
    window.localStorage.removeItem(STORAGE_KEY);
    setFirebaseUser(null);
    setSessionMode("guest");
    setOnboardingCompleted(false);
    setChildrenProfiles([]);
    setActiveChildId("");
    setMealsByChild({});
  };

  const setActiveChild = (childId: string) => {
    setActiveChildId(childId);
    void syncFirebaseUser({ activeChildId: childId });
  };

  const addChildProfile = (
    child: Omit<ChildProfileItem, "id">,
    setAsActive = true
  ): ChildProfileItem => {
    const normFirst = normalizeFoodKey(child.firstName);
    const normLast = normalizeFoodKey(child.lastName);
    const existing = childrenProfiles.find(
      (c) =>
        normalizeFoodKey(c.firstName) === normFirst &&
        normalizeFoodKey(c.lastName) === normLast
    );
    if (existing) {
      const updated: ChildProfileItem = { ...existing, ...child };
      const next = childrenProfiles.map((c) => (c.id === existing.id ? updated : c));
      const nextActiveId = setAsActive || !activeChildId ? existing.id : activeChildId;
      setChildrenProfiles(next);
      setActiveChildId(nextActiveId);
      void syncFirebaseUser({ childrenProfiles: next, activeChildId: nextActiveId });
      return updated;
    }

    const newItem: ChildProfileItem = {
      ...child,
      id: `child_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    };
    const next = [newItem, ...childrenProfiles];
    // Siempre debe haber un hijo activo: las comidas se guardan bajo su id
    const nextActiveId = setAsActive || !activeChildId ? newItem.id : activeChildId;
    setChildrenProfiles(next);
    setActiveChildId(nextActiveId);
    void syncFirebaseUser({ childrenProfiles: next, activeChildId: nextActiveId });
    return newItem;
  };

  const removeChildProfile = (childId: string) => {
    // Durante el onboarding sí se puede quitar al único hijo recién agregado
    if (childrenProfiles.length <= 1 && onboardingCompleted) return;
    const next = childrenProfiles.filter((c) => c.id !== childId);
    const nextActiveId = activeChildId === childId ? next[0]?.id ?? "" : activeChildId;
    setChildrenProfiles(next);
    setActiveChildId(nextActiveId);
    void syncFirebaseUser({ childrenProfiles: next, activeChildId: nextActiveId });
  };

  const completeOnboarding = () => {
    setOnboardingCompleted(true);
    void syncFirebaseUser({ onboardingCompleted: true, caregiverName });
  };

  const addMealForActiveChild = (meal: MealRecord) => {
    const normalizedMeal: MealRecord = {
      ...meal,
      meal_date: meal.meal_date || new Date().toLocaleDateString("en-CA"),
    };
    setMealsByChild((prev) => {
      const next = {
        ...prev,
        [activeChildId]: [normalizedMeal, ...(prev[activeChildId] || [])],
      };
      void syncFirebaseUser({ mealsByChild: next });
      return next;
    });
  };

  const removeMealForActiveChild = async (mealId: string) => {
    setMealsByChild((prev) => {
      const next = {
        ...prev,
        [activeChildId]: (prev[activeChildId] || []).filter(
          (m) => m.meal_id !== mealId
        ),
      };
      void syncFirebaseUser({ mealsByChild: next });
      return next;
    });
    await deleteMealRemote(mealId);
  };

  const activeChild = useMemo(
    () =>
      childrenProfiles.find((c) => c.id === activeChildId) || childrenProfiles[0] || EMPTY_CHILD,
    [childrenProfiles, activeChildId]
  );

  const activeChildMeals = useMemo(
    () => mealsByChild[activeChild.id] || [],
    [mealsByChild, activeChild.id]
  );

  const todayMeals = useMemo(() => {
    const todayStr = new Date().toLocaleDateString("en-CA");
    return activeChildMeals.filter((m) => !m.meal_date || m.meal_date === todayStr);
  }, [activeChildMeals]);

  const activeChildConflicts = useMemo(
    () => detectChildMealConflicts(todayMeals),
    [todayMeals]
  );

  const dailyGoalMg = getChildDailyGoalMg(activeChild.ageMonths);

  const metrics = useMemo(() => {
    let absorbable = 0;
    let total = 0;
    let hemo = 0;
    let noHemo = 0;
    let vitC = false;

    for (const m of todayMeals) {
      absorbable += Number(m.analysis?.iron_absorbable_mg || 0);
      total += Number(m.analysis?.iron_total_mg || 0);
      if ((m.analysis?.enhancers || []).some((e) => e.type === "vitamin_c")) {
        vitC = true;
      }
      for (const src of m.analysis?.iron_sources || []) {
        if (src.type === "hemo") hemo += Number(src.iron_absorbable_mg || 0);
        else noHemo += Number(src.iron_absorbable_mg || 0);
      }
    }

    const rate = total > 0 ? Math.round((absorbable / total) * 100) : 0;
    return {
      dailyAbsorbableMg: Number(absorbable.toFixed(1)),
      dailyTotalIronMg: Number(total.toFixed(1)),
      dailyAbsorptionPct: rate,
      dailyHemoMg: Number(hemo.toFixed(1)),
      dailyNoHemoMg: Number(noHemo.toFixed(1)),
      hasVitaminCActive: vitC,
    };
  }, [todayMeals]);

  return (
    <AppContext.Provider
      value={{
        ready,
        authChecked,
        sessionMode,
        firebaseUser,
        caregiverName,
        onboardingCompleted,
        childrenProfiles,
        activeChild,
        activeChildMeals,
        todayMeals,
        activeChildConflicts,
        dailyGoalMg,
        ...metrics,
        continueWithGoogle,
        continueWithEmail,
        continueAsGuest,
        logout,
        setActiveChild,
        addChildProfile,
        removeChildProfile,
        completeOnboarding,
        addMealForActiveChild,
        removeMealForActiveChild,
      }}
    >
      {loadError ? (
        <div className="min-h-dvh w-full max-w-[390px] mx-auto bg-light-surface flex flex-col items-center justify-center gap-gutter-md px-page-margin text-center">
          <p className="font-body text-body-lg text-light-on-surface text-pretty">
            No pudimos cargar tus datos. Revisa tu conexión e inténtalo de nuevo.
          </p>
          <Button type="button" onClick={() => window.location.reload()} className="w-full">
            Reintentar
          </Button>
          <Button type="button" variant="destructiveGhost" onClick={() => void logout()} className="w-full">
            Cerrar sesión
          </Button>
        </div>
      ) : authChecked ? (
        children
      ) : (
        // Sin esto, al recargar se ve la app vacía y parece que se cerró la sesión
        <div className="min-h-dvh w-full max-w-[390px] mx-auto bg-light-surface flex items-center justify-center">
          <div className="w-8 h-8 rounded-full border-4 border-light-primary border-t-transparent animate-spin" />
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useAppState(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useAppState debe usarse dentro de AppProvider.");
  }
  return ctx;
}
