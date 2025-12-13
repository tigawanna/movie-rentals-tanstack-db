# Movie Rentals API

A REST API built with Elysia.js showcasing TanStack DB Query-Driven Sync with a highly normalized database structure.

## Database Schema

This API uses the Sakila sample database, a normalized relational database featuring:

- **actors** - Actor information
- **films** - Movie catalog
- **categories** - Film categories/genres
- **languages** - Available languages
- **film_actor** - Many-to-many relationship between films and actors
- **film_category** - Many-to-many relationship between films and categories

## API Endpoints

### Actors
- `GET /api/actors` - Get all actors
- `GET /api/actors/:id` - Get actor by ID
- `POST /api/actors` - Create new actor
- `PUT /api/actors/:id` - Update actor
- `DELETE /api/actors/:id` - Delete actor

### Films
- `GET /api/films` - Get all films
- `GET /api/films/:id` - Get film by ID
- `POST /api/films` - Create new film
- `PUT /api/films/:id` - Update film
- `DELETE /api/films/:id` - Delete film

### Categories
- `GET /api/categories` - Get all categories
- `GET /api/categories/:id` - Get category by ID
- `POST /api/categories` - Create new category
- `PUT /api/categories/:id` - Update category
- `DELETE /api/categories/:id` - Delete category

### Languages
- `GET /api/languages` - Get all languages
- `GET /api/languages/:id` - Get language by ID
- `POST /api/languages` - Create new language
- `PUT /api/languages/:id` - Update language
- `DELETE /api/languages/:id` - Delete language

### Film-Actor Relationships
- `GET /api/film-actors` - Get all film-actor relationships
- `GET /api/film-actors/by-film/:filmId` - Get all actors for a film
- `GET /api/film-actors/by-actor/:actorId` - Get all films for an actor
- `POST /api/film-actors` - Create film-actor relationship
- `DELETE /api/film-actors` - Delete film-actor relationship

### Film-Category Relationships
- `GET /api/film-categories` - Get all film-category relationships
- `GET /api/film-categories/by-film/:filmId` - Get all categories for a film
- `GET /api/film-categories/by-category/:categoryId` - Get all films in a category
- `POST /api/film-categories` - Create film-category relationship
- `DELETE /api/film-categories` - Delete film-category relationship

## Running the API

```bash
# Development mode with hot reload
pnpm dev

# Production build
pnpm build
pnpm start
```

## Architecture

The API follows Elysia best practices:

- **Modular Routes**: Each resource has its own route file
- **Type-Safe Validation**: Using Elysia's built-in TypeBox validation
- **Error Handling**: Global error handler with proper HTTP status codes
- **CORS Enabled**: Ready for frontend integration
- **OpenAPI Documentation**: Auto-generated API docs

## Tech Stack

- **Elysia.js** - Fast web framework
- **Drizzle ORM** - Type-safe database queries
- **SQL.js** - In-memory SQLite database
- **TypeScript** - Type safety throughout
