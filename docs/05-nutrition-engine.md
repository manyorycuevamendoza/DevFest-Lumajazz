# Motor Nutricional - Especificaciones Técnicas

## Objetivo

Calcular el **hierro absorbible real** considerando biodisponibilidad, no solo el hierro total de los alimentos.

## Principios del Motor

1. **Determinista:** Los cálculos nutricionales son siempre reproducibles y basados en reglas científicas
2. **Basado en datos oficiales:** Tabla Peruana de Composición de Alimentos (INS)
3. **Sin generación de IA:** Gemini solo interpreta imágenes; los cálculos son código Python puro
4. **Conservador:** Mejor subestimar que sobreestimar la absorción

## Conceptos Clave

### Hierro Hemo vs No Hemo

| Tipo | Fuente | Absorción Base | Ejemplos |
|------|--------|----------------|----------|
| **Hemo** | Animal | 15-35% | Hígado, sangrecita, carne roja, pollo |
| **No Hemo** | Vegetal | 2-20% | Lentejas, espinaca, quinoa, frijoles |

### Factores que Afectan la Absorción

#### Potenciadores (↑ absorción)
- **Vitamina C:** Aumenta absorción de hierro no hemo hasta 4x
- **Ácidos orgánicos:** Cítricos, tomate
- **Proteínas cárnicas:** Factor MFP (carne, pescado, pollo)

#### Inhibidores (↓ absorción)
- **Calcio:** Lácteos (leche, queso, yogurt) - reduce ~50%
- **Taninos:** Té, café - reduce ~60%
- **Fitatos:** Cereales integrales, legumbres - reduce ~40%
- **Oxalatos:** Espinaca cruda - reduce ~30%

## Reglas de Cálculo

### 1. Hierro Base por Alimento

```python
# Ejemplo con datos de la Tabla Peruana
alimentos = {
    "higado_pollo": {
        "hierro_mg_100g": 8.5,
        "tipo": "hemo",
        "absorcion_base": 0.25  # 25%
    },
    "lentejas": {
        "hierro_mg_100g": 3.3,
        "tipo": "no_hemo",
        "absorcion_base": 0.05  # 5%
    },
    "sangrecita": {
        "hierro_mg_100g": 29.5,
        "tipo": "hemo",
        "absorcion_base": 0.30  # 30%
    }
}
```

### 2. Cálculo de Hierro Total

```python
def calcular_hierro_total(alimento, gramos):
    """
    Calcula el hierro total en un alimento
    """
    hierro_por_100g = alimento["hierro_mg_100g"]
    hierro_total = (hierro_por_100g * gramos) / 100
    return hierro_total

# Ejemplo: 100g de hígado
hierro_total = calcular_hierro_total(alimentos["higado_pollo"], 100)
# Resultado: 8.5 mg
```

### 3. Aplicar Biodisponibilidad

```python
def calcular_hierro_absorbible(alimento, gramos, potenciadores, inhibidores):
    """
    Calcula el hierro que realmente se absorbe
    """
    hierro_total = calcular_hierro_total(alimento, gramos)
    absorcion = alimento["absorcion_base"]
    
    # Aplicar potenciadores
    for potenciador in potenciadores:
        if potenciador["tipo"] == "vitamina_c":
            if alimento["tipo"] == "no_hemo":
                # Vitamina C aumenta absorción de hierro no hemo
                absorcion = min(absorcion * 3, 0.20)  # Máximo 20%
        elif potenciador["tipo"] == "proteina_animal":
            if alimento["tipo"] == "no_hemo":
                absorcion = min(absorcion * 1.5, 0.15)
    
    # Aplicar inhibidores
    for inhibidor in inhibidores:
        if inhibidor["tipo"] == "calcio":
            absorcion *= 0.50  # Reduce 50%
        elif inhibidor["tipo"] == "taninos":
            absorcion *= 0.40  # Reduce 60%
        elif inhibidor["tipo"] == "fitatos":
            absorcion *= 0.60  # Reduce 40%
    
    hierro_absorbible = hierro_total * absorcion
    return hierro_absorbible
```

### 4. Detección de Conflictos de Horarios

