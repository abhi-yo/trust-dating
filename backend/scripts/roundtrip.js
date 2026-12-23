async function json(url, options = {}) {
  const response = await fetch(url, options);
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(`${options.method || "GET"} ${url} -> ${response.status} ${JSON.stringify(body)}`);
  }
  return body;
}

async function main() {
  const base = process.env.SYNC_BASE_URL || "http://127.0.0.1:8787";
  const health = await json(`${base}/health`);
  if (!health.ok) throw new Error("health check failed");

  const registered = await json(`${base}/v1/register`, { method: "POST" });
  if (!registered.syncKey) throw new Error("register did not return a sync key");

  await json(`${base}/v1/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ syncKey: registered.syncKey }),
  });

  const snapshot = {
    conversations: [
      {
        id: "conv-1",
        platform: "imessage",
        contact: "Alex",
        messages: [{ text: "hello", timestamp: 1, sender: "user" }],
        relationship_stage: "initial",
        first_interaction: 1,
        last_interaction: 2,
        trust_score: 0.7,
        conversation_health: 0.8,
        advice_history: [],
        updated_at: 100,
      },
    ],
    userProfiles: [
      {
        id: "default",
        preferences: { interests: ["coffee"] },
        dating_goals: ["meet people"],
        conversation_patterns: { message_length_preference: "short" },
        success_metrics: { conversations_started: 1 },
        learning_data: { successful_openers: [] },
        updated_at: 100,
      },
    ],
    insights: [
      {
        id: "insight-1",
        conversation_id: "conv-1",
        type: "advice",
        message: "Ask a follow-up",
        confidence: 0.9,
        timestamp: 3,
        acted_upon: false,
        updated_at: 3,
      },
    ],
  };

  const pushed = await json(`${base}/v1/sync`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${registered.syncKey}`,
    },
    body: JSON.stringify(snapshot),
  });

  if (pushed.conversations.length !== 1) throw new Error("conversation was not stored");
  if (pushed.userProfiles.length !== 1) throw new Error("profile was not stored");
  if (pushed.insights.length !== 1) throw new Error("insight was not stored");

  const pulled = await json(`${base}/v1/sync`, {
    headers: { Authorization: `Bearer ${registered.syncKey}` },
  });

  if (pulled.conversations[0].contact !== "Alex") {
    throw new Error("round trip contact mismatch");
  }
  if (pulled.insights[0].message !== "Ask a follow-up") {
    throw new Error("round trip insight mismatch");
  }

  console.log("sync round trip ok", {
    accountId: registered.accountId,
    conversations: pulled.conversations.length,
    profiles: pulled.userProfiles.length,
    insights: pulled.insights.length,
  });
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
