"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, AlertTriangle, Lightbulb, ArrowRight } from "lucide-react";
import type { MealRecord } from "@/lib/api";
import { Card } from "@/components/ui/Card";
import { ConflictBanner } from "@/components/ui/ConflictBanner";

interface MealResultProps {
  meal: MealRecord;
}

export function MealResult({ meal }: MealResultProps) {
  const { analysis, score } = meal;
  const absorptionPct = Math.round((analysis.absorption_rate || 0) * 100);
  const coverageWidth = Math.min(Math.round(analysis.daily_coverage_pct || 0), 100);

  let scoreTone = "text-ok";
  if (score < 50) scoreTone = "text-danger";
  else if (score < 80) scoreTone = "text-warn";

  return (
    <div className="space-y-6">
      <Card variant="elevated" className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[13px] font-medium text-muted">
              {meal.meal_type} · {meal.meal_time}
            </p>
            <h2 className="text-[20px] font-bold text-ink mt-0.5">
              Resultado nutricional
            </h2>
          </div>
          <div className="text-right">
            <span className="text-[13px] text-muted block">Score</span>
            <span className={`font-mono-num text-[24px] font-bold ${scoreTone}`}>
              {score}/100
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[rgba(26,31,28,0.12)]">
          <div>
            <span className="text-[13px] text-muted block">Hierro total</span>
            <span className="font-mono-num text-[22px] font-bold text-ink">
              {analysis.iron_total_mg.toFixed(2)} mg
            </span>
          </div>
          <div>
            <span className="text-[13px] text-muted block">
              Hierro absorbible ({absorptionPct}%)
            </span>
            <span className="font-mono-num text-[22px] font-bold text-action">
              {analysis.iron_absorbable_mg.toFixed(2)} mg
            </span>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-[13px] text-muted">
            <span>Cobertura del requerimiento diario</span>
            <span className="font-mono-num font-semibold text-ink">
              {analysis.daily_coverage_pct}% de {analysis.daily_target_mg} mg
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-g-alt overflow-hidden">
            <div
              className="h-full rounded-full bg-action transition-all duration-500"
              style={{ width: `${coverageWidth}%` }}
            />
          </div>
        </div>

        <div className="pt-3 border-t border-[rgba(26,31,28,0.12)] space-y-2.5">
          <div>
            <p className="text-[14px] font-semibold text-ink flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-ok" aria-hidden="true" />
              <span>Potenciadores</span>
            </p>
            {analysis.enhancers.length > 0 ? (
              <ul className="mt-1 space-y-1 text-[14px] text-ink">
                {analysis.enhancers.map((e, i) => (
                  <li key={`${e.type}_${i}`}>
                    {e.source} — {e.effect}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[14px] text-muted mt-1">
                Sin potenciadores de vitamina C en esta comida.
              </p>
            )}
          </div>

          <div>
            <p className="text-[14px] font-semibold text-ink flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-warn" aria-hidden="true" />
              <span>Inhibidores detectados</span>
            </p>
            {analysis.inhibitors.length > 0 ? (
              <ul className="mt-1 space-y-1 text-[14px] text-ink">
                {analysis.inhibitors.map((inh, i) => (
                  <li key={`${inh.type}_${i}`}>
                    {inh.source} — {inh.effect}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[14px] text-muted mt-1">
                Ninguno en esta comida.
              </p>
            )}
          </div>
        </div>

        <div className="pt-3 border-t border-[rgba(26,31,28,0.12)] space-y-1.5">
          <p className="text-[14px] font-semibold text-ink flex items-center gap-1.5">
            <Lightbulb className="w-4 h-4 text-action" aria-hidden="true" />
            <span>Recomendaciones</span>
          </p>
          <ul className="space-y-1 text-[14px] text-ink">
            {analysis.recommendations.map((rec, idx) => (
              <li key={idx}>• {rec}</li>
            ))}
          </ul>
          <p className="text-[13px] text-muted pt-1">
            Costo referencial estimado:{" "}
            <span className="font-mono-num font-semibold text-ink">
              S/. {analysis.estimated_cost_soles.toFixed(2)}
            </span>
          </p>
        </div>
      </Card>

      {meal.conflicts && meal.conflicts.length > 0 && (
        <div className="space-y-3">
          {meal.conflicts.map((conflict, idx) => (
            <ConflictBanner key={conflict.id || idx} conflict={conflict} />
          ))}
        </div>
      )}

      {analysis.iron_sources.length > 0 && (
        <Card className="space-y-2.5">
          <h3 className="text-[15px] font-semibold text-ink">
            Desglose por alimento
          </h3>
          {analysis.iron_sources.map((src, idx) => (
            <div
              key={`${src.food}_${idx}`}
              className="flex items-center justify-between text-[14px] py-1.5 border-b last:border-b-0 border-[rgba(26,31,28,0.08)]"
            >
              <span className="text-ink">
                {src.emoji || "🍽️"} {src.food} ({src.quantity} {src.unit})
              </span>
              <span className="font-mono-num text-ink font-medium">
                {src.iron_absorbable_mg.toFixed(2)} mg abs.
              </span>
            </div>
          ))}
        </Card>
      )}

      <div className="space-y-3">
        <Link href="/capture" className="btn-primary w-full">
          <span>Registrar otra comida</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
        <Link href="/" className="btn-secondary w-full">
          <span>Volver al dashboard</span>
        </Link>
      </div>
    </div>
  );
}
