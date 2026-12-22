"use client";

import { useEffect, useState } from "react";

// Third-party reference data — fetched directly from the public facts.ng API rather than
// through our authenticated backend API client.
const FACTS_NG_STATES_URL = "https://facts.ng/api/states/";

export interface FactsNgStateSummary {
  id: string;
  name: string;
  uri: string;
}

interface FactsNgStateDetail extends FactsNgStateSummary {
  lgas: string[];
}

let statesCache: FactsNgStateSummary[] | null = null;
let statesPromise: Promise<FactsNgStateSummary[]> | null = null;
const lgasCache = new Map<string, string[]>();
const lgasPromises = new Map<string, Promise<string[]>>();

async function fetchStatesRaw(): Promise<FactsNgStateSummary[]> {
  if (statesCache) return statesCache;
  if (!statesPromise) {
    statesPromise = fetch(FACTS_NG_STATES_URL)
      .then(async (res) => {
        if (!res.ok) throw new Error(`Failed to load states (${res.status})`);
        const json = (await res.json()) as unknown;
        const list = Array.isArray(json) ? (json as FactsNgStateSummary[]) : [];
        statesCache = list;
        return list;
      })
      .finally(() => {
        statesPromise = null;
      });
  }
  return statesPromise;
}

export function resolveStateId(
  state: string,
  states?: FactsNgStateSummary[] | null,
): string {
  const normalized = state.trim().toLowerCase();
  if (!normalized) return "";

  const match = states?.find(
    (item) =>
      item.name.toLowerCase() === normalized ||
      item.id.toLowerCase() === normalized,
  );
  if (match) return match.id;

  if (
    normalized === "fct" ||
    normalized === "abuja" ||
    normalized === "abuja (fct)"
  ) {
    return "abuja-fct";
  }

  return normalized.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

export function matchNgStateOption(
  value: string | undefined,
  states?: string[],
): string {
  const trimmed = value?.trim() ?? "";
  if (!trimmed || !states?.length) return trimmed;

  const lower = trimmed.toLowerCase();
  const exact = states.find((s) => s.toLowerCase() === lower);
  if (exact) return exact;

  if (lower === "abuja" || lower === "fct" || lower === "abuja (fct)") {
    const fctMatch = states.find(
      (s) =>
        s.toLowerCase().includes("abuja") || s.toLowerCase().includes("fct"),
    );
    if (fctMatch) return fctMatch;
  }

  return trimmed;
}

async function fetchLgasByState(state: string): Promise<string[]> {
  const states = await fetchStatesRaw();
  const stateId = resolveStateId(state, states);
  if (!stateId) return [];

  const cached = lgasCache.get(stateId);
  if (cached) return cached;

  let pending = lgasPromises.get(stateId);
  if (!pending) {
    pending = fetch(`${FACTS_NG_STATES_URL}${encodeURIComponent(stateId)}`)
      .then(async (res) => {
        if (!res.ok) throw new Error(`Failed to load LGAs (${res.status})`);
        const detail = (await res.json()) as FactsNgStateDetail;
        const list = Array.isArray(detail.lgas) ? detail.lgas : [];
        lgasCache.set(stateId, list);
        return list;
      })
      .finally(() => {
        lgasPromises.delete(stateId);
      });
    lgasPromises.set(stateId, pending);
  }
  return pending;
}

export function useNgStatesQuery() {
  const [data, setData] = useState<string[] | undefined>(() =>
    statesCache ? statesCache.map((s) => s.name) : undefined,
  );
  const [isLoading, setIsLoading] = useState<boolean>(() => !statesCache);
  const [isError, setIsError] = useState<boolean>(false);

  useEffect(() => {
    if (statesCache) return;
    let active = true;
    fetchStatesRaw()
      .then((list) => {
        if (!active) return;
        setData(list.map((s) => s.name));
        setIsError(false);
      })
      .catch(() => {
        if (!active) return;
        setIsError(true);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { data, isLoading, isError };
}

export function useNgLgasQuery(state: string) {
  const stateId = resolveStateId(state, statesCache);
  const cachedForState = stateId ? lgasCache.get(stateId) : undefined;

  const [fetched, setFetched] = useState<{
    key: string;
    data?: string[];
    error: boolean;
  } | null>(null);

  const normalizedKey = state.trim().toLowerCase();

  useEffect(() => {
    if (!normalizedKey || cachedForState) return;
    let active = true;
    fetchLgasByState(state)
      .then((list) => {
        if (!active) return;
        setFetched({ key: normalizedKey, data: list, error: false });
      })
      .catch(() => {
        if (!active) return;
        setFetched({ key: normalizedKey, data: undefined, error: true });
      });
    return () => {
      active = false;
    };
  }, [normalizedKey, state, cachedForState]);

  if (!normalizedKey) {
    return { data: undefined, isLoading: false, isError: false };
  }

  if (cachedForState) {
    return { data: cachedForState, isLoading: false, isError: false };
  }

  const currentMatch = fetched?.key === normalizedKey ? fetched : null;
  return {
    data: currentMatch?.data,
    isLoading: !currentMatch,
    isError: Boolean(currentMatch?.error),
  };
}
