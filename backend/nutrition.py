"""Motor nutricional determinístico de IronCoach.

Calcula hierro total y hierro absorbible real considerando biodisponibilidad
(hemo vs. no hemo, potenciadores, inhibidores) y detecta conflictos de horarios.
Ningún cálculo nutricional depende de respuestas generativas de IA.
"""

from __future__ import annotations

import json
import unicodedata
from datetime import datetime
from pathlib import Path
from typing import Any, Optional

DATA_PATH = Path(__file__).parent / "foods_pe.json"


def normalize_text(value: str) -> str:
    """Convierte texto a minúsculas sin tildes para búsqueda tolerante."""
    cleaned = value.strip().lower()
    decomposed = unicodedata.normalize("NFKD", cleaned)
    return "".join(ch for ch in decomposed if not unicodedata.combining(ch))


def get_daily_iron_target(age_months: int) -> dict[str, float]:
    """Retorna el requerimiento diario según NTS N° 213-MINSA y guía OMS."""
    if age_months <= 12:
        return {
            "iron_required_mg": 11.0,
            "iron_absorbable_target_mg": 2.0,
        }
    return {
        "iron_required_mg": 7.0,
        "iron_absorbable_target_mg": 1.5,
    }


class FoodDatabase:
    """Catálogo en memoria basado en la Tabla Peruana de Composición de Alimentos (INS)."""

    def __init__(self, data_path: Path = DATA_PATH) -> None:
        raw = json.loads(data_path.read_text(encoding="utf-8"))
        self.foods: list[dict[str, Any]] = raw.get("foods", [])
        self.recipes: list[dict[str, Any]] = raw.get("recipes", [])
        self._by_id: dict[str, dict[str, Any]] = {}
        self._lookup: dict[str, dict[str, Any]] = {}

        for food in self.foods:
            self._by_id[food["id"]] = food
            self._lookup[normalize_text(food["id"])] = food
            self._lookup[normalize_text(food["name"])] = food
            for alias in food.get("aliases", []):
                self._lookup[normalize_text(alias)] = food

    def get_by_id(self, food_id: str) -> Optional[dict[str, Any]]:
        return self._by_id.get(food_id)

    def get_food(self, name: str) -> dict[str, Any]:
        """Busca un alimento por nombre o alias; retorna fallback neutro si no existe."""
        key = normalize_text(name)
        if key in self._lookup:
            return self._lookup[key]

        for alias_key, food in self._lookup.items():
            if len(alias_key) >= 4 and (alias_key in key or key in alias_key):
                return food

        return {
            "id": "custom_" + key.replace(" ", "_")[:24],
            "name": name.strip() or "Alimento",
            "aliases": [],
            "category": "otro",
            "iron_mg_100g": 0.4,
            "iron_type": "no_hemo",
            "base_absorption": 0.05,
            "vitamin_c_mg_100g": 0.0,
            "calcium_mg_100g": 0.0,
            "has_tannins": False,
            "has_phytates": False,
            "has_oxalates": False,
            "has_animal_protein": False,
            "is_liquid": False,
            "default_portion": 100,
            "unit": "g",
            "price_soles_100g": 1.0,
            "emoji": "🍽️",
        }

    def canonical_name(self, name: str) -> str:
        food = self.get_food(name)
        if food["id"].startswith("custom_"):
            return name.strip()
        return food["name"]


def _extract_quantity(food_item: dict[str, Any], catalog_food: dict[str, Any]) -> float:
    for field in ("quantity_grams", "quantity_ml", "quantity"):
        val = food_item.get(field)
        if val is not None:
            try:
                return max(float(val), 0.0)
            except (TypeError, ValueError):
                pass
    return float(catalog_food.get("default_portion", 100))


def _parse_timestamp(raw_ts: Any) -> datetime:
    if isinstance(raw_ts, datetime):
        return raw_ts.replace(tzinfo=None)
    if isinstance(raw_ts, str):
        text = raw_ts.strip()
        if len(text) == 5 and ":" in text:
            today = datetime.now().date().isoformat()
            return datetime.fromisoformat(f"{today}T{text}:00")
        return datetime.fromisoformat(text.replace("Z", "+00:00")).replace(tzinfo=None)
    return datetime.now()


