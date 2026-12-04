const rawBaseUrl = process.env.BASE_URL ?? "http://localhost:3000";
const baseUrl = rawBaseUrl.replace(/\/+$/, "");

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

async function verifyHome() {
  const res = await fetch(`${baseUrl}/`);
  assert(res.status === 200, `GET / expected 200, got ${res.status}`);

  const html = await res.text();
  assert(
    html.includes("The Cloud Pundit"),
    'GET / body missing "The Cloud Pundit"',
  );
  assert(
    html.includes("guide to the Cloud and AI"),
    'GET / body missing tagline "guide to the Cloud and AI"',
  );

  console.log(`PASS  GET ${baseUrl}/ (200)`);
}

async function verifyHealth() {
  const res = await fetch(`${baseUrl}/api/health`);
  assert(res.status === 200, `GET /api/health expected 200, got ${res.status}`);

  const cacheControl = res.headers.get("cache-control") ?? "";
  assert(
    cacheControl.includes("no-store"),
    `GET /api/health expected Cache-Control to include no-store, got "${cacheControl}"`,
  );

  const body = await res.json();
  assert(body.status === "ok", `Expected status "ok", got ${body.status}`);
  assert(
    body.service === "thecloudpundit",
    `Expected service "thecloudpundit", got ${body.service}`,
  );
  assert(
    typeof body.timestamp === "string" && !Number.isNaN(Date.parse(body.timestamp)),
    `Expected valid ISO timestamp, got ${body.timestamp}`,
  );

  console.log(
    `PASS  GET ${baseUrl}/api/health (200, timestamp=${body.timestamp})`,
  );
}

try {
  await verifyHome();
  await verifyHealth();
  console.log("All smoke checks passed.");
} catch (error) {
  console.error(
    `FAIL  ${error instanceof Error ? error.message : String(error)}`,
  );
  process.exit(1);
}
