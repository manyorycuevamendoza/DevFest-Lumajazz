"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { getFirebaseClient, isFirebaseConfigured } from "./firebase";
import { deleteMealRemote, type ConflictItem, type MealRecord } from "./api";

export interface ChildProfile {
  caregiverName: string;
  childName: string;
  ageMonths: number;
  weightKg: number;
  hasSupplement: boolean;
}

export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  category: string;
  confidence?: number;
  isInhibitor?: boolean;
}

interface AppContextValue {
  ready: boolean;
  sessionMode: "guest" | "demo" | "firebase";
  firebaseUser: User | null;
  profile: ChildProfile;
  appliances: string[];
  inventory: InventoryItem[];
  meals: MealRecord[];
  activeConflicts: ConflictItem[];
  dismissedConflictIds: string[];
  onboardingCompleted: boolean;
  dailyTargetMg: number;
  dailyAbsorbableMg: number;
  enterDemoMode: () => void;
  loginWithEmail: (email: string, pass: string, register?: boolean) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  saveProfile: (next: ChildProfile) => Promise<void>;
  saveAppliances: (next: string[]) => Promise<void>;
  saveInventory: (next: InventoryItem[]) => Promise<void>;
  completeOnboarding: () => Promise<void>;
  addMealRecord: (meal: MealRecord) => void;
  removeMealRecord: (mealId: string) => Promise<void>;
  dismissConflict: (conflictId: string) => void;
}

const DEFAULT_PROFILE: ChildProfile = {
  caregiverName: "María",
  childName: "Juanito",
  ageMonths: 18,
  weightKg: 10.8,
  hasSupplement: true,
};

const STORAGE_KEY = "ironcoach_state_v1";

const AppContext = createContext<AppContextValue | null>(null);

