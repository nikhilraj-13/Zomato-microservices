require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { createProxyMiddleware } = require("http-proxy-middleware");

const app = express();

app.use(cors());

app.get("/health", (req, res) => {
  res.json({
    service: "api-gateway",
    status: "OK"
  });
});

/**
 * Creates a proxy middleware that preserves the full original request path
 * because Express strips the mount prefix from req.url.
 */
const createServiceProxy = (target) =>
  createProxyMiddleware({
    target,
    changeOrigin: true,
    pathRewrite: (_path, req) => req.originalUrl
  });

const routes = [
  ["/api/auth", process.env.USER_ORDER_SERVICE_URL],
  ["/api/orders", process.env.USER_ORDER_SERVICE_URL],
  ["/api/restaurants", process.env.RESTAURANT_SERVICE_URL]
];

for (const [path, target] of routes) {
  app.use(path, createServiceProxy(target));
}

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`API Gateway running on port ${PORT}`);
});
