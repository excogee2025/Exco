import express from "express";
import cors from "cors";
import morgan from "morgan";
import { env } from "./lib/env.js";
import { authRouter } from "./routes/auth.js";
import { networksRouter } from "./routes/networks.js";
import { bundlesRouter } from "./routes/bundles.js";
import { ordersRouter } from "./routes/orders.js";
import { walletRouter } from "./routes/wallet.js";
import { transactionsRouter } from "./routes/transactions.js";
import { adminRouter } from "./routes/admin.js";

const app = express();

app.use(cors({ origin: env.CLIENT_ORIGIN.split(","), credentials: true }));
app.use(express.json());
app.use(morgan("dev"));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "data-bundle-hub", time: new Date().toISOString() });
});

app.use("/api/auth", authRouter);
app.use("/api/networks", networksRouter);
app.use("/api/bundles", bundlesRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/wallet", walletRouter);
app.use("/api/transactions", transactionsRouter);
app.use("/api/admin", adminRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  },
);

app.listen(env.PORT, () => {
  console.log(`API running on http://localhost:${env.PORT}`);
});
