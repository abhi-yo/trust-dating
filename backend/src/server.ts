import crypto from "crypto";
import http from "http";
import { Pool } from "pg";
import { URL } from "url";

const PORT = Number(process.env.PORT || 8787);
const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error("DATABASE_URL is required on the backend");
  process.exit(1);
}

const pool = new Pool({ connectionString: DATABASE_URL, max: 5 });

type Json = Record<string, unknown> | unknown[] | string | number | boolean | null;

function hashSyncKey(syncKey: string): string {
  return crypto.createHash("sha256").update(syncKey).digest("hex");
}

function send(res: http.ServerResponse, status: number, body: Json) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Authorization, Content-Type",
    "Access-Control-Allow-Methods": "GET,POST,PUT,OPTIONS",
  });
  res.end(payload);
}

function readBody(req: http.IncomingMessage): Promise<any> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (chunk) => chunks.push(Buffer.from(chunk)));
    req.on("end", () => {
      if (!chunks.length) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch (error) {
        reject(error);
      }
    });
    req.on("error", reject);
  });
}

async function accountIdFromAuth(req: http.IncomingMessage): Promise<string | null> {
  const header = req.headers.authorization || "";
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (!match) return null;
  const hash = hashSyncKey(match[1].trim());
  const result = await pool.query(
    "SELECT id FROM sync_accounts WHERE sync_key_hash = $1",
    [hash]
  );
  return result.rows[0]?.id || null;
}

async function snapshotFor(accountId: string) {
  const [conversations, profiles, insights] = await Promise.all([
    pool.query(
      `SELECT id, platform, contact, messages, profile, relationship_stage,
              first_interaction, last_interaction, trust_score, conversation_health,
              advice_history, updated_at
         FROM conversations WHERE account_id = $1`,
      [accountId]
    ),
    pool.query(
      `SELECT id, preferences, dating_goals, conversation_patterns, success_metrics,
              learning_data, updated_at
         FROM user_profiles WHERE account_id = $1`,
      [accountId]
    ),
    pool.query(
      `SELECT id, conversation_id, type, message, confidence, timestamp,
              acted_upon, effectiveness, updated_at
         FROM dating_insights WHERE account_id = $1`,
      [accountId]
    ),
  ]);

  return {
    conversations: conversations.rows,
    userProfiles: profiles.rows,
    insights: insights.rows,
  };
}

