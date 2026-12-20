"use client";

import { useEffect, useState } from "react";

// Shows whether the frontend can reach the Express backend (useful during deployment).
export default function ApiStatus() {
  const [state, setState] = useState({ loading: true });

  useEffect(() => {
    const base = process.env.NEXT_PUBLIC_API_URL;
    fetch(`${base}/api/health`)
      .then((res) => res.json())
      .then((data) => setState({ loading: false, data }))
      .catch(() => setState({ loading: false, error: true }));
  }, []);

  let text = "Checking server connection...";
  if (!state.loading && state.error) text = "Server not reachable yet";
  if (!state.loading && state.data) {
    text = `Server online | Database: ${state.data.database}`;
  }

  return (
    <div className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm text-white">
      <span
        className={`h-2.5 w-2.5 rounded-full ${
          state.data ? "bg-green-400" : state.error ? "bg-red-400" : "bg-accent"
        }`}
      />
      {text}
    </div>
  );
}
