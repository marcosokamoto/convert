
"use strict";

/* ========================================
   CONVERT 1.0 — FUNCIONALIDADES
   ======================================== */

/* Unidades disponíveis */
const units = {
    length: {
        meter: { name: "Metro (m)", factor: 1 },
        kilometer: { name: "Quilômetro (km)", factor: 1000 },
        centimeter: { name: "Centímetro (cm)", factor: 0.01 },
        millimeter: { name: "Milímetro (mm)", factor: 0.001 },
        mile: { name: "Milha (mi)", factor: 1609.344 },
        yard: { name: "Jarda (yd)", factor: 0.9144 },
        foot: { name: "Pé (ft)", factor: 0.3048 },
        inch: { name: "Polegada (in)", factor: 0.0254 }
    },

    mass: {
        kilogram: { name: "Quilograma (kg)", factor: 1 },
        gram: { name: "Grama (g)", factor: 0.001 },
        milligram: { name: "Miligrama (mg)", factor: 0.000001 },
        ton: { name: "Tonelada (t)", factor: 1000 },
        pound: { name: "Libra (lb)", factor: 0.45359237 },
        ounce: { name: "Onça (oz)", factor: 0.028349523125 }
    },

    temperature: {
        celsius: { name: "Celsius (°C)" },
        fahrenheit: { name: "Fahrenheit (°F)" },
        kelvin: { name: "Kelvin (K)" }
    },

    volume: {
        liter: { name: "Litro (L)", factor: 1 },
        milliliter: { name: "Mililitro (mL)", factor: 0.001 },
        cubicMeter: { name: "Metro cúbico (m³)", factor: 1000 },
        gallon: { name: "Galão americano (gal)", factor: 3.785411784 },
        cup: { name: "Xícara americana (cup)", factor: 0.2365882365 },
        tablespoon: { name: "Colher de sopa (tbsp)", factor: 0.0147867648 },
        teaspoon: { name: "Colher de chá (tsp)", factor: 0.0049289216 }
    },

    speed: {
        meterSecond: { name: "Metro por segundo (m/s)", factor: 1 },
        kilometerHour: { name: "Quilômetro por hora (km/h)", factor: 1 / 3.6 },
        mileHour: { name: "Milha por hora (mph)", factor: 0.44704 },
        knot: { name: "Nó (kn)", factor: 0.514444 }
    },

    time: {
        second: { name: "Segundo (s)", factor: 1 },
        minute: { name: "Minuto (min)", factor: 60 },
        hour: { name: "Hora (h)", factor: 3600 },
        day: { name: "Dia (d)", factor: 86400 },
        week: { name: "Semana (sem)", factor: 604800 },
        month: { name: "Mês (30 dias)", factor: 2592000 },
        year: { name: "Ano (365 dias)", factor: 31536000 }
    }
};

/* Elementos */
const category = document.getElementById("category");
const inputValue = document.getElementById("input-value");
const outputValue = document.getElementById("output-value");
const fromUnit = document.getElementById("from-unit");
const toUnit = document.getElementById("to-unit");
const swapButton = document.getElementById("swap-button");
const resultMessage = document.getElementById("result-message");
const themeToggle = document.getElementById("theme-toggle");
const themeIcon = document.getElementById("theme-icon");

/* Controle do tema */
function setTheme(theme) {
    const isLight = theme === "light";

    if (isLight) {
        document.documentElement.dataset.theme = "light";
    } else {
        delete document.documentElement.dataset.theme;
    }

    themeIcon.textContent = isLight ? "☾" : "☀";

    themeToggle.setAttribute(
        "aria-label",
        isLight ? "Ativar tema escuro" : "Ativar tema claro"
    );

    themeToggle.setAttribute("aria-pressed", String(isLight));

    const themeColor = document.querySelector('meta[name="theme-color"]');

    if (themeColor) {
        themeColor.setAttribute(
            "content",
            isLight ? "#f5f7f8" : "#0b1014"
        );
    }
}

function toggleTheme() {
    const currentTheme = document.documentElement.dataset.theme || "dark";

    setTheme(currentTheme === "dark" ? "light" : "dark");
}

/* Preenchimento das unidades */
function populateUnits() {
    const selectedCategory = units[category.value];
    const previousFrom = fromUnit.value;
    const previousTo = toUnit.value;

    fromUnit.innerHTML = "";
    toUnit.innerHTML = "";

    Object.entries(selectedCategory).forEach(([key, unit]) => {
        const optionFrom = document.createElement("option");
        optionFrom.value = key;
        optionFrom.textContent = unit.name;

        const optionTo = document.createElement("option");
        optionTo.value = key;
        optionTo.textContent = unit.name;

        fromUnit.appendChild(optionFrom);
        toUnit.appendChild(optionTo);
    });

    if (selectedCategory[previousFrom]) {
        fromUnit.value = previousFrom;
    }

    if (selectedCategory[previousTo]) {
        toUnit.value = previousTo;
    } else {
        toUnit.selectedIndex = Math.min(1, toUnit.options.length - 1);
    }

    if (fromUnit.value === toUnit.value && toUnit.options.length > 1) {
        toUnit.selectedIndex = 1;
    }

    convert();
}

/* Conversão de temperatura */
function convertTemperature(value, from, to) {
    let celsius;

    if (from === "celsius") {
        celsius = value;
    } else if (from === "fahrenheit") {
        celsius = (value - 32) * 5 / 9;
    } else {
        celsius = value - 273.15;
    }

    if (to === "celsius") {
        return celsius;
    }

    if (to === "fahrenheit") {
        return celsius * 9 / 5 + 32;
    }

    return celsius + 273.15;
}

/* Formatação numérica */
function formatNumber(value) {
    if (!Number.isFinite(value)) {
        return "Valor inválido";
    }

    if (Object.is(value, -0)) {
        value = 0;
    }

    return new Intl.NumberFormat("pt-BR", {
        maximumSignificantDigits: 12
    }).format(value);
}

/* Realização da conversão */
function convert() {
    const value = inputValue.valueAsNumber;
    const from = fromUnit.value;
    const to = toUnit.value;

    if (!Number.isFinite(value)) {
        outputValue.textContent = "—";
        resultMessage.textContent = "Informe um valor para realizar a conversão.";
        return;
    }

    let result;

    if (category.value === "temperature") {
        result = convertTemperature(value, from, to);
    } else {
        const selectedUnits = units[category.value];
        const baseValue = value * selectedUnits[from].factor;
        result = baseValue / selectedUnits[to].factor;
    }

    outputValue.textContent = formatNumber(result);

    resultMessage.textContent =
        `${formatNumber(value)} ${units[category.value][from].name} = ${formatNumber(result)} ${units[category.value][to].name}`;
}

/* Inversão das unidades */
function swapUnits() {
    const currentFrom = fromUnit.value;

    fromUnit.value = toUnit.value;
    toUnit.value = currentFrom;

    convert();
}

/* Eventos */
category.addEventListener("change", populateUnits);
inputValue.addEventListener("input", convert);
fromUnit.addEventListener("change", convert);
toUnit.addEventListener("change", convert);
swapButton.addEventListener("click", swapUnits);
themeToggle.addEventListener("click", toggleTheme);

/* Inicialização */
setTheme("dark");
populateUnits();
