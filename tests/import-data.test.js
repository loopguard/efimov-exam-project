import { describe, it, expect } from "vitest";
import { domainConfig } from "../src/config/domain-config.js";

// Для тестов парсеров дублируем логику из import-data.js в упрощённом виде,
// чтобы не тянуть подключение к БД.

function parseCSVLine(line) {
  const values = [];
  let currentValue = "";
  let inQuotes = false;

  for (let j = 0; j < line.length; j++) {
    const char = line[j];
    const nextChar = line[j + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        currentValue += '"';
        j++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ";" && !inQuotes) {
      values.push(currentValue.trim());
      currentValue = "";
    } else {
      currentValue += char;
    }
  }
  values.push(currentValue.trim());

  return values;
}

function parseCSV(csvContent) {
  const lines = csvContent.split("\n").filter((line) => line.trim());
  if (lines.length === 0) return [];

  const headers = parseCSVLine(lines[0]);
  const data = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;

    const values = parseCSVLine(line);
    const row = {};
    headers.forEach((header, index) => {
      row[header] = values[index] || "";
    });
    data.push(row);
  }

  return data;
}

function parseDate(dateStr) {
  if (!dateStr) return null;
  const parts = dateStr.split(".").map((p) => p.trim());
  if (parts.length !== 3) {
    return null;
  }
  let [dayStr, monthStr, yearStr] = parts;
  let day = parseInt(dayStr, 10);
  let month = parseInt(monthStr, 10);
  let year = parseInt(yearStr, 10);

  if (
    !Number.isFinite(day) ||
    !Number.isFinite(month) ||
    !Number.isFinite(year)
  ) {
    return null;
  }

  if (year < 100) {
    year = 2000 + year;
  }

  if (month === 2 && day > 28) {
    day = 28;
  }

  const yyyy = year.toString().padStart(4, "0");
  const mm = String(month).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

describe("CSV парсер для импорта", () => {
  it("корректно парсит строку с кавычками и точкой с запятой", () => {
    const line = 'Артикул;"Наименование; с точкой";Цена';
    const values = parseCSVLine(line);
    expect(values).toEqual(["Артикул", "Наименование; с точкой", "Цена"]);
  });

  it("создаёт объекты по заголовкам и строкам", () => {
    const csv = [
      "Артикул;Наименование товара;Единица измерения",
      "A1;Товар 1;шт.",
      "A2;Товар 2;шт.",
    ].join("\n");

    const rows = parseCSV(csv);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toEqual({
      Артикул: "A1",
      "Наименование товара": "Товар 1",
      "Единица измерения": "шт.",
    });
  });
});

describe("parseDate для формата DD.MM.YYYY", () => {
  it("парсит корректную дату", () => {
    expect(parseDate("05.03.2023")).toBe("2023-03-05");
  });

  it("корректирует 30.02.2023 до 28.02.2023", () => {
    expect(parseDate("30.02.2023")).toBe("2023-02-28");
  });

  it("возвращает null для некорректного формата", () => {
    expect(parseDate("2023-02-05")).toBeNull();
  });
});

describe("Маппинг CSV колонок для товаров", () => {
  it("совместим с заголовками в items.csv", () => {
    const cols = domainConfig.csvColumns.products;
    expect(cols.article).toBe("Артикул");
    expect(cols.name).toBe("Наименование товара");
    expect(cols.unit).toBe("Единица измерения");
    expect(cols.price).toBe("Цена");
    expect(cols.supplier).toBe("Поставщик");
    expect(cols.brand).toBe("Производитель");
    expect(cols.bikeType).toBe("Категория товара");
    expect(cols.category).toBe("Категория товара");
  });
});
