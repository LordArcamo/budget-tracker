import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import {
  initialBudgets,
  initialPayables,
  initialSavings,
  initialTransactions,
} from "../workbookData";

const STORAGE_VERSION = "workbook-v3";
const LEGACY_STORAGE_VERSION = "workbook-v2";

function budgetsLookCorrupted(rows, fallback) {
  const categories = rows.map((row) => row.category?.trim().toLowerCase()).filter(Boolean);
  const uniqueCategories = new Set(categories);
  return rows.length >= fallback.length
    && uniqueCategories.size <= Math.max(2, Math.floor(rows.length / 3));
}

function loadLocal(key, fallback) {
  try {
    const saved = localStorage.getItem(`${STORAGE_VERSION}-${key}`)
      || localStorage.getItem(`${LEGACY_STORAGE_VERSION}-${key}`);
    const rows = saved ? JSON.parse(saved) : fallback;

    if (key === "budgets") {
      if (budgetsLookCorrupted(rows, fallback)) {
        return fallback.map((row) => ({ ...row }));
      }
    }

    const usedIds = new Set();
    return rows.map((row, index) => {
      const baseId = row.id
        || `${key}-${index}-${String(row.category || row.title || row.label || "item").toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
      let id = baseId;
      let suffix = 1;
      while (usedIds.has(id)) {
        id = `${baseId}-${suffix}`;
        suffix += 1;
      }
      usedIds.add(id);

      return {
      ...row,
        id,
      };
    });
  } catch {
    return fallback;
  }
}

function toCamel(row) {
  if (!row) return row;
  return Object.fromEntries(
    Object.entries(row).map(([key, value]) => [
      key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase()),
      value,
    ]),
  );
}

function toSnake(row) {
  return Object.fromEntries(
    Object.entries(row)
      .filter(([key]) => key !== "id")
      .map(([key, value]) => [
        key.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`),
        value,
      ]),
  );
}

const configs = {
  transactions: { table: "transactions", seed: initialTransactions },
  budgets: { table: "budgets", seed: initialBudgets },
  payables: { table: "payables", seed: initialPayables },
  savings: { table: "savings_goals", seed: initialSavings },
};

export function useFinanceData(user) {
  const [data, setData] = useState(() => Object.fromEntries(
    Object.entries(configs).map(([key, config]) => [key, supabase ? [] : loadLocal(key, config.seed)]),
  ));
  const [loading, setLoading] = useState(Boolean(supabase));
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    if (!supabase || !user) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const results = await Promise.all(Object.entries(configs).map(async ([key, config]) => {
      const { data: rows, error: queryError } = await supabase
        .from(config.table)
        .select("*")
        .order("created_at", { ascending: false });
      if (queryError) throw queryError;
      return [key, rows.map(toCamel)];
    }));

    setData(Object.fromEntries(results));
    setLoading(false);
  }, [user]);

  useEffect(() => {
    refresh().catch((queryError) => {
      setError(queryError.message);
      setLoading(false);
    });
  }, [refresh]);

  useEffect(() => {
    if (supabase) return;
    Object.keys(configs).forEach((key) => {
      localStorage.setItem(`${STORAGE_VERSION}-${key}`, JSON.stringify(data[key]));
    });
  }, [data]);

  useEffect(() => {
    if (supabase || !budgetsLookCorrupted(data.budgets, initialBudgets)) return;
    setData((current) => ({
      ...current,
      budgets: initialBudgets.map((row) => ({ ...row })),
    }));
  }, [data.budgets]);

  async function create(collection, values) {
    const config = configs[collection];
    const localRow = { id: crypto.randomUUID(), ...values };
    if (!supabase) {
      setData((current) => ({ ...current, [collection]: [localRow, ...current[collection]] }));
      return localRow;
    }
    const { data: row, error: mutationError } = await supabase
      .from(config.table)
      .insert({ ...toSnake(values), user_id: user.id })
      .select()
      .single();
    if (mutationError) {
      setError(mutationError.message);
      throw mutationError;
    }
    const mapped = toCamel(row);
    setData((current) => ({ ...current, [collection]: [mapped, ...current[collection]] }));
    return mapped;
  }

  async function update(collection, id, values) {
    const config = configs[collection];
    if (!supabase) {
      setData((current) => ({
        ...current,
        [collection]: current[collection].map((item) => (
          item.id === id ? { ...item, ...values } : item
        )),
      }));
      return;
    }
    const { error: mutationError } = await supabase.from(config.table).update(toSnake(values)).eq("id", id);
    if (mutationError) {
      setError(mutationError.message);
      throw mutationError;
    }
    setData((current) => ({
      ...current,
      [collection]: current[collection].map((item) => item.id === id ? { ...item, ...values } : item),
    }));
  }

  async function remove(collection, id) {
    const config = configs[collection];
    if (supabase) {
      const { error: mutationError } = await supabase.from(config.table).delete().eq("id", id);
      if (mutationError) {
        setError(mutationError.message);
        throw mutationError;
      }
    }
    setData((current) => ({
      ...current,
      [collection]: current[collection].filter((item) => item.id !== id),
    }));
  }

  return { ...data, loading, error, create, update, remove, refresh };
}
