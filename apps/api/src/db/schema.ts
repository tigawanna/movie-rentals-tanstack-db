import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core';
import { relations } from 'drizzle-orm';

// Actor table
export const actor = sqliteTable('actor', {
  actorId: integer('actor_id').primaryKey({ autoIncrement: true }),
  firstName: text('first_name').notNull(),
  lastName: text('last_name').notNull(),
  lastUpdate: text('last_update').notNull().default('CURRENT_TIMESTAMP'),
}, (table) => [
  index('idx_actor_last_name').on(table.lastName),
]);

// Film table
export const film = sqliteTable('film', {
  filmId: integer('film_id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  description: text('description'),
  releaseYear: integer('release_year'),
  languageId: integer('language_id').notNull(),
  rentalDuration: integer('rental_duration').notNull().default(3),
  rentalRate: text('rental_rate').notNull().default('4.99'),
  length: integer('length'),
  replacementCost: text('replacement_cost').notNull().default('19.99'),
  rating: text('rating').default('G'),
  specialFeatures: text('special_features'),
  lastUpdate: text('last_update').notNull().default('CURRENT_TIMESTAMP'),
}, (table) => [
  index('idx_title').on(table.title),
]);

// Category table
export const category = sqliteTable('category', {
  categoryId: integer('category_id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  lastUpdate: text('last_update').notNull().default('CURRENT_TIMESTAMP'),
});

// Film-Actor junction table (many-to-many)
export const filmActor = sqliteTable('film_actor', {
  actorId: integer('actor_id').notNull().references(() => actor.actorId, { onDelete: 'cascade' }),
  filmId: integer('film_id').notNull().references(() => film.filmId, { onDelete: 'cascade' }),
  lastUpdate: text('last_update').notNull().default('CURRENT_TIMESTAMP'),
}, (table) => [
  index('idx_fk_film_actor_actor').on(table.actorId),
  index('idx_fk_film_actor_film').on(table.filmId),
]);

// Film-Category junction table (many-to-many)
export const filmCategory = sqliteTable('film_category', {
  filmId: integer('film_id').notNull().references(() => film.filmId, { onDelete: 'cascade' }),
  categoryId: integer('category_id').notNull().references(() => category.categoryId, { onDelete: 'cascade' }),
  lastUpdate: text('last_update').notNull().default('CURRENT_TIMESTAMP'),
}, (table) => [
  index('idx_fk_film_category_film').on(table.filmId),
  index('idx_fk_film_category_category').on(table.categoryId),
]);

// Language table
export const language = sqliteTable('language', {
  languageId: integer('language_id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  lastUpdate: text('last_update').notNull().default('CURRENT_TIMESTAMP'),
});

// Define relations for Drizzle ORM query builder
export const actorRelations = relations(actor, ({ many }) => ({
  filmActors: many(filmActor),
}));

export const filmRelations = relations(film, ({ many, one }) => ({
  filmActors: many(filmActor),
  filmCategories: many(filmCategory),
  language: one(language, {
    fields: [film.languageId],
    references: [language.languageId],
  }),
}));

export const filmActorRelations = relations(filmActor, ({ one }) => ({
  actor: one(actor, {
    fields: [filmActor.actorId],
    references: [actor.actorId],
  }),
  film: one(film, {
    fields: [filmActor.filmId],
    references: [film.filmId],
  }),
}));

export const categoryRelations = relations(category, ({ many }) => ({
  filmCategories: many(filmCategory),
}));

export const filmCategoryRelations = relations(filmCategory, ({ one }) => ({
  film: one(film, {
    fields: [filmCategory.filmId],
    references: [film.filmId],
  }),
  category: one(category, {
    fields: [filmCategory.categoryId],
    references: [category.categoryId],
  }),
}));

export const languageRelations = relations(language, ({ many }) => ({
  films: many(film),
}));
