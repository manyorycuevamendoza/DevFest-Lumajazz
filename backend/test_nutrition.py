"""Tests unitarios y de integración local para IronCoach."""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from main import app
from nutrition import (
    FoodDatabase,
    NutritionCalculator,
    detect_conflicts,
    get_daily_iron_target,
    recommend_recipes,
)


@pytest.fixture
def food_db() -> FoodDatabase:
    return FoodDatabase()


@pytest.fixture
def calculator(food_db: FoodDatabase) -> NutritionCalculator:
    return NutritionCalculator(food_db)


def test_iron_absorption_with_vitamin_c(calculator: NutritionCalculator) -> None:
    """Hierro no hemo + vitamina C debe aumentar absorción (doc 05)."""
    meal = {
        "foods": [
            {"name": "Lentejas", "quantity_grams": 100},
            {"name": "Jugo de naranja", "quantity_ml": 150},
        ]
    }
    result = calculator.analyze_meal(meal, age_months=18)

    assert result["iron_absorbable_mg"] > 0.4
    assert len(result["enhancers"]) == 1
    assert result["enhancers"][0]["type"] == "vitamin_c"
    assert result["score"] > 70


def test_iron_absorption_with_calcium(calculator: NutritionCalculator) -> None:
    """Hierro + calcio debe reducir absorción (doc 05)."""
    meal = {
        "foods": [
            {"name": "Hígado de pollo", "quantity_grams": 100},
            {"name": "Yogurt", "quantity_ml": 200},
        ]
    }
    result = calculator.analyze_meal(meal, age_months=18)

    assert len(result["inhibitors"]) == 1
    assert result["inhibitors"][0]["type"] == "calcium"
    assert result["absorption_rate"] < 0.20
    assert result["score"] < 70


def test_higado_arroz_naranja_demo_meal(calculator: NutritionCalculator) -> None:
    """Escenario principal de la demo: hígado + arroz + jugo de naranja."""
    meal = {
        "foods": [
            {"name": "Hígado de pollo", "quantity_grams": 100},
            {"name": "Arroz blanco", "quantity_grams": 150},
            {"name": "Jugo de naranja", "quantity_ml": 200},
        ]
    }
    result = calculator.analyze_meal(meal, age_months=18)

    assert result["iron_total_mg"] == pytest.approx(8.8, abs=0.2)
    assert result["iron_absorbable_mg"] >= 2.1
    assert result["daily_coverage_pct"] > 100
    assert result["score"] >= 90


def test_conflict_detection_symmetric(calculator: NutritionCalculator) -> None:
    """Detectar conflictos de horarios sin importar el orden de registro."""
    meals = [
        {"timestamp": "2026-12-12T12:00:00", "has_iron": True},
        {"timestamp": "2026-12-12T12:30:00", "has_calcium": True},
    ]
    conflicts = detect_conflicts(meals, calculator)

    assert len(conflicts) > 0
    assert conflicts[0]["tipo"] == "hierro_calcio"
    assert conflicts[0]["severidad"] == "alta"

    # Orden inverso: yogurt primero y comida con hierro después
    reversed_meals = [
        {"timestamp": "2026-12-12T12:30:00", "foods": [{"name": "Yogurt natural", "quantity_ml": 200}]},
        {"timestamp": "2026-12-12T13:15:00", "foods": [{"name": "Sangrecita", "quantity_grams": 50}]},
    ]
    rev_conflicts = detect_conflicts(reversed_meals, calculator)
    assert len(rev_conflicts) == 1
    assert rev_conflicts[0]["tipo"] == "hierro_calcio"


def test_tannin_conflict_window(calculator: NutritionCalculator) -> None:
    """Té dentro de 60 minutos dispara conflicto de taninos."""
    meals = [
        {"timestamp": "2026-12-12T13:00:00", "foods": [{"name": "Lentejas", "quantity_grams": 150}]},
        {"timestamp": "2026-12-12T13:45:00", "foods": [{"name": "Té negro", "quantity_ml": 150}]},
    ]
    conflicts = detect_conflicts(meals, calculator)
    assert any(c["tipo"] == "hierro_taninos" for c in conflicts)


def test_age_targets() -> None:
    assert get_daily_iron_target(9)["iron_absorbable_target_mg"] == 2.0
    assert get_daily_iron_target(18)["iron_absorbable_target_mg"] == 1.5


def test_recipe_recommendations_filter_by_appliances_and_stock(calculator: NutritionCalculator) -> None:
    recs = recommend_recipes(
        calculator=calculator,
        age_months=18,
        appliances=["cocina", "sarten"],
        inventory_names=["Hígado de pollo", "Naranja, jugo"],
        consumed_absorbable_mg=0.5,
    )
    assert recs["remaining_absorbable_mg"] == 1.0
    assert len(recs["recipes"]) >= 1
    top = recs["recipes"][0]
    assert top["iron_absorbable_mg"] > 0
    assert top["total_cost_soles"] >= top["out_of_pocket_soles"]


def test_api_endpoints() -> None:
    client = TestClient(app)

    health = client.get("/health")
    assert health.status_code == 200
    assert health.json()["status"] == "healthy"

    calc_resp = client.post(
        "/api/calculate-iron",
        json={
            "edad_meses": 18,
            "meal_type": "almuerzo",
            "meal_time": "12:30",
            "save": False,
            "foods": [
                {"name": "Hígado de pollo", "quantity_grams": 100},
                {"name": "Arroz blanco", "quantity_grams": 150},
                {"name": "Jugo de naranja", "quantity_ml": 200},
            ],
        },
        headers={"Authorization": "Bearer demo-token"},
    )
    assert calc_resp.status_code == 200
    data = calc_resp.json()
    assert data["analysis"]["iron_absorbable_mg"] >= 2.1
    assert data["analysis"]["score"] >= 90

    recs_resp = client.get(
        "/api/recommendations",
        params={"edad_meses": 18, "appliances": "cocina,sarten"},
        headers={"Authorization": "Bearer demo-token"},
    )
    assert recs_resp.status_code == 200
    assert len(recs_resp.json()["recipes"]) >= 1

    analyze_resp = client.post(
        "/api/analyze-food",
        files={"image": ("plato.jpg", b"fake-jpeg", "image/jpeg")},
        data={"edad_meses": "18"},
        headers={"Authorization": "Bearer demo-token"},
    )
    assert analyze_resp.status_code == 200
    assert len(analyze_resp.json()["detected_foods"]) > 0
