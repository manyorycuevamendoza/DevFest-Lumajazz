"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAppState } from "@/lib/store";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

export function LoginView() {
  const router = useRouter();
  const { onboardingCompleted, continueWithGoogle, continueWithEmail } =
    useAppState();

  const [showEmailForm, setShowEmailForm] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const navigateAfterAuth = () => {
    router.push(onboardingCompleted ? "/" : "/onboarding");
  };

  const handleGoogle = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await continueWithGoogle();
      navigateAfterAuth();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No pudimos continuar con Google."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await continueWithEmail(email, password);
      navigateAfterAuth();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Revisa tu correo y contraseña."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh w-full max-w-[390px] mx-auto bg-light-surface flex flex-col justify-center px-page-margin py-gutter-xl gap-section animate-enter">
      {/* Brand Hero */}
      <header className="flex flex-col items-center text-center gap-gutter-md">
        <div className="w-[64px] h-[64px] rounded-lg bg-light-primary flex items-center justify-center shadow-[0_4px_16px_rgba(200,30,30,0.22)]">
          <MaterialIcon
            name="favorite"
            filled
            className="text-[32px] text-light-on-primary"
          />
        </div>
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-primary tracking-wide">
            IronCoach
          </span>
          <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
            Iniciar sesión o registrarse
          </h1>
          <p className="font-body text-body-lg text-light-outline text-pretty max-w-[300px]">
            Aprovecha mejor el hierro de cada comida
          </p>
        </div>
      </header>

      {/* Auth Only: Pill Outline Buttons */}
      <main className="flex flex-col gap-gutter-md" aria-label="Opciones de acceso">
        <button
          type="button"
          onClick={() => void handleGoogle()}
          disabled={submitting}
          className="w-full inline-flex items-center justify-center gap-gutter-md min-h-[48px] px-gutter-xl py-gutter-md rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-lg shadow-[0_4px_16px_rgba(28,25,23,0.05)] transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-high active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
        >
          <svg
            className="w-[20px] h-[20px] shrink-0"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
          <span>Continuar con Google</span>
        </button>

        <button
          type="button"
          onClick={() => setShowEmailForm((prev) => !prev)}
          aria-expanded={showEmailForm}
          className="w-full inline-flex items-center justify-center gap-gutter-md min-h-[48px] px-gutter-xl py-gutter-md rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-lg shadow-[0_4px_16px_rgba(28,25,23,0.05)] transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-high active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
        >
          <MaterialIcon
            name="mail"
            className="text-[20px] text-light-on-surface-variant shrink-0"
          />
          <span>Continuar con correo electrónico</span>
        </button>

        {showEmailForm && (
          <form
            onSubmit={handleEmailSubmit}
            className="bg-light-surface-container-lowest rounded-lg p-gutter-lg border border-light-outline-variant shadow-[0_4px_16px_rgba(28,25,23,0.05)] flex flex-col gap-gutter-md animate-enter"
          >
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                Correo electrónico
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="maria@correo.com"
                inputMode="email"
                className="w-full min-h-[48px] px-gutter-lg rounded-md bg-light-surface border border-light-outline-variant text-light-on-surface font-body text-body-md placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                Contraseña
              </span>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full min-h-[48px] px-gutter-lg rounded-md bg-light-surface border border-light-outline-variant text-light-on-surface font-body text-body-md placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
              />
            </label>

            {error && (
              <p className="font-body text-body-md text-light-error">{error}</p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center min-h-[48px] rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change active:scale-95"
            >
              <span>{submitting ? "Ingresando..." : "Continuar"}</span>
            </button>
          </form>
        )}

        {error && !showEmailForm && (
          <p className="font-body text-body-md text-light-error text-center">
            {error}
          </p>
        )}
      </main>

      <footer className="text-center">
        <p className="font-body text-label-sm text-light-outline text-pretty">
          Estimaciones orientativas basadas en la Tabla Peruana de Alimentos (INS). No sustituye indicación médica.
        </p>
      </footer>
    </div>
  );
}