```python
def detectar_conflictos(comidas):
    """
    Detecta conflictos entre alimentos consumidos en tiempos cercanos
    """
    conflictos = []
    
    for i, comida1 in enumerate(comidas):
        for comida2 in comidas[i+1:]:
            diferencia_minutos = abs((comida1["timestamp"] - comida2["timestamp"]).total_seconds() / 60)
            
            # Conflicto: Hierro + Calcio en < 2 horas
            if tiene_hierro(comida1) and tiene_calcio(comida2):
                if diferencia_minutos < 120:
                    conflictos.append({
                        "tipo": "hierro_calcio",
                        "severidad": "alta",
                        "mensaje": "Lácteos consumidos muy cerca de alimentos con hierro",
                        "recomendacion": "Esperar al menos 2 horas entre hierro y lácteos",
                        "tiempo_optimo": 120 - diferencia_minutos
                    })
            
            # Conflicto: Hierro + Té/Café en < 1 hora
            if tiene_hierro(comida1) and tiene_taninos(comida2):
                if diferencia_minutos < 60:
                    conflictos.append({
                        "tipo": "hierro_taninos",
                        "severidad": "media",
                        "mensaje": "Té o café consumido muy cerca de alimentos con hierro",
                        "recomendacion": "Evitar té/café 1 hora antes o después del hierro"
                    })
    
    return conflictos
```

## Estructura de Datos

### Input: Comida Reconocida por Gemini

```json
{
  "timestamp": "2026-12-12T12:30:00",
  "foods": [
    {
      "name": "Hígado de pollo",
      "quantity_grams": 100,
      "confidence": 0.95
    },
    {
      "name": "Arroz blanco",
      "quantity_grams": 150,
      "confidence": 0.87
    },
    {
      "name": "Jugo de naranja",
      "quantity_ml": 200,
      "confidence": 0.92
    }
  ]
}
```

### Output: Análisis Nutricional

```json
{
  "meal_id": "meal_123",
  "timestamp": "2026-12-12T12:30:00",
  "analysis": {
    "iron_total_mg": 8.7,
    "iron_absorbable_mg": 2.6,
    "absorption_rate": 0.30,
    "enhancers": [
      {
        "type": "vitamin_c",
        "source": "Jugo de naranja",
        "effect": "Aumenta absorción 3x"
      }
    ],
    "inhibitors": [],
    "iron_sources": [
      {
        "food": "Hígado de pollo",
        "iron_mg": 8.5,
        "type": "hemo"
      },
      {
        "food": "Arroz blanco",
        "iron_mg": 0.2,
        "type": "no_hemo"
      }
    ]
  },
  "conflicts": [],
  "recommendations": [
    "Excelente combinación: vitamina C de la naranja potencia el hierro",
    "Hierro absorbible: 2.6mg de los 8.7mg totales (30%)"
  ],
  "score": 95
}
```

## Requerimientos Nutricionales por Edad

| Edad | Hierro Requerido (mg/día) | Hierro Absorbible Necesario |
|------|---------------------------|------------------------------|
| 6-12 meses | 11 mg | ~2.0 mg |
| 1-3 años | 7 mg | ~1.5 mg |

## Tabla de Alimentos Peruanos Priorizados

### Alto en Hierro Hemo
- **Sangrecita:** 29.5 mg/100g
- **Hígado de pollo:** 8.5 mg/100g
- **Hígado de res:** 7.8 mg/100g
- **Bofe (pulmón):** 12.5 mg/100g
- **Bazo:** 44.9 mg/100g

### Alto en Hierro No Hemo
- **Lentejas:** 3.3 mg/100g
- **Frijoles:** 2.5 mg/100g
- **Quinoa:** 4.6 mg/100g
- **Kiwicha:** 7.6 mg/100g
- **Espinaca cocida:** 2.7 mg/100g

### Potenciadores de Hierro
- **Camu camu:** 2780 mg vitamina C/100g
- **Naranja:** 53 mg vitamina C/100g
- **Limón:** 44 mg vitamina C/100g
- **Pimiento rojo:** 190 mg vitamina C/100g

### Inhibidores Comunes
- **Leche:** 120 mg calcio/100ml
- **Queso:** 700 mg calcio/100g
- **Té negro:** Alto en taninos
- **Café:** Alto en taninos

## Ejemplo de Cálculo Completo

### Escenario: Almuerzo de Niño de 18 Meses

**Alimentos:**
- 80g de hígado de pollo
- 150g de arroz blanco
- 150ml de jugo de naranja natural

**Cálculo:**

1. **Hierro Total:**
   - Hígado: (8.5 mg × 80g) / 100 = 6.8 mg
   - Arroz: (0.2 mg × 150g) / 100 = 0.3 mg
   - **Total: 7.1 mg**

2. **Biodisponibilidad:**
   - Hígado (hemo): absorción base 25%
   - Con vitamina C: no aumenta (hierro hemo ya se absorbe bien)
   - Arroz (no hemo): absorción base 5%
   - Con vitamina C: aumenta a 15%

3. **Hierro Absorbible:**
   - Hígado: 6.8 mg × 0.25 = 1.7 mg
   - Arroz: 0.3 mg × 0.15 = 0.045 mg
   - **Total absorbible: 1.75 mg**

