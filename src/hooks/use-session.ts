"use client";

import { useState, useCallback, useSyncExternalStore } from "react";

const SESSION_KEY = "z-shop-session-id";

function generateUUID(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function getSessionId(): string {
  if (typeof window === "undefined") return "";
  let id = localStorage.getItem(SESSION_KEY);
  if (!id) {
    id = generateUUID();
    localStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

// Stub for server
const emptySubscribe = () => () => {};

export function useSessionId(): string {
  const id = useSyncExternalStore(
    emptySubscribe,
    getSessionId,
    () => "" // server snapshot
  );

  return id;
}