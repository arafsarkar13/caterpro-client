"use client";

import { useEffect, useState } from "react";

// Small status dot showing whether the frontend can reach the Express backend.
export default function ApiStatus() {
  const [state, setState] = useState({ loading: true });

  useEffect(() => {
    const base = process.env.NEXT_PUBLIC_API_URL;
    fetch(`${base}/api/health`)
      .then((res) => res.json())
      .then((data) => setState({ loading: false, data }))
      .catch(() => setState({ loading: false, error: true }));
  }, []);

  const connected = !state.loading && !!state.data;
  const failed = !state.loading && !state.data;
  const label = connected ? "Server online" : failed ? "Server offline" : "Checking server...";

  return (
    <span
      title={label}
      aria-label={label}
      className={`inline-block h-3 w-3 rounded-full ${
        connected ? "bg-green-500" : failed ? "bg-red-500" : "bg-accent animate-pulse"
      }`}
    />
  );
}
