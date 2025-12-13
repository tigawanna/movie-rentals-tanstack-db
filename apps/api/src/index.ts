import { Elysia } from "elysia";
import { node } from "@elysiajs/node";
import { cors } from "@elysiajs/cors";
import { openapi } from "@elysiajs/openapi";

const app = new Elysia({ adapter: node() })
  // Enable CORS for frontend
  .use(cors())
  .use(openapi())
  .get("/", () => "Movie Rentals API - TanStack DB Query-Driven Sync Demo")

  .listen(5000, ({ url }) => {
    console.log(`🦊 Elysia is running at ${url}`);
    console.log(`📊 Database initialized with SQL.js`);
  });
