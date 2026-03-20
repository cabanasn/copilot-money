import { useEffect, useState } from 'react';
import { db } from '../../../db/client';
import { categoriesTable } from '../../../db/schema';
import type { Category } from '../../../types';

interface UseCategoriesResult {
  categories: Category[];
  isLoading:  boolean;
  error:      Error | null;
}

export function useCategories(): UseCategoriesResult {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading]   = useState(true);
  const [error, setError]           = useState<Error | null>(null);

  useEffect(() => {
    try {
      setCategories(db.select().from(categoriesTable).all() as Category[]);
      setIsLoading(false);
    } catch (e) {
      setError(e instanceof Error ? e : new Error(String(e)));
      setIsLoading(false);
    }
  }, []);

  return { categories, isLoading, error };
}
