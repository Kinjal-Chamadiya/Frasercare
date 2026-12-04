import { useEffect, useRef, useState } from "react";
import { messageFromUnknown } from "../api/errors";

interface AsyncState<T> {
  key: string;
  data: T | null;
  error: string | null;
}

export function useAsyncData<T>(requestKey: string, enabled: boolean, loader: () => Promise<T>) {
  const loaderRef = useRef(loader);
  const [reloadKey, setReloadKey] = useState(0);
  const fullKey = enabled ? `${requestKey}#${reloadKey}` : `off:${requestKey}`;
  const [state, setState] = useState<AsyncState<T>>({ key: "", data: null, error: null });

  useEffect(() => {
    loaderRef.current = loader;
  }, [loader]);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    loaderRef
      .current()
      .then((data) => {
        if (active) setState({ key: fullKey, data, error: null });
      })
      .catch((reason: unknown) => {
        if (active) setState({ key: fullKey, data: null, error: messageFromUnknown(reason) });
      });
    return () => {
      active = false;
    };
  }, [enabled, fullKey]);

  const current = state.key === fullKey;
  return {
    data: current ? state.data : null,
    error: current ? state.error : null,
    loading: enabled && !current,
    reload: () => setReloadKey((value) => value + 1),
  };
}
