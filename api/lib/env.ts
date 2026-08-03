import "dotenv/config";

type EnvSource = Record<string, string | undefined>;

function read(source: EnvSource, name: string): string {
  return source[name]?.trim() ?? "";
}

function readUrl(source: EnvSource, name: string): string {
  const value = read(source, name);
  if (!value) return "";

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`${name} must be a valid absolute URL`);
  }

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error(`${name} must use http or https`);
  }

  return value.replace(/\/+$/, "");
}

export function createEnv(source: EnvSource) {
  const isProduction = read(source, "NODE_ENV") === "production";
  const appId = read(source, "APP_ID");
  const appSecret = read(source, "APP_SECRET");
  const databaseUrl = read(source, "DATABASE_URL");
  const kimiAuthUrl = readUrl(source, "KIMI_AUTH_URL");
  const kimiOpenUrl = readUrl(source, "KIMI_OPEN_URL");

  if (isProduction) {
    const requiredValues = {
      APP_ID: appId,
      APP_SECRET: appSecret,
      DATABASE_URL: databaseUrl,
      KIMI_AUTH_URL: kimiAuthUrl,
      KIMI_OPEN_URL: kimiOpenUrl,
    };
    const missing = Object.entries(requiredValues)
      .filter(([, value]) => !value)
      .map(([name]) => name);

    if (missing.length > 0) {
      throw new Error(
        `Missing required environment variables: ${missing.join(", ")}`,
      );
    }
  }

  return {
    appId,
    appSecret,
    isProduction,
    databaseUrl,
    kimiAuthUrl,
    kimiOpenUrl,
    ownerUnionId: read(source, "OWNER_UNION_ID"),
    oauthEnabled: Boolean(appId && appSecret && kimiAuthUrl),
    aiEnabled: Boolean(appSecret && kimiOpenUrl),
    databaseEnabled: Boolean(databaseUrl),
  };
}

export const env = createEnv(process.env);
