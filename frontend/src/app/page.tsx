"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Camera, Utensils, ClipboardList, Sparkles } from "lucide-react";
import { useAppState } from "@/lib/store";
import { isFirebaseConfigured } from "@/lib/firebase";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { IronMeter } from "@/components/ui/IronMeter";
import { ConflictBanner } from "@/components/ui/ConflictBanner";

export default function HomePage() {
  const router = useRouter();
  const {
    ready,
    sessionMode,
    profile,
    meals,
    activeConflicts,
    dailyTargetMg,
    dailyAbsorbableMg,
    enterDemoMode,
    loginWithEmail,
    loginWithGoogle,
    dismissConflict,
  } = useAppState();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const demoAllowed = process.env.NEXT_PUBLIC_DEMO_MODE !== "false";

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setSubmitting(true);
    try {
      await loginWithEmail(email, password, isRegister);
      router.push("/onboarding/profile");
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : "No se pudo iniciar sesión."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setAuthError(null);
    setSubmitting(true);
    try {
      await loginWithGoogle();
      router.push("/onboarding/profile");
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : "No se pudo iniciar sesión con Google."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!ready) {
    return (
      <div className="py-12 text-center text-muted text-[15px]">
        Cargando IronCoach...
      </div>
    );
  }

  if (sessionMode === "guest") {
    return (
      <section data-enter className="space-y-6">
        <div className="space-y-3 pt-2">
          <p className="text-[13px] font-medium text-action">
            DevFest Lima 2026 · Niños de 6 a 35 meses
          </p>
          <h1 className="text-[28px] font-bold text-ink">
            Maximiza el hierro que absorbe tu bebé en cada plato
          </h1>
          <p className="text-[16px] text-muted">
            Toma una foto a la comida, evita combinaciones con lácteos o té que bloquean el hierro y planifica con alimentos peruanos económicos.
          </p>
        </div>

        {demoAllowed && (
          <Card variant="elevated" className="space-y-3">
            <div className="space-y-1">
              <p className="text-[15px] font-semibold text-ink">
                Acceso rápido de demostración
              </p>
              <p className="text-[14px] text-muted">
                Explora el perfil de María y Juanito (18 meses) con el motor nutricional determinístico activo.
              </p>
            </div>
            <Button
              type="button"
              variant="primary"
              onClick={() => enterDemoMode()}
            >
              <Sparkles className="w-5 h-5" aria-hidden="true" />
              <span>Entrar en modo demo (María y Juanito)</span>
            </Button>
          </Card>
        )}

        <Card className="space-y-4">
          <div>
            <h2 className="text-[18px] font-semibold text-ink">
              {isRegister ? "Crear cuenta familiar" : "Ingresar con correo"}
            </h2>
            {!isFirebaseConfigured && (
              <p className="text-[13px] text-muted mt-1">
                Completa las variables NEXT_PUBLIC_FIREBASE_* en .env para activar Firebase Auth real.
              </p>
            )}
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-3">
            <div>
              <label
                htmlFor="login-email"
                className="block text-[14px] font-medium text-ink mb-1"
              >
                Correo electrónico
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="maria@ejemplo.com"
                className="field-input"
              />
            </div>

            <div>
              <label
                htmlFor="login-pass"
                className="block text-[14px] font-medium text-ink mb-1"
              >
                Contraseña
              </label>
              <input
                id="login-pass"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className="field-input"
              />
            </div>

            {authError && (
              <p className="text-[14px] text-danger">{authError}</p>
            )}

            <Button
              type="submit"
              variant={demoAllowed ? "secondary" : "primary"}
              disabled={submitting || !isFirebaseConfigured}
            >
              <span>
                {submitting
                  ? "Procesando..."
                  : isRegister
                  ? "Crear cuenta"
                  : "Iniciar sesión"}
              </span>
            </Button>

            <Button
              type="button"
              variant="secondary"
              disabled={submitting || !isFirebaseConfigured}
              onClick={() => void handleGoogleLogin()}
            >
              <span>Continuar con Google</span>
            </Button>
          </form>

          <button
            type="button"
            onClick={() => setIsRegister((prev) => !prev)}
            className="text-[14px] text-action underline underline-offset-4 min-h-[44px]"
          >
            {isRegister
              ? "Ya tengo cuenta, iniciar sesión"
              : "¿Primera vez? Registra tu cuenta"}
          </button>
        </Card>
      </section>
    );
  }

  return (
    <section data-enter className="space-y-6">
      <div className="space-y-1">
        <p className="text-[14px] text-muted">
          Hola, {profile.caregiverName} 👋
        </p>
        <h1 className="text-[24px] font-bold text-ink">
          Hierro de {profile.childName} ({profile.ageMonths} meses)
        </h1>
      </div>

      <IronMeter
        value={dailyAbsorbableMg}
        target={dailyTargetMg}
        label="Hierro absorbible de hoy"
      />

      {activeConflicts.length > 0 && (
        <div className="space-y-3">
          {activeConflicts.map((conflict) => {
            const cId = conflict.id || conflict.mensaje;
            return (
              <ConflictBanner
                key={cId}
                conflict={conflict}
                onDismiss={() => dismissConflict(cId)}
              />
            );
          })}
        </div>
      )}

      <div className="space-y-3">
        <Link href="/capture" className="btn-primary w-full">
          <Camera className="w-5 h-5" aria-hidden="true" />
          <span>Registrar comida</span>
        </Link>

        <Link href="/recipes" className="btn-secondary w-full">
          <Utensils className="w-5 h-5" aria-hidden="true" />
          <span>Ver recetas sugeridas</span>
        </Link>
      </div>

      <Card className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[16px] font-semibold text-ink">
            Comidas de hoy ({meals.length})
          </h2>
          <Link
            href="/history"
            className="text-[14px] font-medium text-action inline-flex items-center gap-1 min-h-[44px]"
          >
            <ClipboardList className="w-4 h-4" aria-hidden="true" />
            <span>Ver historial</span>
          </Link>
        </div>

        {meals.length === 0 ? (
          <p className="text-[14px] text-muted">
            Aún no registras comidas hoy. Toma una foto del plato o usa un ejemplo de demo en Registrar comida.
          </p>
        ) : (
          <div className="space-y-2">
            {meals.map((meal) => (
              <Link
                key={meal.meal_id}
                href={`/result?id=${encodeURIComponent(meal.meal_id)}`}
                className="block rounded-md bg-white border border-[rgba(26,31,28,0.1)] px-4 py-3 hover:border-action transition-colors"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[15px] font-medium text-ink capitalize">
                      {meal.meal_type} · {meal.meal_time}
                    </p>
                    <p className="text-[13px] text-muted truncate max-w-[230px]">
                      {meal.foods.map((f) => f.name).join(", ")}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-mono-num text-[15px] font-bold text-action block">
                      {meal.analysis.iron_absorbable_mg.toFixed(2)} mg
                    </span>
                    <span className="text-[13px] text-muted">
                      Score {meal.score}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </Card>

      <div className="text-center">
        <Link
          href="/onboarding/profile"
          className="text-[14px] text-muted underline underline-offset-4 inline-flex items-center min-h-[44px]"
        >
          Actualizar perfil, cocina o inventario del refri
        </Link>
      </div>
    </section>
  );
}
