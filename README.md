# High-Performance Product Catalog API

This project is a RESTful API for a product catalog, demonstrating high-performance techniques including read-through caching using Redis, fixed window counter rate limiting, and PostgreSQL for persistent storage.

## Architecture

- **Node.js/Express**: API Server
- **PostgreSQL**: Primary Database
- **Redis**: In-memory caching and Rate Limiting State
- **Docker Compose**: Container Orchestration

## Prerequisites

- Docker and Docker Compose installed.

## Getting Started

1. **Clone and Configure**
   The `.env.example` file holds configuration. The `docker-compose.yml` mounts the required `.env` file or environment variables. By default, values are already mapped correctly in `docker-compose.yml`.

2. **Run with Docker Compose**
   ```bash
   docker-compose up -d --build
   ```

   This command will:
   - Build the Node.js API container.
   - Start PostgreSQL and execute `init.sql` to create schema and seed data.
   - Start Redis.
   - Ensure the API waits for DB and Redis to be healthy.

3. **Verify API**
   - API is running at `http://localhost:8080/api/v1/products`
   - Swagger Documentation is available at `http://localhost:8080/api/v1/docs`

## Key Features

- **Caching (Read-Through & Invalidation)**: GET requests cache data in Redis. Mutations (POST, PUT, DELETE) invalidate cached data to ensure consistency.
- **Rate Limiting**: Globally limits clients to 50 requests per 60 seconds (configurable via `.env`).
- **Data Validation**: Enforces schema rules (e.g., non-negative prices).

## Running Tests

To run the test suite locally (requires local Node.js environment):

1. Install dependencies: `npm install`
2. Make sure you have DB and Redis running. Easiest way is to keep docker-compose up, but change test env vars to point to localhost or run a dedicated test docker-compose.
3. For simplicity, the test suite is mocked/isolated for unit tests, and integration tests can be run if services are available.

```bash
npm run test
```

## API Endpoints

- `GET /api/v1/products` - List products (supports `limit` and `offset`)
- `GET /api/v1/products/:id` - Get single product
- `POST /api/v1/products` - Create product
- `PUT /api/v1/products/:id` - Update product
- `DELETE /api/v1/products/:id` - Delete product
