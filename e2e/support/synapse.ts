import { randomBytes } from "node:crypto";

// Helpers that talk to Synapse directly, so tests can seed data without clicking through the UI.
const SYNAPSE_URL = process.env.E2E_SYNAPSE_URL ?? "http://127.0.0.1:8008";

export const ADMIN_USER = process.env.SYNAPSE_E2E_ADMIN_USER ?? "admin";
export const ADMIN_PASSWORD = process.env.SYNAPSE_E2E_ADMIN_PASSWORD ?? "supersecret";
// The homeserver URL as typed into the login form of the browser.
export const HOMESERVER_URL = process.env.E2E_HOMESERVER_URL ?? "http://localhost:8008";
export const SERVER_NAME = process.env.E2E_SERVER_NAME ?? "localhost";

let cachedToken: string | undefined;

const request = async <T>(method: string, path: string, body?: unknown, token?: string): Promise<T> => {
  const response = await fetch(`${SYNAPSE_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error(`${method} ${path} failed: HTTP ${response.status} ${await response.text()}`);
  }
  return (await response.json()) as T;
};

/** Returns a (cached) access token of the e2e admin account. */
export const adminToken = async (): Promise<string> => {
  if (!cachedToken) {
    const login = await request<{ access_token: string }>("POST", "/_matrix/client/v3/login", {
      type: "m.login.password",
      identifier: { type: "m.id.user", user: ADMIN_USER },
      password: ADMIN_PASSWORD,
    });
    cachedToken = login.access_token;
  }
  return cachedToken;
};

const admin = async <T>(method: string, path: string, body?: unknown): Promise<T> =>
  request<T>(method, path, body, await adminToken());

/** A name that is unique per call, so tests stay independent of each other and of earlier runs. */
export const uniqueName = (prefix: string): string =>
  `${prefix}${Date.now().toString(36)}${randomBytes(3).toString("hex")}`;

export const userId = (localpart: string): string => `@${localpart}:${SERVER_NAME}`;

export const serverVersion = async (): Promise<string> =>
  (await admin<{ server_version: string }>("GET", "/_synapse/admin/v1/server_version")).server_version;

export const createUser = async ({
  localpart,
  displayname,
  password = "e2e-password-1234",
  isAdmin = false,
}: {
  localpart: string;
  displayname?: string;
  password?: string;
  isAdmin?: boolean;
}): Promise<string> => {
  const id = userId(localpart);
  await admin("PUT", `/_synapse/admin/v2/users/${encodeURIComponent(id)}`, {
    password,
    displayname,
    admin: isAdmin,
  });
  return id;
};

export interface SynapseUser {
  name: string;
  displayname: string | null;
  deactivated: boolean;
  admin: boolean;
}

export const getUser = async (id: string): Promise<SynapseUser> =>
  admin<SynapseUser>("GET", `/_synapse/admin/v2/users/${encodeURIComponent(id)}`);

export const userExists = async (id: string): Promise<boolean> => {
  try {
    await getUser(id);
    return true;
  } catch {
    return false;
  }
};

// Synapse fills in the name and alias that the admin API reports a moment after the room exists
const waitForRoomDetails = async (roomId: string, name: string, alias?: string): Promise<void> => {
  for (let attempt = 0; attempt < 50; attempt++) {
    const room = await admin<{ name: string | null; canonical_alias: string | null }>(
      "GET",
      `/_synapse/admin/v1/rooms/${encodeURIComponent(roomId)}`
    );
    if (room.name === name && (!alias || room.canonical_alias === `#${alias}:${SERVER_NAME}`)) return;
    await new Promise(resolve => setTimeout(resolve, 200));
  }
  throw new Error(`Room ${roomId} did not show up with name "${name}" in time`);
};

export const createRoom = async ({ name, alias }: { name: string; alias?: string }): Promise<string> => {
  const room = await admin<{ room_id: string }>("POST", "/_matrix/client/v3/createRoom", {
    name,
    room_alias_name: alias,
    preset: "public_chat",
    visibility: "private",
  });
  await waitForRoomDetails(room.room_id, name, alias);
  return room.room_id;
};

export const roomExists = async (roomId: string): Promise<boolean> => {
  try {
    await admin("GET", `/_synapse/admin/v1/rooms/${encodeURIComponent(roomId)}`);
    return true;
  } catch {
    return false;
  }
};

export const isInRoomDirectory = async (roomId: string): Promise<boolean> =>
  (await admin<{ visibility: string }>("GET", `/_matrix/client/v3/directory/list/room/${encodeURIComponent(roomId)}`))
    .visibility === "public";

export const createRegistrationToken = async (token: string, usesAllowed = 5): Promise<void> => {
  await admin("POST", "/_synapse/admin/v1/registration_tokens/new", { token, uses_allowed: usesAllowed });
};

export const registrationTokenExists = async (token: string): Promise<boolean> => {
  try {
    await admin("GET", `/_synapse/admin/v1/registration_tokens/${encodeURIComponent(token)}`);
    return true;
  } catch {
    return false;
  }
};
