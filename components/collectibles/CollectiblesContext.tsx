"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ALL_COLLECTIBLE_IDS, isCollectibleId, type CollectibleId } from "@/lib/collectiblesData";
import { CollectibleToast, type CollectToast } from "./CollectibleToast";

const STORAGE_KEY = "portfolio-collectibles-v1";

export interface CollectiblesContextValue {
  collected: CollectibleId[];
  collect: (id: CollectibleId) => void;
  isCollected: (id: CollectibleId) => boolean;
  reset: () => void;
  loaded: boolean;
  total: number;
  allCollected: boolean;
}

const CollectiblesContext = createContext<CollectiblesContextValue | null>(null);

function loadFromStorage(): CollectibleId[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const saved: unknown = raw ? JSON.parse(raw) : [];
    // Ignore anything that isn't a current, valid id
    return Array.isArray(saved) ? saved.filter(isCollectibleId) : [];
  } catch {
    return [];
  }
}

export function CollectiblesProvider({ children }: { children: ReactNode }) {
  const [collected, setCollected] = useState<CollectibleId[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [toast, setToast] = useState<CollectToast | null>(null);
  // Mirror of `collected` so collect() can stay stable and ignore double clicks
  const collectedRef = useRef<CollectibleId[]>([]);

  // Load once on mount (done in an effect so it's safe with server rendering)
  useEffect(() => {
    setCollected(loadFromStorage());
    setLoaded(true);
  }, []);

  // Keep the ref in sync, and save whenever the collection changes
  useEffect(() => {
    collectedRef.current = collected;
    if (!loaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(collected));
    } catch {
      /* storage full or blocked (e.g. some private modes) — fail quietly */
    }
  }, [collected, loaded]);

  // Keep multiple open tabs in sync
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setCollected(loadFromStorage());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const collect = useCallback((id: CollectibleId) => {
    if (collectedRef.current.includes(id)) return;
    collectedRef.current = [...collectedRef.current, id];
    setCollected((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setToast({ id, key: Date.now() });
  }, []);

  const isCollected = useCallback((id: CollectibleId) => collected.includes(id), [collected]);

  const reset = useCallback(() => setCollected([]), []);

  const dismissToast = useCallback(() => setToast(null), []);

  const value = useMemo<CollectiblesContextValue>(
    () => ({
      collected,
      collect,
      isCollected,
      reset,
      loaded,
      total: ALL_COLLECTIBLE_IDS.length,
      allCollected: collected.length === ALL_COLLECTIBLE_IDS.length,
    }),
    [collected, collect, isCollected, reset, loaded]
  );

  return (
    <CollectiblesContext.Provider value={value}>
      {children}
      <CollectibleToast
        toast={toast}
        count={collected.length}
        total={ALL_COLLECTIBLE_IDS.length}
        onDone={dismissToast}
      />
    </CollectiblesContext.Provider>
  );
}

export function useCollectibles(): CollectiblesContextValue {
  const ctx = useContext(CollectiblesContext);
  if (!ctx) throw new Error("useCollectibles must be used inside <CollectiblesProvider>");
  return ctx;
}