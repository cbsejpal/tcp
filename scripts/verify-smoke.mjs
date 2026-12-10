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

try {
  await verifyHome();
  console.log("All smoke checks passed.");
} catch (error) {
  console.error(
    `FAIL  ${error instanceof Error ? error.message : String(error)}`,
  );
  process.exit(1);
}
