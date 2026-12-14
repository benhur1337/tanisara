import { neon, neonConfig } from "@neondatabase/serverless";
import { buildRelations } from "drizzle-orm";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-http";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { formsTable, formSubmissionsTable, pagesTable, settingsTable } from "papacms-core";

const schema = { pagesTable, formsTable, formSubmissionsTable, settingsTable };
const relations = buildRelations(schema, {});

const RETRYABLE_FETCH_ATTEMPTS = 3;

function createDb() {
  const url = process.env.DATABASE_URL;

  if (!url) {
    throw new Error("DATABASE_URL is not set. See .env.example.");
  }

  // Neon (production): one HTTPS fetch per query, which suits serverless.
  if (new URL(url).hostname.endsWith(".neon.tech")) {
    // Neon's driver doesn't retry. A cold compute (autosuspend) or a network
    // blip shows up as a bare `fetch failed` on the first query, so retry
    // transport failures here rather than failing the page.
    neonConfig.fetchFunction = async (input: RequestInfo | URL, init?: RequestInit) => {
      for (let attempt = 1; attempt <= RETRYABLE_FETCH_ATTEMPTS; attempt++) {
        try {
          return await fetch(input, init);
        } catch (error) {
          if (attempt === RETRYABLE_FETCH_ATTEMPTS) throw error;
          await new Promise((resolve) => setTimeout(resolve, attempt * 300));
        }
      }
      throw new Error("unreachable");
    };

    return neonDb(url);
  }

  // Any other Postgres (local development, Docker): a normal TCP connection.
  // Both drivers expose the same Postgres query builder; type it as one.
  return drizzlePg({ connection: url, relations }) as unknown as ReturnType<typeof neonDb>;
}

function neonDb(url: string) {
  return drizzleNeon({ client: neon(url), relations });
}

export const db = createDb();
