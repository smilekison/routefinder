"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Hydrates typed state from localStorage after the first render and reports
 * when browser storage is unavailable. The initial value should be a stable,
 * module-level constant or memoised value.
 */
export function usePersistentState<T>(key: string, initialValue: T) {
 const [value,setValue] = useState<T>(initialValue);
 const [ready,setReady] = useState(false);
 const [storageAvailable,setStorageAvailable] = useState(true);

 useEffect(() => {
  try {
   const raw = window.localStorage.getItem(key);
   if (raw !== null) setValue(JSON.parse(raw) as T);
  } catch {
   setStorageAvailable(false);
  } finally {
   setReady(true);
  }
 },[key]);

 useEffect(() => {
  if (!ready) return;
  try {
   window.localStorage.setItem(key,JSON.stringify(value));
   setStorageAvailable(true);
  } catch {
   setStorageAvailable(false);
  }
 },[key,ready,value]);

 const reset = useCallback(() => setValue(initialValue),[initialValue]);
 return { value,setValue,reset,ready,storageAvailable };
}