async function upsertSnapshot(accountId: string, body: any) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    for (const conversation of body.conversations || []) {
      await client.query(
        `INSERT INTO conversations (
           account_id, id, platform, contact, messages, profile, relationship_stage,
           first_interaction, last_interaction, trust_score, conversation_health,
           advice_history, updated_at
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
         ON CONFLICT (account_id, id) DO UPDATE SET
           platform = EXCLUDED.platform,
           contact = EXCLUDED.contact,
           messages = EXCLUDED.messages,
           profile = EXCLUDED.profile,
           relationship_stage = EXCLUDED.relationship_stage,
           first_interaction = EXCLUDED.first_interaction,
           last_interaction = EXCLUDED.last_interaction,
           trust_score = EXCLUDED.trust_score,
           conversation_health = EXCLUDED.conversation_health,
           advice_history = EXCLUDED.advice_history,
           updated_at = EXCLUDED.updated_at
         WHERE conversations.updated_at <= EXCLUDED.updated_at`,
        [
          accountId,
          conversation.id,
          conversation.platform,
          conversation.contact,
          JSON.stringify(conversation.messages || []),
          conversation.profile ? JSON.stringify(conversation.profile) : null,
          conversation.relationship_stage || "initial",
          conversation.first_interaction,
          conversation.last_interaction,
          conversation.trust_score ?? 0.5,
          conversation.conversation_health ?? 0.5,
          JSON.stringify(conversation.advice_history || []),
          conversation.updated_at || Date.now(),
        ]
      );
    }

    for (const profile of body.userProfiles || []) {
      await client.query(
        `INSERT INTO user_profiles (
           account_id, id, preferences, dating_goals, conversation_patterns,
           success_metrics, learning_data, updated_at
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
         ON CONFLICT (account_id, id) DO UPDATE SET
           preferences = EXCLUDED.preferences,
           dating_goals = EXCLUDED.dating_goals,
           conversation_patterns = EXCLUDED.conversation_patterns,
           success_metrics = EXCLUDED.success_metrics,
           learning_data = EXCLUDED.learning_data,
           updated_at = EXCLUDED.updated_at
         WHERE user_profiles.updated_at <= EXCLUDED.updated_at`,
        [
          accountId,
          profile.id,
          JSON.stringify(profile.preferences || {}),
          JSON.stringify(profile.dating_goals || []),
          JSON.stringify(profile.conversation_patterns || {}),
          JSON.stringify(profile.success_metrics || {}),
          JSON.stringify(profile.learning_data || {}),
          profile.updated_at || Date.now(),
        ]
      );
    }

    for (const insight of body.insights || []) {
      await client.query(
        `INSERT INTO dating_insights (
           account_id, id, conversation_id, type, message, confidence, timestamp,
           acted_upon, effectiveness, updated_at
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
         ON CONFLICT (account_id, id) DO UPDATE SET
           conversation_id = EXCLUDED.conversation_id,
           type = EXCLUDED.type,
           message = EXCLUDED.message,
           confidence = EXCLUDED.confidence,
           timestamp = EXCLUDED.timestamp,
           acted_upon = EXCLUDED.acted_upon,
           effectiveness = EXCLUDED.effectiveness,
           updated_at = EXCLUDED.updated_at
         WHERE dating_insights.updated_at <= EXCLUDED.updated_at`,
        [
          accountId,
          insight.id,
          insight.conversation_id,
          insight.type,
          insight.message,
          insight.confidence,
          insight.timestamp,
          Boolean(insight.acted_upon),
          insight.effectiveness ?? null,
          insight.updated_at || insight.timestamp || Date.now(),
        ]
      );
    }

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

const server = http.createServer(async (req, res) => {
  try {
    if (!req.url || !req.method) {
      send(res, 400, { error: "Bad request" });
      return;
    }

    if (req.method === "OPTIONS") {
      send(res, 204, {});
      return;
    }

    const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);

    if (req.method === "GET" && url.pathname === "/health") {
      await pool.query("SELECT 1");
      send(res, 200, { ok: true, service: "datetrust-sync" });
      return;
    }

    if (req.method === "POST" && url.pathname === "/v1/register") {
      const syncKey = crypto.randomBytes(24).toString("hex");
      const accountId = crypto.randomUUID();
      await pool.query(
        "INSERT INTO sync_accounts (id, sync_key_hash) VALUES ($1, $2)",
        [accountId, hashSyncKey(syncKey)]
      );
      send(res, 201, { accountId, syncKey });
      return;
    }

    if (req.method === "POST" && url.pathname === "/v1/login") {
      const body = await readBody(req);
      const syncKey = String(body.syncKey || "").trim();
      if (!syncKey) {
        send(res, 400, { error: "syncKey is required" });
        return;
      }
      const result = await pool.query(
        "SELECT id FROM sync_accounts WHERE sync_key_hash = $1",
        [hashSyncKey(syncKey)]
      );
      if (!result.rowCount) {
        send(res, 401, { error: "Invalid sync key" });
        return;
      }
      send(res, 200, { accountId: result.rows[0].id });
      return;
    }

    if (url.pathname === "/v1/sync") {
      const accountId = await accountIdFromAuth(req);
      if (!accountId) {
        send(res, 401, { error: "Unauthorized" });
        return;
      }

      if (req.method === "GET") {
        send(res, 200, await snapshotFor(accountId));
        return;
      }

      if (req.method === "PUT") {
        const body = await readBody(req);
        await upsertSnapshot(accountId, body);
        send(res, 200, await snapshotFor(accountId));
        return;
      }
    }

    send(res, 404, { error: "Not found" });
  } catch (error: any) {
    console.error(error);
    send(res, 500, { error: error.message || "Server error" });
  }
});

server.listen(PORT, () => {
  console.log(`DateTrust sync backend listening on ${PORT}`);
});
