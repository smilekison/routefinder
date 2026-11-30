import { useCallback, useEffect, useState } from "react";
import { readStorage, writeStorage } from "@/features/shared/utils/storage";

/**
 * Typed persistent-state hook for browser-only user preferences and drafts.
 * The initial render stays deterministic; persisted state hydrates after mount.
 */
export function usePersistentState<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(initialValue);
  const [ready, setReady] = useState(false);
  const [storageAvailable, setStorageAvailable] = useState(true);

  useEffect(() => {
    setValue(readStorage<T>(key, initialValue));
    setReady(true);
  }, [initialValue, key]);

  useEffect(() => {
    if (!ready) return;
    setStorageAvailable(writeStorage(key, value));
  }, [key, ready, value]);

  const reset = useCallback(() => setValue(initialValue), [initialValue]);
  return { value, setValue, reset, ready, storageAvailable };
}
