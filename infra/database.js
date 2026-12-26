import { Client } from "pg";

async function query(queryObject) {
  let client;

  try {
    client = await getNewClient();
    const result = await client.query(queryObject);
    return result;
  } catch (error) {
    console.error(error);
    throw error;
  } finally {
    await client?.end();
  }
}

async function getNewClient() {
  const client = new Client(getClientConfig());

  await client.connect();
  return client;
}

function getClientConfig(env = process.env) {
  const connectionString = env.DATABASE_URL?.trim();

  if (connectionString) {
    const host = getHostFromConnectionString(connectionString);

    return {
      connectionString,
      ssl: getSSLValues(host, env),
    };
  }

  return {
    host: env.POSTGRES_HOST,
    port: Number(env.POSTGRES_PORT),
    user: env.POSTGRES_USER,
    database: env.POSTGRES_DB,
    password: env.POSTGRES_PASSWORD,
    ssl: getSSLValues(env.POSTGRES_HOST, env),
  };
}

function getHostFromConnectionString(connectionString) {
  try {
    return new URL(connectionString).hostname.replace(/^\[(.+)\]$/, "$1");
  } catch {
    return undefined;
  }
}

function getSSLValues(host, env = process.env) {
  if (env.POSTGRES_CA) {
    return {
      ca: env.POSTGRES_CA,
    };
  }

  if (env.POSTGRES_SSL === "true") {
    return true;
  }

  if (env.POSTGRES_SSL === "false") {
    return false;
  }

  const isLocalHost = ["localhost", "127.0.0.1", "::1"].includes(host);

  return env.NODE_ENV === "production" && !isLocalHost;
}

const database = {
  query,
  getNewClient,
  getClientConfig,
};

export default database;
