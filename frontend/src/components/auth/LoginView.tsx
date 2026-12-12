"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAppState } from "@/lib/store";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
    <div className="min-h-dvh w-full max-w-[390px] mx-auto bg-background flex flex-col justify-center px-page-margin py-gutter-xl gap-section animate-enter">
      {/* Brand Hero */}
      <header className="flex flex-col items-center text-center gap-gutter-md">
        <div className="size-[64px] rounded-lg bg-primary flex items-center justify-center shadow-[0_4px_16px_rgba(200,30,30,0.22)]">
          <MaterialIcon
            name="favorite"
            filled
            className="text-[32px] text-primary-foreground"
          />
        </div>
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-primary tracking-wide">
            IronCoach
          </span>
          <h1 className="font-headline text-headline-lg text-foreground text-balance">
            Iniciar sesión o registrarse
          </h1>
          <p className="font-body text-body-lg text-light-outline text-pretty max-w-[300px]">
            Aprovecha mejor el hierro de cada comida
          </p>
        </div>
      </header>

      {/* Auth Only: Pill Outline Buttons */}
      <main className="flex flex-col gap-gutter-md" aria-label="Opciones de acceso">
        <Button
          type="button"
          variant="outline"
          onClick={() => void handleGoogle()}
          disabled={submitting}
          className="w-full min-h-[48px] px-gutter-xl py-gutter-md rounded-full bg-card font-label text-label-lg shadow-[0_4px_16px_rgba(28,25,23,0.05)] gap-gutter-md hover:bg-secondary active:scale-95"
        >
          <svg
            className="size-[20px] shrink-0"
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
        </Button>

        <Button
          type="button"
          variant="outline"
          onClick={() => setShowEmailForm((prev) => !prev)}
          aria-expanded={showEmailForm}
          className="w-full min-h-[48px] px-gutter-xl py-gutter-md rounded-full bg-card font-label text-label-lg shadow-[0_4px_16px_rgba(28,25,23,0.05)] gap-gutter-md hover:bg-secondary active:scale-95"
        >
          <MaterialIcon
            name="mail"
            className="text-[20px] text-muted-foreground shrink-0"
          />
          <span>Continuar con correo electrónico</span>
        </Button>

        {showEmailForm && (
          <Card className="rounded-lg shadow-[0_4px_16px_rgba(28,25,23,0.05)] animate-enter">
            <CardContent className="p-gutter-lg">
              <form
                onSubmit={handleEmailSubmit}
                className="flex flex-col gap-gutter-md"
              >
                <div className="flex flex-col gap-gutter-xs">
                  <Label
                    htmlFor="login-email"
                    className="font-label text-label-md text-foreground"
                  >
                    Correo electrónico
                  </Label>
                  <Input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="maria@correo.com"
                    inputMode="email"
                    className="min-h-[48px] px-gutter-lg rounded-md bg-background font-body text-body-md"
                  />
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <Label
                    htmlFor="login-password"
                    className="font-label text-label-md text-foreground"
                  >
                    Contraseña
                  </Label>
                  <Input
                    id="login-password"
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="min-h-[48px] px-gutter-lg rounded-md bg-background font-body text-body-md"
                  />
                </div>

                {error && (
                  <p className="font-body text-body-md text-destructive">
                    {error}
                  </p>
                )}

                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[48px] rounded-full font-label text-label-lg active:scale-95"
                >
                  {submitting ? "Ingresando..." : "Continuar"}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {error && !showEmailForm && (
          <p className="font-body text-body-md text-destructive text-center">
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
