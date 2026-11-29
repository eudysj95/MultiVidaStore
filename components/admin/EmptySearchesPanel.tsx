"use client";

import { useEffect, useState } from "react";
import {
  readEmptySearches,
  type EmptySearchEntry,
} from "@/lib/searchAnalytics";

export default function EmptySearchesPanel() {
  const [entries, setEntries] = useState<EmptySearchEntry[]>([]);

  useEffect(() => {
    const load = async () => {
      await Promise.resolve();
      setEntries(readEmptySearches());
    };
    load();
  }, []);

  return (
    <div className="mt-8 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <div className="flex items-baseline justify-between gap-4 mb-4">
        <h2 className="text-lg font-bold text-brand-black">
          Búsquedas sin resultados
        </h2>
        <span className="text-3xl font-bold text-brand-blue">
          {entries.length}
        </span>
      </div>
      <p className="text-xs text-gray-400 mb-4">
        Contador local de este navegador (últimas {entries.length} de 50). Las
        búsquedas de tus clientes no aparecen aquí hasta que haya analítica en
        el servidor.
      </p>
      {entries.length === 0 ? (
        <p className="text-sm text-gray-500">
          Todavía no se registraron búsquedas vacías en este navegador.
        </p>
      ) : (
        <ul className="space-y-2">
          {entries.slice(0, 10).map((entry) => (
            <li
              key={`${entry.q}-${entry.at}`}
              className="flex items-center justify-between gap-3 text-sm border-b border-gray-50 pb-2 last:border-0 last:pb-0"
            >
              <span className="text-brand-black font-medium truncate">
                {entry.q}
              </span>
              <time
                dateTime={entry.at}
                className="text-gray-400 shrink-0 text-xs"
              >
                {new Date(entry.at).toLocaleString()}
              </time>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
