import { Elysia, t } from "elysia";
import { db } from "../db/index.js";
import { language } from "../db/schema.js";
import { eq, sql } from "drizzle-orm";

export const languagesRoutes = new Elysia({ prefix: "/languages", tags: ["Languages"] })
  // Get all languages with cursor-based pagination
  .get("/", async ({ query }) => {
    const limit = query.limit || 50;
    const cursor = query.cursor;

    let languages;
    
    if (cursor) {
      // Decode cursor (format: "id:timestamp")
      const [cursorId, cursorTimestamp] = cursor.split(':');
      
      languages = await db
        .select()
        .from(language)
        .where(
          sql`(${language.lastUpdate}, ${language.languageId}) > (${cursorTimestamp}, ${Number(cursorId)})`
        )
        .orderBy(language.lastUpdate, language.languageId)
        .limit(limit)
        ;
    } else {
      languages = await db
        .select()
        .from(language)
        .orderBy(language.lastUpdate, language.languageId)
        .limit(limit)
        ;
    }

    // Generate next cursor from last item
    const nextCursor = languages.length === limit && languages.length > 0
      ? `${languages[languages.length - 1].languageId}:${languages[languages.length - 1].lastUpdate}`
      : null;

    return {
      data: languages,
      nextCursor,
      hasMore: languages.length === limit
    };
  }, {
    query: t.Object({
      limit: t.Optional(t.Numeric({ minimum: 1, maximum: 100 })),
      cursor: t.Optional(t.String())
    }),
    detail: {
      tags: ["Languages"],
      summary: "Get all languages",
      description: "Retrieve a paginated list of languages using cursor-based pagination (id + timestamp)"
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
        ;

      if (!result || result.length === 0) {
        throw new Error("Language not found");
      }

      return result[0];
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
        ;
        ;

      return result[0];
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
        ;
        ;

      if (!result || result.length === 0) {
        throw new Error("Language not found");
      }

      return result[0];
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
        ;
        ;

      if (!result || result.length === 0) {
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
