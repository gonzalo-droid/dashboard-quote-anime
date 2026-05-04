// One-time migration: assign `size` field to all quotes in Firebase.
// "short" = fits in a Lock Screen widget (≤ 80 chars), "medium" = everything else.
// Usage: node --env-file=.env.local scripts/migrate-size.mjs

import { initializeApp } from "firebase/app";
import { getDatabase, ref, get, set } from "firebase/database";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const SHORT_MAX = 80;

function calcSize(quoteText) {
  return quoteText.trim().length <= SHORT_MAX ? "short" : "medium";
}

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

const snapshot = await get(ref(db, "quotes"));
if (!snapshot.exists()) {
  console.log("No quotes found.");
  process.exit(0);
}

const data = snapshot.val();
const entries = Object.entries(data);

console.log(`Found ${entries.length} quotes. Updating...\n`);

let short = 0;
let medium = 0;

for (const [id, value] of entries) {
  const quoteText = value.quote ?? "";
  const size = calcSize(quoteText);
  const updated = { ...value, size };

  await set(ref(db, `quotes/${id}`), updated);

  const preview = quoteText.trim().slice(0, 60);
  console.log(`[${size.padEnd(6)}] (${quoteText.trim().length} chars) "${preview}${quoteText.trim().length > 60 ? "…" : ""}"`);

  if (size === "short") short++;
  else medium++;
}

console.log(`\nDone. short=${short}, medium=${medium}`);
process.exit(0);