class NutritionCalculator:
    """Motor de cálculos determinísticos de hierro y biodisponibilidad."""

    def __init__(self, food_database: Optional[FoodDatabase] = None) -> None:
        self.db = food_database or FoodDatabase()

    def calculate_food_absorbable(
        self,
        food: dict[str, Any],
        quantity: float,
        enhancers: list[dict[str, Any]],
        inhibitors: list[dict[str, Any]],
    ) -> dict[str, float]:
        iron_total = (float(food["iron_mg_100g"]) * quantity) / 100.0
        base_rate = float(food["base_absorption"])
        enhanced_rate = base_rate

        has_vit_c = any(e["type"] == "vitamin_c" for e in enhancers)
        has_animal_protein = any(e["type"] == "animal_protein" for e in enhancers)

        # Potenciadores solo multiplican la absorción de hierro no hemo
        if food["iron_type"] == "no_hemo":
            if has_vit_c:
                enhanced_rate = min(enhanced_rate * 3.0, 0.20)
            elif has_animal_protein:
                enhanced_rate = min(enhanced_rate * 1.5, 0.15)

        final_rate = enhanced_rate
        baseline_rate = base_rate

        # Inhibidores aplican sobre la comida completa
        inhibitor_factor = 1.0
        seen_inhibitors: set[str] = set()
        for inh in inhibitors:
            inh_type = inh["type"]
            if inh_type in seen_inhibitors:
                continue
            seen_inhibitors.add(inh_type)
            if inh_type == "calcium":
                inhibitor_factor *= 0.50
            elif inh_type == "tannins":
                inhibitor_factor *= 0.40
            elif inh_type == "phytates":
                inhibitor_factor *= 0.60
            elif inh_type == "oxalates":
                inhibitor_factor *= 0.70

        final_rate *= inhibitor_factor
        baseline_rate *= inhibitor_factor

        return {
            "iron_total_mg": iron_total,
            "iron_absorbable_mg": iron_total * final_rate,
            "baseline_absorbable_mg": iron_total * baseline_rate,
            "effective_rate": final_rate,
        }

    def analyze_meal(
        self,
        meal_data: dict[str, Any],
        age_months: int = 18,
    ) -> dict[str, Any]:
        raw_foods = meal_data.get("foods", [])
        resolved_items: list[tuple[dict[str, Any], dict[str, Any], float]] = []

        enhancers: list[dict[str, Any]] = []
        inhibitors: list[dict[str, Any]] = []
        enhancer_keys: set[tuple[str, str]] = set()
        inhibitor_keys: set[tuple[str, str]] = set()

        for item in raw_foods:
            catalog_food = (
                self.db.get_by_id(item["food_id"])
                if item.get("food_id")
                else None
            ) or self.db.get_food(item.get("name", ""))
            qty = _extract_quantity(item, catalog_food)
            resolved_items.append((item, catalog_food, qty))

            if catalog_food.get("vitamin_c_mg_100g", 0) >= 20 and qty > 0:
                key = ("vitamin_c", catalog_food["name"])
                if key not in enhancer_keys:
                    enhancer_keys.add(key)
                    enhancers.append(
                        {
                            "type": "vitamin_c",
                            "source": catalog_food["name"],
                            "effect": "Multiplica hasta 3x la absorción del hierro vegetal",
                        }
                    )

            if catalog_food.get("has_animal_protein") and qty > 0:
                key = ("animal_protein", catalog_food["name"])
                if key not in enhancer_keys:
                    enhancer_keys.add(key)
                    enhancers.append(
                        {
                            "type": "animal_protein",
                            "source": catalog_food["name"],
                            "effect": "Factor MFP: mejora la absorción del hierro vegetal (+50%)",
                        }
                    )

            if catalog_food.get("calcium_mg_100g", 0) >= 100 and qty > 0:
                key = ("calcium", catalog_food["name"])
                if key not in inhibitor_keys:
                    inhibitor_keys.add(key)
                    inhibitors.append(
                        {
                            "type": "calcium",
                            "source": catalog_food["name"],
                            "effect": "El calcio reduce la absorción del hierro en ~50%",
                        }
                    )

            if catalog_food.get("has_tannins") and qty > 0:
                key = ("tannins", catalog_food["name"])
                if key not in inhibitor_keys:
                    inhibitor_keys.add(key)
                    inhibitors.append(
                        {
                            "type": "tannins",
                            "source": catalog_food["name"],
                            "effect": "Los taninos reducen la absorción del hierro en ~60%",
                        }
                    )

            if catalog_food.get("has_phytates") and qty > 0:
                key = ("phytates", catalog_food["name"])
                if key not in inhibitor_keys:
                    inhibitor_keys.add(key)
                    inhibitors.append(
                        {
                            "type": "phytates",
                            "source": catalog_food["name"],
                            "effect": "Los fitatos reducen la absorción del hierro no hemo (~40%)",
                        }
                    )

            if catalog_food.get("has_oxalates") and qty > 0:
                key = ("oxalates", catalog_food["name"])
                if key not in inhibitor_keys:
                    inhibitor_keys.add(key)
                    inhibitors.append(
                        {
                            "type": "oxalates",
                            "source": catalog_food["name"],
                            "effect": "Los oxalatos reducen la absorción de la espinaca cruda (~30%)",
                        }
                    )

        iron_total = 0.0
        iron_absorbable = 0.0
        baseline_absorbable = 0.0
        estimated_cost = 0.0
        iron_sources: list[dict[str, Any]] = []

        for _, catalog_food, qty in resolved_items:
            metrics = self.calculate_food_absorbable(
                catalog_food, qty, enhancers, inhibitors
            )
            iron_total += metrics["iron_total_mg"]
            iron_absorbable += metrics["iron_absorbable_mg"]
            baseline_absorbable += metrics["baseline_absorbable_mg"]
            estimated_cost += (float(catalog_food.get("price_soles_100g", 0.5)) * qty) / 100.0

            if metrics["iron_total_mg"] > 0:
                iron_sources.append(
                    {
                        "food": catalog_food["name"],
                        "emoji": catalog_food.get("emoji", "🍽️"),
                        "quantity": round(qty, 1),
                        "unit": catalog_food.get("unit", "g"),
                        "iron_mg": round(metrics["iron_total_mg"], 2),
                        "iron_absorbable_mg": round(metrics["iron_absorbable_mg"], 2),
                        "type": catalog_food["iron_type"],
                    }
                )

        target_info = get_daily_iron_target(age_months)
        daily_target = target_info["iron_absorbable_target_mg"]
        absorption_rate = round(iron_absorbable / iron_total, 3) if iron_total > 0 else 0.0
        coverage_pct = round((iron_absorbable / daily_target) * 100, 1) if daily_target > 0 else 0.0
        enhancer_gain = round(max(iron_absorbable - baseline_absorbable, 0.0), 2)

        score = self._calculate_score(
            iron_absorbable=iron_absorbable,
            daily_target=daily_target,
            enhancers=enhancers,
            inhibitors=inhibitors,
        )
        recommendations = self._generate_recommendations(
            iron_total=iron_total,
            iron_absorbable=iron_absorbable,
            enhancers=enhancers,
            inhibitors=inhibitors,
            enhancer_gain=enhancer_gain,
        )

        return {
            "iron_total_mg": round(iron_total, 2),
            "iron_absorbable_mg": round(iron_absorbable, 2),
            "baseline_absorbable_mg": round(baseline_absorbable, 2),
            "enhancer_gain_mg": enhancer_gain,
            "absorption_rate": absorption_rate,
            "daily_target_mg": daily_target,
            "daily_coverage_pct": coverage_pct,
            "estimated_cost_soles": round(estimated_cost, 2),
            "enhancers": enhancers,
            "inhibitors": inhibitors,
            "iron_sources": iron_sources,
            "recommendations": recommendations,
            "score": score,
        }

    def _calculate_score(
        self,
        iron_absorbable: float,
        daily_target: float,
        enhancers: list[dict[str, Any]],
        inhibitors: list[dict[str, Any]],
    ) -> int:
        if iron_absorbable <= 0 and not enhancers:
            return 25 if inhibitors else 40

        ratio = min(iron_absorbable / max(daily_target, 0.1), 1.0)
        iron_points = round(45.0 * ratio)
        # Mínimo 20 puntos si aporta hierro no hemo relevante (ej. menestra + vitamina C)
        if iron_absorbable >= 0.4:
            iron_points = max(iron_points, 25)

        has_vit_c = any(e["type"] == "vitamin_c" for e in enhancers)
        enhancer_points = 30 if has_vit_c else (15 if enhancers else 0)
        clean_points = 25 if not inhibitors else max(0, 25 - 15 * len(inhibitors))

        score = iron_points + enhancer_points + clean_points
        if inhibitors:
            score = min(score, 65)
        return max(10, min(100, int(score)))

    def _generate_recommendations(
        self,
        iron_total: float,
        iron_absorbable: float,
        enhancers: list[dict[str, Any]],
        inhibitors: list[dict[str, Any]],
        enhancer_gain: float,
    ) -> list[str]:
        recs: list[str] = []
        has_vit_c = any(e["type"] == "vitamin_c" for e in enhancers)
        has_calcium = any(i["type"] == "calcium" for i in inhibitors)
        has_tannins = any(i["type"] == "tannins" for i in inhibitors)

        if has_vit_c and iron_total > 0:
            src = next(e["source"] for e in enhancers if e["type"] == "vitamin_c")
            if enhancer_gain > 0:
                recs.append(
                    f"Excelente combinación: la vitamina C ({src}) sumó +{enhancer_gain:.2f} mg extra de hierro absorbible."
                )
            else:
                recs.append(
                    f"Buena combinación con {src}: la vitamina C protege la absorción de hierro vegetal del plato."
                )
        elif iron_total > 0:
            recs.append(
                "Sugerencia: agrega camu camu, jugo de naranja o gotas de limón para multiplicar la absorción del hierro."
            )

        if has_calcium:
            recs.append(
                "Los lácteos en la misma comida reducen la absorción ~50%. Separa leche, queso o yogurt al menos 2 horas."
            )
        if has_tannins:
            recs.append(
                "Evita té o café junto a comidas con hierro; espera al menos 1 hora antes o después."
            )
        if not inhibitors and iron_absorbable > 0:
            recs.append(
                f"Hierro absorbible estimado: {iron_absorbable:.2f} mg de {iron_total:.2f} mg totales."
            )
        return recs

    def meal_flags(self, meal: dict[str, Any]) -> dict[str, bool]:
        """Determina si una comida aporta hierro relevante, calcio o taninos."""
        if any(k in meal for k in ("has_iron", "has_calcium", "has_tannins")):
            has_iron = bool(meal.get("has_iron", False))
            has_calcium = bool(meal.get("has_calcium", False))
            has_tannins = bool(meal.get("has_tannins", False))
            if not meal.get("foods"):
                return {
                    "has_iron": has_iron,
                    "has_calcium": has_calcium,
                    "has_tannins": has_tannins,
                }
        else:
            has_iron = False
            has_calcium = False
            has_tannins = False

        analysis = meal.get("analysis") or {}
        if float(analysis.get("iron_total_mg", 0)) >= 0.8:
            has_iron = True

        for item in meal.get("foods", []):
            food = (
                self.db.get_by_id(item["food_id"])
                if item.get("food_id")
                else None
            ) or self.db.get_food(item.get("name", ""))
            if float(food.get("iron_mg_100g", 0)) >= 1.0:
                has_iron = True
            if float(food.get("calcium_mg_100g", 0)) >= 100.0:
                has_calcium = True
            if bool(food.get("has_tannins", False)):
                has_tannins = True

        return {
            "has_iron": has_iron,
            "has_calcium": has_calcium,
            "has_tannins": has_tannins,
        }


