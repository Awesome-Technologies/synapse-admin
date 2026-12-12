import fs from "node:fs";

const filePath = process.argv[2];

if (!filePath) {
  throw new Error("Usage: node configure-synapse.mjs <homeserver.yaml>");
}

const upsertScalar = (content, key, value) => {
  const pattern = new RegExp(`^${key}:.*$`, "m");
  const line = `${key}: ${value}`;
  return pattern.test(content) ? content.replace(pattern, line) : `${content.trimEnd()}\n${line}\n`;
};

const removeScalar = (content, key) => content.replace(new RegExp(`^${key}:.*\n`, "m"), "");

// Replaces a top-level key and its indented block, or appends the block if the key is missing.
const upsertBlock = (content, key, block) => {
  const pattern = new RegExp(`^${key}:.*\\n(?:[ \\t].*\\n)*`, "m");
  return pattern.test(content) ? content.replace(pattern, block) : `${content.trimEnd()}\n${block}`;
};

// The tests sign in and create data from one address in quick succession; the default rate limits would answer
// with HTTP 429.
const relaxedRateLimit = "per_second: 1000\n  burst_count: 1000\n";
const rateLimitBlock = (key, subkeys = []) =>
  subkeys.length
    ? `${key}:\n${subkeys.map(name => `  ${name}:\n    per_second: 1000\n    burst_count: 1000\n`).join("")}`
    : `${key}:\n  ${relaxedRateLimit}`;

let content = fs.readFileSync(filePath, "utf8");

content = removeScalar(content, "registration_shared_secret");
content = upsertScalar(content, "enable_registration", "false");
content = upsertScalar(content, "registration_shared_secret_path", '"/data/registration_shared_secret"');
content = upsertScalar(content, "suppress_key_server_warning", "true");
content = upsertBlock(content, "trusted_key_servers", "trusted_key_servers: []\n");
content = upsertBlock(content, "rc_login", rateLimitBlock("rc_login", ["address", "account", "failed_attempts"]));
content = upsertBlock(content, "rc_message", rateLimitBlock("rc_message"));
// Synapse refuses to publish rooms in the room directory unless a rule allows it
content = upsertBlock(
  content,
  "room_list_publication_rules",
  'room_list_publication_rules:\n  - user_id: "*"\n    alias: "*"\n    room_id: "*"\n    action: allow\n'
);
content = upsertBlock(content, "rc_room_creation", rateLimitBlock("rc_room_creation"));
// Creating a room joins its creator, which is rate limited as well
content = upsertBlock(content, "rc_joins", rateLimitBlock("rc_joins", ["local", "remote"]));
content = upsertBlock(content, "rc_invites", rateLimitBlock("rc_invites", ["per_room", "per_user", "per_issuer"]));

fs.writeFileSync(filePath, content);
