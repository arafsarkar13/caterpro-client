"use client";

import { useState } from "react";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";

// Temporary tool: proves the Express server accepts your JWT and knows your role.
export default function ApiTest({ adminOnly = false }) {
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  async function runTest() {
    setLoading(true);
    try {
      const data = await apiFetch(adminOnly ? "/api/admin/ping" : "/api/me");
      setResult(JSON.stringify(data, null, 2));
    } catch (error) {
      setResult(`Error: ${error.message}`);
    }
    setLoading(false);
  }

  return (
    <div className="mt-6">
      <Button onClick={runTest} disabled={loading} variant="outline">
        {loading ? "Checking..." : "Test secure server connection"}
      </Button>
      {result && (
        <pre className="mt-4 overflow-x-auto rounded-lg bg-secondary p-4 text-sm">{result}</pre>
      )}
    </div>
  );
}