def detect_conflicts(
    meals: list[dict[str, Any]],
    calculator: Optional[NutritionCalculator] = None,
) -> list[dict[str, Any]]:
    """Detecta conflictos de horarios entre hierro y calcio/taninos de forma simétrica."""
    calc = calculator or NutritionCalculator()
    enriched: list[tuple[dict[str, Any], datetime, dict[str, bool]]] = []
    for meal in meals:
        ts = _parse_timestamp(meal.get("timestamp") or meal.get("meal_time"))
        flags = calc.meal_flags(meal)
        enriched.append((meal, ts, flags))

    conflicts: list[dict[str, Any]] = []
    seen_pairs: set[tuple[str, int, int]] = set()

    # Conflictos dentro de la misma comida
    for idx, (meal, ts, flags) in enumerate(enriched):
        time_label = ts.strftime("%H:%M")
        if flags["has_iron"] and flags["has_calcium"]:
            conflicts.append(
                {
                    "id": f"intra_calcio_{idx}",
                    "tipo": "hierro_calcio",
                    "severidad": "alta",
                    "diferencia_minutos": 0,
                    "mensaje": f"Lácteos junto con alimentos ricos en hierro a las {time_label}.",
                    "recomendacion": "Separa los lácteos al menos 2 horas de las comidas principales con hierro.",
                    "tiempo_optimo_espera_min": 120,
                }
            )
        if flags["has_iron"] and flags["has_tannins"]:
            conflicts.append(
                {
                    "id": f"intra_taninos_{idx}",
                    "tipo": "hierro_taninos",
                    "severidad": "media",
                    "diferencia_minutos": 0,
                    "mensaje": f"Té o café junto con alimentos con hierro a las {time_label}.",
                    "recomendacion": "Evita infusiones o café 1 hora antes o después del hierro.",
                    "tiempo_optimo_espera_min": 60,
                }
            )

    # Conflictos entre pares de comidas del día (simétrico)
    for i in range(len(enriched)):
        meal1, ts1, flags1 = enriched[i]
        for j in range(i + 1, len(enriched)):
            meal2, ts2, flags2 = enriched[j]
            diff_min = abs((ts1 - ts2).total_seconds()) / 60.0

            iron_vs_calcium = (flags1["has_iron"] and flags2["has_calcium"]) or (
                flags2["has_iron"] and flags1["has_calcium"]
            )
            if iron_vs_calcium and diff_min <= 120:
                key = ("hierro_calcio", i, j)
                if key not in seen_pairs:
                    seen_pairs.add(key)
                    t1, t2 = ts1.strftime("%H:%M"), ts2.strftime("%H:%M")
                    conflicts.append(
                        {
                            "id": f"inter_calcio_{i}_{j}",
                            "tipo": "hierro_calcio",
                            "severidad": "alta",
                            "diferencia_minutos": round(diff_min),
                            "mensaje": (
                                f"Lácteo ({t2}) consumido a {round(diff_min)} min de comida con hierro ({t1})."
                            ),
                            "recomendacion": "Espera al menos 2 horas (ideal 3 h) entre hierro y lácteos.",
                            "tiempo_optimo_espera_min": max(120 - round(diff_min), 30),
                        }
                    )

            iron_vs_tannins = (flags1["has_iron"] and flags2["has_tannins"]) or (
                flags2["has_iron"] and flags1["has_tannins"]
            )
            if iron_vs_tannins and diff_min <= 60:
                key = ("hierro_taninos", i, j)
                if key not in seen_pairs:
                    seen_pairs.add(key)
                    t1, t2 = ts1.strftime("%H:%M"), ts2.strftime("%H:%M")
                    conflicts.append(
                        {
                            "id": f"inter_taninos_{i}_{j}",
                            "tipo": "hierro_taninos",
                            "severidad": "media",
                            "diferencia_minutos": round(diff_min),
                            "mensaje": (
                                f"Té o café ({t2}) consumido a {round(diff_min)} min de comida con hierro ({t1})."
                            ),
                            "recomendacion": "Espera al menos 1 hora antes o después del hierro.",
                            "tiempo_optimo_espera_min": max(60 - round(diff_min), 15),
                        }
                    )

    return conflicts


