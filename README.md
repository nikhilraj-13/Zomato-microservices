# Zomato Microservices Backend

A simple Zomato-style food ordering backend built using **Node.js microservices**.

## Architecture

```text
                    Client / Postman
                          |
                          v
                   API Gateway
                     :4000
                    /     \
                   /       \
                  v         v
       User Order Service   Restaurant Service
             :5001                :5002
                |                    |
                v                    v
        MongoDB (users)     MongoDB (restaurants)
                |
                v
             RabbitMQ (order_events, optional if offline)
                |
                v
       Restaurant Service
```

## Services

- **API Gateway (`:4000`)** — Express + `http-proxy-middleware` routing `/api/auth`, `/api/orders`, and `/api/restaurants`.
- **User Order Service (`:5001`)** — Express, MongoDB (`mongoose` on `zomato_users`), JWT, `bcryptjs`, RabbitMQ (`amqplib`). Owns `users` and `orders` collections and publishes `order.created` / `order.cancelled` events.
- **Restaurant Service (`:5002`)** — Express, MongoDB (`mongoose` on `zomato_restaurants`), RabbitMQ (`amqplib`). Owns `restaurants` and `foods` collections and consumes `order_events`.

## Prerequisites

- Node.js & npm
- MongoDB (`mongodb://localhost:27017`)
- RabbitMQ (`amqp://localhost:5672`) — optional; services log a warning and continue without event messaging if RabbitMQ is not running.

## Install & Run

Install dependencies (if not already installed):

```bash
cd services/user-order-service && npm install
cd ../restaurant-service && npm install
cd ../../api-gateway && npm install
```

Start in order:

1. MongoDB (and RabbitMQ if available)
2. User Order Service:
   ```bash
   cd services/user-order-service && npm run dev
   ```
3. Restaurant Service:
   ```bash
   cd services/restaurant-service && npm run dev
   ```
4. API Gateway:
   ```bash
   cd api-gateway && npm run dev
   ```

## Endpoints (via `http://localhost:4000`)

- `GET /health` (also available on `:5001/health` and `:5002/health`)
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/restaurants`
- `GET /api/restaurants`
- `GET /api/restaurants/:id`
- `POST /api/restaurants/:restaurantId/foods`
- `GET /api/restaurants/:restaurantId/foods`
- `POST /api/orders` (Bearer JWT required)
- `GET /api/orders` (Bearer JWT required)
- `GET /api/orders/:id` (Bearer JWT required)
- `PATCH /api/orders/:id/cancel` (Bearer JWT required)
