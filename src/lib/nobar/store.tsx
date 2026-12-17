import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";

import {
  batalkanBooking,
  simpanBooking,
  tambahSesi,
  toggleBuka,
  ubahSisa,
  ubahStatus,
  type Result,
} from "./logic";
import { seedState } from "./seed";
import type { AppState, BookingInput, SessionInput, Status } from "./types";

const KEY = "nobarku:data:v2";

type ActionResult = { ok: true } | { ok: false; error: string };

interface Store {
  state: AppState;
  simpanBooking: (input: BookingInput, editingId?: string) => ActionResult;
  batalkanBooking: (id: string) => ActionResult;
  ubahStatus: (id: string, status: Status) => ActionResult;
  tambahSesi: (input: SessionInput) => ActionResult;
  ubahSisa: (sessionId: string, sisa: number) => ActionResult;
  toggleBuka: (sessionId: string) => ActionResult;
  reset: () => void;
}

const Ctx = createContext<Store | null>(null);

function parse(raw: string | null): AppState | null {
  if (!raw) return null;
  try {
    const v: unknown = JSON.parse(raw);
    if (
      v &&
      typeof v === "object" &&
      Array.isArray((v as AppState).sessions) &&
      Array.isArray((v as AppState).bookings)
    )
      return v as AppState;
  } catch {
    // data rusak: pakai data mockup
  }
  return null;
}

export function NobarProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(seedState);
  const [loaded, setLoaded] = useState(false);
  const ref = useRef(state);
  ref.current = state;

  // Data tersimpan dibaca setelah halaman tampil supaya tampilan awal server & browser sama.
  useEffect(() => {
    const saved = parse(window.localStorage.getItem(KEY));
    if (saved) {
      ref.current = saved;
      setState(saved);
    }
    setLoaded(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key !== KEY) return;
      const next = parse(e.newValue) ?? seedState;
      ref.current = next;
      setState(next);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    window.localStorage.setItem(KEY, JSON.stringify(state));
  }, [state, loaded]);

  const apply = useCallback((fn: (s: AppState) => Result): ActionResult => {
    const res = fn(ref.current);
    if (!res.ok) return res;
    ref.current = res.state;
    setState(res.state);
    return { ok: true };
  }, []);

  const store = useMemo<Store>(() => {
    const newId = (p: string) =>
      `${p}-${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;
    return {
      state,
      simpanBooking: (input, editingId) =>
        apply((s) =>
          simpanBooking(s, input, {
            id: newId("b"),
            now: new Date().toISOString().slice(0, 16),
            ...(editingId ? { editingId } : {}),
          }),
        ),
      batalkanBooking: (id) => apply((s) => batalkanBooking(s, id)),
      ubahStatus: (id, status) => apply((s) => ubahStatus(s, id, status)),
      tambahSesi: (input) => apply((s) => tambahSesi(s, input, newId("s"))),
      ubahSisa: (sessionId, sisa) => apply((s) => ubahSisa(s, sessionId, sisa)),
      toggleBuka: (sessionId) => apply((s) => toggleBuka(s, sessionId)),
      reset: () => {
        ref.current = seedState;
        setState(seedState);
      },
    };
  }, [state, apply]);

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useNobar(): Store {
  const store = useContext(Ctx);
  if (!store) throw new Error("useNobar harus dipakai di dalam NobarProvider");
  return store;
}
