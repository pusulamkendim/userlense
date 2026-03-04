import { useEffect, useRef } from "react";
import type { AuthEvent, AuthEventHandler } from "@userlense/client";
import { useAuth } from "./useAuth";

export function useAuthEvents(event: AuthEvent, handler: AuthEventHandler): void {
  const { client } = useAuth();
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    const stable: AuthEventHandler = (payload) => handlerRef.current(payload);
    client.on(event, stable);
    return () => { client.off(event, stable); };
  }, [client, event]);
}