4. **% del Requerimiento Diario:**
   - Necesidad: ~1.5 mg/día
   - Cubierto: 1.75 mg
   - **116% del requerimiento ✅**

5. **Score de la Comida:**
   - Hierro suficiente: +40 puntos
   - Tiene potenciador (Vit C): +30 puntos
   - No tiene inhibidores: +30 puntos
   - **Score: 100/100** ⭐

## Implementación en Python

```python
# nutrition_engine/calculator.py

class NutritionCalculator:
    def __init__(self, food_database):
        self.db = food_database
    
    def analyze_meal(self, meal_data):
        """Analiza una comida completa"""
        iron_total = 0
        iron_absorbable = 0
        enhancers = []
        inhibitors = []
        
        # Identificar potenciadores e inhibidores
        for food_item in meal_data["foods"]:
            food = self.db.get_food(food_item["name"])
            
            if food.has_vitamin_c():
                enhancers.append({"type": "vitamin_c", "source": food.name})
            if food.has_calcium():
                inhibitors.append({"type": "calcium", "source": food.name})
        
        # Calcular hierro por alimento
        for food_item in meal_data["foods"]:
            food = self.db.get_food(food_item["name"])
            quantity = food_item["quantity_grams"]
            
            iron = self.calculate_iron_absorbable(
                food, quantity, enhancers, inhibitors
            )
            
            iron_total += food.get_iron_total(quantity)
            iron_absorbable += iron
        
        # Generar recomendaciones
        recommendations = self.generate_recommendations(
            iron_total, iron_absorbable, enhancers, inhibitors
        )
        
        return {
            "iron_total_mg": round(iron_total, 2),
            "iron_absorbable_mg": round(iron_absorbable, 2),
            "absorption_rate": round(iron_absorbable / iron_total, 2) if iron_total > 0 else 0,
            "enhancers": enhancers,
            "inhibitors": inhibitors,
            "recommendations": recommendations,
            "score": self.calculate_score(iron_absorbable, enhancers, inhibitors)
        }
```

## Tests Unitarios

```python
# tests/test_nutrition_engine.py

def test_iron_absorption_with_vitamin_c():
    """Hierro no hemo + vitamina C debe aumentar absorción"""
    calculator = NutritionCalculator(food_db)
    
    meal = {
        "foods": [
            {"name": "Lentejas", "quantity_grams": 100},
            {"name": "Jugo de naranja", "quantity_ml": 150}
        ]
    }
    
    result = calculator.analyze_meal(meal)
    
    # Lentejas: 3.3mg hierro, absorción base 5% = 0.165mg
    # Con vitamina C: absorción 15% = 0.495mg
    assert result["iron_absorbable_mg"] > 0.4
    assert len(result["enhancers"]) == 1
    assert result["score"] > 70

def test_iron_absorption_with_calcium():
    """Hierro + calcio debe reducir absorción"""
    calculator = NutritionCalculator(food_db)
    
    meal = {
        "foods": [
            {"name": "Hígado de pollo", "quantity_grams": 100},
            {"name": "Yogurt", "quantity_ml": 200}
        ]
    }
    
    result = calculator.analyze_meal(meal)
    
    assert len(result["inhibitors"]) == 1
    assert result["absorption_rate"] < 0.20  # Reducido por calcio
    assert result["score"] < 70

def test_conflict_detection():
    """Detectar conflictos de horarios"""
    meals = [
        {"timestamp": "2026-12-12T12:00:00", "has_iron": True},
        {"timestamp": "2026-12-12T12:30:00", "has_calcium": True}
    ]
    
    conflicts = detect_conflicts(meals)
    
    assert len(conflicts) > 0
    assert conflicts[0]["tipo"] == "hierro_calcio"
    assert conflicts[0]["severidad"] == "alta"
```

## Fuentes Científicas

1. **Tabla Peruana de Composición de Alimentos** - Instituto Nacional de Salud (INS)
2. **WHO Iron Absorption Guidelines** - https://www.who.int/nutrition/publications/micronutrients/guidelines/en/
3. **Norma Técnica MINSA** - NTS N° 213-MINSA/DGIESP-2024
4. **UNICEF Perú** - Guías de alimentación complementaria

## Próximas Mejoras

- [ ] Integrar más alimentos peruanos regionales
- [ ] Considerar cocción (hierro en espinaca cocida vs cruda)
- [ ] Ajustar por edad del niño (6-12m vs 12-36m)
- [ ] Machine learning para refinar coeficientes
- [ ] Validación con nutricionistas pediátricos
