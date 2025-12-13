import { Elysia } from "elysia";
import { node } from "@elysiajs/node";
import { cors } from "@elysiajs/cors";
import { openapi } from "@elysiajs/openapi";
import { apiRoutes } from "./routes/index.js";

const app = new Elysia({ adapter: node() })
  // Enable CORS for frontend
  .use(cors())
  .use(openapi())
  .get("/", () => "Movie Rentals API - TanStack DB Query-Driven Sync Demo")
  
  // Mount all API routes
  .use(apiRoutes)
  
  // Global error handler
  .onError(({ code, error, set }) => {
    if (code === 'NOT_FOUND') {
      set.status = 404;
      return { error: 'Route not found' };
    }
    
    console.error('Error:', error);
    set.status = 500;
    return { 
      error: String(error),
      code 
    };
  })

  .listen(5000, ({ url }) => {
    console.log(`🦊 Elysia is running at ${url}`);
  });

// Export the app type for Eden Treaty
export type App = typeof app;