function computeConflictsClient(meals: MealRecord[]): ConflictItem[] {
  const merged: ConflictItem[] = [];
  const seen = new Set<string>();
  for (const meal of meals) {
    for (const c of meal.conflicts || []) {
      const key = c.id || `${c.tipo}:${c.mensaje}`;
      if (!seen.has(key)) {
        seen.add(key);
        merged.push({ ...c, id: key });
      }
    }
  }
  return merged;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [sessionMode, setSessionMode] = useState<"guest" | "demo" | "firebase">("guest");
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<ChildProfile>(DEFAULT_PROFILE);
  const [appliances, setAppliances] = useState<string[]>(["cocina", "refri", "sarten"]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [meals, setMeals] = useState<MealRecord[]>([]);
  const [dismissedConflictIds, setDismissedConflictIds] = useState<string[]>([]);
  const [onboardingCompleted, setOnboardingCompleted] = useState(false);

  // Hidratar estado local al montar
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.sessionMode === "demo") setSessionMode("demo");
        if (parsed.profile) setProfile(parsed.profile);
        if (Array.isArray(parsed.appliances)) setAppliances(parsed.appliances);
        if (Array.isArray(parsed.inventory)) setInventory(parsed.inventory);
        if (Array.isArray(parsed.meals)) setMeals(parsed.meals);
        if (Array.isArray(parsed.dismissedConflictIds)) {
          setDismissedConflictIds(parsed.dismissedConflictIds);
        }
        if (typeof parsed.onboardingCompleted === "boolean") {
          setOnboardingCompleted(parsed.onboardingCompleted);
        }
      }
    } catch {
      // Ignorar localStorage corrupto
    }

    const { auth, db } = getFirebaseClient();
    if (!auth || !isFirebaseConfigured) {
      setReady(true);
      return;
    }

    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        setSessionMode("firebase");
        if (db) {
          try {
            const snap = await getDoc(doc(db, "users", user.uid));
            if (snap.exists()) {
              const data = snap.data();
              setProfile({
                caregiverName: data.caregiverName || user.displayName || "Cuidador",
                childName: data.childName || "Mi bebé",
                ageMonths: Number(data.ageMonths || 18),
                weightKg: Number(data.weightKg || 10.5),
                hasSupplement: Boolean(data.hasSupplement),
              });
              if (Array.isArray(data.appliances)) setAppliances(data.appliances);
              if (typeof data.onboardingCompleted === "boolean") {
                setOnboardingCompleted(data.onboardingCompleted);
              }
            }
          } catch {
            // Firestore offline: mantener estado local
          }
        }
      }
      setReady(true);
    });

    return () => unsub();
  }, []);

  // Persistir estado local en cada cambio
  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          sessionMode,
          profile,
          appliances,
          inventory,
          meals,
          dismissedConflictIds,
          onboardingCompleted,
        })
      );
    } catch {
      // Ignorar cuota de almacenamiento
    }
  }, [
    ready,
    sessionMode,
    profile,
    appliances,
    inventory,
    meals,
    dismissedConflictIds,
    onboardingCompleted,
  ]);

  const enterDemoMode = () => {
    setSessionMode("demo");
    setProfile(DEFAULT_PROFILE);
    setAppliances(["cocina", "refri", "sarten", "licuadora", "olla_presion"]);
    setOnboardingCompleted(true);
  };

  const loginWithEmail = async (email: string, pass: string, register = false) => {
    const { auth } = getFirebaseClient();
    if (!auth) {
      throw new Error("Firebase Auth aún no tiene credenciales configuradas en .env.");
    }
    if (register) {
      await createUserWithEmailAndPassword(auth, email, pass);
    } else {
      await signInWithEmailAndPassword(auth, email, pass);
    }
    setSessionMode("firebase");
  };

  const loginWithGoogle = async () => {
    const { auth } = getFirebaseClient();
    if (!auth) {
      throw new Error("Firebase Auth aún no tiene credenciales configuradas en .env.");
    }
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
    setSessionMode("firebase");
  };

  const logout = async () => {
    const { auth } = getFirebaseClient();
    if (auth && firebaseUser) {
      await signOut(auth);
    }
    setFirebaseUser(null);
    setSessionMode("guest");
    setMeals([]);
    setDismissedConflictIds([]);
  };

  const syncUserDoc = async (patch: Record<string, unknown>) => {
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

  const saveProfile = async (next: ChildProfile) => {
    setProfile(next);
    await syncUserDoc({
      caregiverName: next.caregiverName,
      childName: next.childName,
      ageMonths: next.ageMonths,
      weightKg: next.weightKg,
      hasSupplement: next.hasSupplement,
    });
  };

  const saveAppliances = async (next: string[]) => {
    setAppliances(next);
    await syncUserDoc({ appliances: next });
  };

  const saveInventory = async (next: InventoryItem[]) => {
    setInventory(next);
  };

  const completeOnboarding = async () => {
    setOnboardingCompleted(true);
    await syncUserDoc({ onboardingCompleted: true });
  };

  const addMealRecord = (meal: MealRecord) => {
    setMeals((prev) => [...prev, meal]);
  };

  const removeMealRecord = async (mealId: string) => {
    setMeals((prev) => prev.filter((m) => m.meal_id !== mealId));
    try {
      await deleteMealRemote(mealId);
    } catch {
      // Ignorar si estaba solo en caché local
    }
  };

  const dismissConflict = (conflictId: string) => {
    setDismissedConflictIds((prev) => [...prev, conflictId]);
  };

  const dailyTargetMg = profile.ageMonths <= 12 ? 2.0 : 1.5;

  const dailyAbsorbableMg = useMemo(
    () =>
      Number(
        meals
          .reduce((acc, m) => acc + Number(m.analysis?.iron_absorbable_mg || 0), 0)
          .toFixed(2)
      ),
    [meals]
  );

  const activeConflicts = useMemo(() => {
    const all = computeConflictsClient(meals);
    return all.filter((c) => !dismissedConflictIds.includes(c.id || c.mensaje));
  }, [meals, dismissedConflictIds]);

  return (
    <AppContext.Provider
      value={{
        ready,
        sessionMode,
        firebaseUser,
        profile,
        appliances,
        inventory,
        meals,
        activeConflicts,
        dismissedConflictIds,
        onboardingCompleted,
        dailyTargetMg,
        dailyAbsorbableMg,
        enterDemoMode,
        loginWithEmail,
        loginWithGoogle,
        logout,
        saveProfile,
        saveAppliances,
        saveInventory,
        completeOnboarding,
        addMealRecord,
        removeMealRecord,
        dismissConflict,
      }}
    >
      {children}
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
