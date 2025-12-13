import { Elysia } from "elysia";
import { actorsRoutes } from "./actors.js";
import { filmsRoutes } from "./films.js";
import { categoriesRoutes } from "./categories.js";
import { languagesRoutes } from "./languages.js";
import { filmActorsRoutes } from "./film-actors.js";
import { filmCategoriesRoutes } from "./film-categories.js";

// Aggregate all routes into a single plugin
export const apiRoutes = new Elysia({ prefix: "/api" })
  .use(actorsRoutes)
  .use(filmsRoutes)
  .use(categoriesRoutes)
  .use(languagesRoutes)
  .use(filmActorsRoutes)
  .use(filmCategoriesRoutes);
