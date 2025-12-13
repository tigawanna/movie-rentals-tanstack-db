import { Elysia, t } from "elysia";
import { db } from "../db/index.js";
import { language } from "../db/schema.js";
import { eq } from "drizzle-orm";

export const languagesRoutes = new Elysia({ prefix: "/languages", tags: ["Languages"] })
  // Get all languages
  .get("/", async () => {
    const languages = await db.select().from(language).all();
    return languages;
  }, {
    detail: {
      tags: ["Languages"],
      summary: "Get all languages",
      description: "Retrieve a list of all available languages"
    }
  })

  // Get language by ID
  .get(
    "/:id",
    async ({ params: { id } }) => {
      const result = await db
        .select()
        .from(language)
        .where(eq(language.languageId, id))
        .get();

      if (!result) {
        throw new Error("Language not found");
      }

      return result;
    },
    {
      params: t.Object({
        id: t.Numeric(),
      }),
      detail: {
        tags: ["Languages"],
        summary: "Get language by ID",
        description: "Retrieve a specific language by its ID"
      }
    }
  )

  // Create new language
  .post(
    "/",
    async ({ body }) => {
      const result = await db
        .insert(language)
        .values({
          name: body.name,
          lastUpdate: new Date().toISOString(),
        })
        .returning()
        .get();

      return result;
    },
    {
      body: t.Object({
        name: t.String({ minLength: 1 }),
      }),
      detail: {
        tags: ["Languages"],
        summary: "Create new language",
        description: "Add a new language to the database"
      }
    }
  )

  // Update language
  .put(
    "/:id",
    async ({ params: { id }, body }) => {
      const result = await db
        .update(language)
        .set({
          name: body.name,
          lastUpdate: new Date().toISOString(),
        })
        .where(eq(language.languageId, id))
        .returning()
        .get();

      if (!result) {
        throw new Error("Language not found");
      }

      return result;
    },
    {
      params: t.Object({
        id: t.Numeric(),
      }),
      body: t.Object({
        name: t.String({ minLength: 1 }),
      }),
      detail: {
        tags: ["Languages"],
        summary: "Update language",
        description: "Update an existing language's information"
      }
    }
  )

  // Delete language
  .delete(
    "/:id",
    async ({ params: { id } }) => {
      const result = await db
        .delete(language)
        .where(eq(language.languageId, id))
        .returning()
        .get();

      if (!result) {
        throw new Error("Language not found");
      }

      return { success: true, deleted: result };
    },
    {
      params: t.Object({
        id: t.Numeric(),
      }),
      detail: {
        tags: ["Languages"],
        summary: "Delete language",
        description: "Remove a language from the database"
      }
    }
  );