def recommend_recipes(
    calculator: NutritionCalculator,
    age_months: int = 18,
    appliances: Optional[list[str]] = None,
    inventory_names: Optional[list[str]] = None,
    consumed_absorbable_mg: float = 0.0,
    budget_soles: Optional[float] = None,
) -> dict[str, Any]:
    """Sugiere recetas peruanas reales filtradas por cocina, stock e hierro faltante."""
    target = get_daily_iron_target(age_months)["iron_absorbable_target_mg"]
    remaining_mg = round(max(target - consumed_absorbable_mg, 0.0), 2)

    normalized_inventory = {normalize_text(name) for name in (inventory_names or []) if name}
    available_appliances = {normalize_text(a) for a in (appliances or []) if a}

    suggestions: list[dict[str, Any]] = []
    for recipe in calculator.db.recipes:
        req_appliances = [normalize_text(a) for a in recipe.get("appliances", [])]
        if available_appliances and not any(a in available_appliances for a in req_appliances):
            continue

        meal_foods: list[dict[str, Any]] = []
        matched_ingredients: list[str] = []
        missing_ingredients: list[str] = []
        out_of_pocket_cost = 0.0

        for ing in recipe.get("ingredients", []):
            food = calculator.db.get_by_id(ing["food_id"])
            if not food:
                continue
            qty = float(ing["quantity"])
            meal_foods.append({"food_id": food["id"], "name": food["name"], "quantity": qty})

            in_stock = any(
                normalize_text(food["name"]) in inv or any(normalize_text(al) in inv for al in food.get("aliases", []))
                for inv in normalized_inventory
            )
            if in_stock:
                matched_ingredients.append(food["name"])
            else:
                missing_ingredients.append(food["name"])
                out_of_pocket_cost += (float(food.get("price_soles_100g", 1.0)) * qty) / 100.0

        analysis = calculator.analyze_meal({"foods": meal_foods}, age_months=age_months)
        total_cost = float(analysis["estimated_cost_soles"])
        if budget_soles is not None and out_of_pocket_cost > budget_soles:
            continue

        suggestions.append(
            {
                "id": recipe["id"],
                "name": recipe["name"],
                "description": recipe["description"],
                "meal_type": recipe["meal_type"],
                "appliances": recipe["appliances"],
                "prep_minutes": recipe["prep_minutes"],
                "iron_total_mg": analysis["iron_total_mg"],
                "iron_absorbable_mg": analysis["iron_absorbable_mg"],
                "score": analysis["score"],
                "total_cost_soles": round(total_cost, 2),
                "out_of_pocket_soles": round(out_of_pocket_cost, 2),
                "matched_ingredients": matched_ingredients,
                "missing_ingredients": missing_ingredients,
                "ingredients": [
                    {
                        "name": f["name"],
                        "quantity": f["quantity"],
                        "unit": (calculator.db.get_by_id(f["food_id"]) or {}).get("unit", "g"),
                    }
                    for f in meal_foods
                ],
                "tip": recipe["tip"],
            }
        )

    # Fallback si el filtro de electrodomésticos dejó la lista vacía
    if not suggestions and available_appliances:
        return recommend_recipes(
            calculator=calculator,
            age_months=age_months,
            appliances=None,
            inventory_names=inventory_names,
            consumed_absorbable_mg=consumed_absorbable_mg,
            budget_soles=budget_soles,
        )

    suggestions.sort(
        key=lambda r: (len(r["matched_ingredients"]), r["iron_absorbable_mg"]),
        reverse=True,
    )

    return {
        "daily_target_mg": target,
        "consumed_absorbable_mg": round(consumed_absorbable_mg, 2),
        "remaining_absorbable_mg": remaining_mg,
        "schedule_tips": [
            "Da el suplemento o comidas altas en hierro junto a vitamina C (camu camu, naranja, limón).",
            "Programa leche, queso o yogurt a media mañana (10:00) o media tarde (16:00), lejos del almuerzo.",
        ],
        "recipes": suggestions,
    }
