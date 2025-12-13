// TypeScript types matching our API schema

export interface Actor {
  actorId: number;
  firstName: string;
  lastName: string;
  lastUpdate: string;
}

export interface Film {
  filmId: number;
  title: string;
  description: string | null;
  releaseYear: number | null;
  languageId: number;
  rentalDuration: number;
  rentalRate: string;
  length: number | null;
  replacementCost: string;
  rating: string | null;
  specialFeatures: string | null;
  lastUpdate: string;
}

export interface Category {
  categoryId: number;
  name: string;
  lastUpdate: string;
}

export interface Language {
  languageId: number;
  name: string;
  lastUpdate: string;
}

export interface FilmActor {
  filmId: number;
  actorId: number;
  lastUpdate: string;
}

export interface FilmCategory {
  filmId: number;
  categoryId: number;
  lastUpdate: string;
}

// API Response types
export interface PaginatedResponse<T> {
  data: T[];
  nextCursor: string | null;
  hasMore: boolean;
}

// Query parameters
export interface PaginationParams {
  limit?: number;
  cursor?: string;
}
