"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "./api";
import { useDemoAuth } from "../components/DemoAuthProvider";

export function useFavorites() {
  const router = useRouter();
  const { user, ready } = useDemoAuth();
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [busyIds, setBusyIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const busyIdsRef = useRef(new Set());

  useEffect(() => {
    let active = true;
    if (!ready) return () => { active = false; };
    if (user?.role !== "customer") {
      setFavoriteIds([]);
      setLoading(false);
      return () => { active = false; };
    }

    setLoading(true);
    setError("");
    api("/api/favorites")
      .then(({ items }) => {
        if (active) setFavoriteIds(items.map((item) => item.id));
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [ready, user?.id, user?.role]);

  async function toggleFavorite(itemId) {
    if (!ready) return;
    if (!user) {
      const next = `${window.location.pathname}${window.location.search}`;
      router.push(`/sign-in?next=${encodeURIComponent(next)}`);
      return;
    }
    if (user.role !== "customer") {
      setError("Only customer accounts can save favorites.");
      return;
    }
    if (busyIdsRef.current.has(itemId)) return;

    busyIdsRef.current.add(itemId);
    setBusyIds((current) => [...current, itemId]);
    setError("");
    const removing = favoriteIds.includes(itemId);
    try {
      await api(`/api/favorites/${encodeURIComponent(itemId)}`, {
        method: removing ? "DELETE" : "POST",
      });
      setFavoriteIds((current) => removing
        ? current.filter((id) => id !== itemId)
        : current.includes(itemId) ? current : [...current, itemId]);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      busyIdsRef.current.delete(itemId);
      setBusyIds((current) => current.filter((id) => id !== itemId));
    }
  }

  return {
    favoriteIds,
    busyIds,
    loading,
    error,
    toggleFavorite,
  };
}
