import { createContext, useContext, useEffect, useState } from 'react';
import { seedIfNeeded } from './seed';

// ── Context ───────────────────────────────────────────────────────────────────

interface DatabaseContextValue {
  isReady: boolean;
}

const DatabaseContext = createContext<DatabaseContextValue>({ isReady: false });

export function useDatabase(): DatabaseContextValue {
  return useContext(DatabaseContext);
}

// ── Provider ──────────────────────────────────────────────────────────────────

interface DatabaseProviderProps {
  children: React.ReactNode;
}

export function DatabaseProvider({ children }: DatabaseProviderProps) {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    seedIfNeeded()
      .catch(console.error)
      .finally(() => setIsReady(true));
  }, []);

  return (
    <DatabaseContext.Provider value={{ isReady }}>
      {children}
    </DatabaseContext.Provider>
  );
}
