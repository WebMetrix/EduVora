import sql from "mssql";
import dotenv from "dotenv";

dotenv.config();

const pool = new sql.ConnectionPool(process.env.DATABASE_URL);
let connectPromise = null;

pool.on("error", (err) => {
  console.error("SQL Server Pool Error:", err?.message || err);
});

export async function ensureConnected(force = false) {
  if (!force && pool.connected) return pool;
  if (connectPromise) return connectPromise;

  connectPromise = (async () => {
    try {
      if (force && pool.connected) {
        try {
          await pool.close();
        } catch {
          // ignore close errors before reconnect
        }
      }
      if (!pool.connected) {
        await pool.connect();
        console.log("SQL Server Connected");
      }
      return pool;
    } finally {
      connectPromise = null;
    }
  })();

  return connectPromise;
}

const rawPoolRequest = pool.request.bind(pool);
pool.request = () => {
  const req = rawPoolRequest();
  for (const methodName of ["execute", "query"]) {
    const origMethod = req[methodName].bind(req);
    req[methodName] = async (...args) => {
      await ensureConnected();
      try {
        return await origMethod(...args);
      } catch (err) {
        const msg = String(err?.message || "");
        if (
          err?.code === "ECONNCLOSED" ||
          /Connection is closed|Connection lost/i.test(msg)
        ) {
          await ensureConnected(true);
          return await origMethod(...args);
        }
        throw err;
      }
    };
  }
  return req;
};

try {
  await ensureConnected();
} catch (err) {
  console.error("SQL Server Connection Error:", err);
  setTimeout(() => {
    ensureConnected().catch((retryErr) => {
      console.error("SQL Server Reconnect Retry Error:", retryErr?.message || retryErr);
    });
  }, 3000);
}

export default pool;
export { sql };