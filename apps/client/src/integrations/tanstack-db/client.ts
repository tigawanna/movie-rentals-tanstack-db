import { createCollection } from '@tanstack/db';
import { queryCollectionOptions } from '@tanstack/query-db-collection';
import { queryClient as dbQueryClient } from '../tanstack-query/client';
import { edenApi } from '../eden/client';
import type { Actor, Film, Category, Language, FilmActor, FilmCategory } from './schema';

// Export the query client for use in provider
export { dbQueryClient };

// Create collections with query-driven sync using Eden Treaty
export const actorsCollection = createCollection(
  queryCollectionOptions({
    queryKey: ['actors', 'list'] as const,
    queryFn: async () => {
      const response = await edenApi.actors.list({ limit: 100 });
      if (response.error) throw new Error('Failed to fetch actors');
      return response.data?.data as Actor[];
    },
    queryClient: dbQueryClient,
    getKey: (item: Actor) => item.actorId,
  })
);

export const filmsCollection = createCollection(
  queryCollectionOptions({
    queryKey: ['movies', 'list'] as const,
    queryFn: async () => {
      const response = await edenApi.films.list({ limit: 100 });
      if (response.error) throw new Error('Failed to fetch films');
      return response.data?.data as Film[];
    },
    queryClient: dbQueryClient,
    getKey: (item: Film) => item.filmId,
  })
);

export const categoriesCollection = createCollection(
  queryCollectionOptions({
    queryKey: ['list', 'categories'] as const,
    queryFn: async () => {
      const response = await edenApi.categories.list({ limit: 100 });
      if (response.error) throw new Error('Failed to fetch categories');
      return response.data?.data as Category[];
    },
    queryClient: dbQueryClient,
    getKey: (item: Category) => item.categoryId,
  })
);

export const languagesCollection = createCollection(
  queryCollectionOptions({
    queryKey: ['list', 'languages'] as const,
    queryFn: async () => {
      const response = await edenApi.languages.list({ limit: 100 });
      if (response.error) throw new Error('Failed to fetch languages');
      return response.data?.data as Language[];
    },
    queryClient: dbQueryClient,
    getKey: (item: Language) => item.languageId,
  })
);

export const filmActorsCollection = createCollection(
  queryCollectionOptions({
    queryKey: ['list', 'film-actors'] as const,
    queryFn: async () => {
      const response = await edenApi.filmActors.list({ limit: 100 });
      if (response.error) throw new Error('Failed to fetch film-actors');
      return response.data?.data as FilmActor[];
    },
    queryClient: dbQueryClient,
    getKey: (item: FilmActor) => `${item.filmId}-${item.actorId}`,
  })
);

export const filmCategoriesCollection = createCollection(
  queryCollectionOptions({
    queryKey: ['list', 'film-categories'] as const,
    queryFn: async () => {
      const response = await edenApi.filmCategories.list({ limit: 100 });
      if (response.error) throw new Error('Failed to fetch film-categories');
      return response.data?.data as FilmCategory[];
    },
    queryClient: dbQueryClient,
    getKey: (item: FilmCategory) => `${item.filmId}-${item.categoryId}`,
  })
);

// Export all collections
export const collections = {
  actors: actorsCollection,
  films: filmsCollection,
  categories: categoriesCollection,
  languages: languagesCollection,
  filmActors: filmActorsCollection,
  filmCategories: filmCategoriesCollection,
};
