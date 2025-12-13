import { useLiveQuery } from '@tanstack/react-db';
import { collections } from './client';

// Hook to get all actors with live query (reactive, offline-first)
export function useActors() {
  return useLiveQuery((q) => 
    q.from({ actor: collections.actors })
  );
}

// Hook to get all films with live query
export function useFilms() {
  return useLiveQuery((q) => 
    q.from({ film: collections.films })
  );
}

// Hook to get all categories
export function useCategories() {
  return useLiveQuery((q) => 
    q.from({ category: collections.categories })
  );
}

// Hook to get all languages
export function useLanguages() {
  return useLiveQuery((q) => 
    q.from({ language: collections.languages })
  );
}
