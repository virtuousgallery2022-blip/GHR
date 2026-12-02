const crypto = require("node:crypto");

let databasePromise;

const json = (statusCode, body) => ({
  statusCode,
  headers: {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store"
  },
  body: JSON.stringify(body)
});

const clean = (value, max) => typeof value === "string"
  ? value.trim().replace(/[<>]/g, "").slice(0, max)
  : "";

const allowed = (value, values) => values.includes(value) ? value : null;

const getDatabase = async () => {
  if (!databasePromise) {
    databasePromise = import("@netlify/database").then(({ getDatabase: createDatabase }) => createDatabase());
  }
  return databasePromise;
};

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return json(405, { ok: false, error: "Method not allowed." });

  // RATE_LIMIT_SALT is preferred. If it is omitted, the server-only Netlify
  // Database connection URL is used as a private fallback salt.
  const rateLimitSalt = process.env.RATE_LIMIT_SALT || process.env.NETLIFY_DB_URL;
  if (!rateLimitSalt) return json(500, { ok: false, error: "Create the Netlify Database and add RATE_LIMIT_SALT in Site configuration, then redeploy." });

  let input;
  try {
    input = JSON.parse(event.body || "{}");
  } catch {
    return json(400, { ok: false, error: "Please send a valid form." });
  }

  // Honeypot: silently accept obvious bot submissions without storing them.
  if (clean(input.website, 80)) return json(200, { ok: true });

  const name = clean(input.name, 100);
  const phone = clean(input.phone, 30);
  const email = clean(input.email, 160) || null;
  const message = clean(input.message, 2000) || null;
  const arrivalDate = clean(input.arrival, 10) || null;
  const nights = allowed(clean(input.nights, 20), ["1 night", "2 nights", "3 nights", "4+ nights"]);
  const guests = allowed(clean(input.guests, 20), ["1 guest", "2 guests", "3–4 guests", "5+ guests"]);
  const tripType = allowed(clean(input.trip, 40), ["Wildlife safari", "Family vacation", "Pool retreat", "Celebration or group stay"]);

  if (
    name.length < 2 ||
    phone.length < 7 ||
    (email && !/^\S+@\S+\.\S+$/.test(email)) ||
    (arrivalDate && !/^\d{4}-\d{2}-\d{2}$/.test(arrivalDate))
  ) {
    return json(400, { ok: false, error: "Please check your name, phone, email and date." });
  }

  const headers = event.headers || {};
  const ip = (headers["x-nf-client-connection-ip"] || headers["x-forwarded-for"] || "unknown").split(",")[0].trim();
  const ipHash = crypto.createHash("sha256").update(`${rateLimitSalt}:${ip}`).digest("hex");
  const windowMinutes = Math.max(1, Number(process.env.RATE_LIMIT_WINDOW_MINUTES || 60));
  const maxRequests = Math.max(1, Number(process.env.RATE_LIMIT_MAX || 5));
  const since = new Date(Date.now() - windowMinutes * 60 * 1000).toISOString();
  const userAgent = clean(headers["user-agent"], 300) || null;

  try {
    const db = await getDatabase();
    const recent = await db.sql`
      SELECT id
      FROM contact_inquiries
      WHERE ip_hash = ${ipHash}
        AND created_at >= ${since}
      LIMIT ${maxRequests + 1}
    `;

    if (recent.length >= maxRequests) {
      return json(429, { ok: false, error: "Please wait a little before sending another enquiry." });
    }

    await db.sql`
      INSERT INTO contact_inquiries
        (name, phone, email, arrival_date, nights, guests, trip_type, message, ip_hash, user_agent)
      VALUES
        (${name}, ${phone}, ${email}, ${arrivalDate}, ${nights}, ${guests}, ${tripType}, ${message}, ${ipHash}, ${userAgent})
    `;
  } catch (error) {
    console.error("Netlify Database contact enquiry error", error);
    return json(500, { ok: false, error: "We could not save your enquiry. Please call or WhatsApp the resort." });
  }

  return json(201, { ok: true, message: "Thank you. Your enquiry has been sent." });
};
