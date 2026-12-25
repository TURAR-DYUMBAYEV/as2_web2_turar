# Assignment 2 — Products REST API with Express

- Full name: Turar Dyumbayev
- Group: SE-2535
- Last digit of student ID: 4
- Variant: 4 (Products)
- Course: Web Technologies 2 (Back End), Astana IT University

The Assignment 1 API rebuilt with Express 5 in an MVC structure. Products are stored in `data/products.json`.

## Installation and running

Node.js 22 or newer is required.

```bash
npm install
npm start
```

Development mode with automatic restart:

```bash
npm run dev
```

The default address is `http://localhost:3000`. To use another port: `PORT=4000 npm start`.

## Endpoints

| Method | Path | Success | Errors | Description |
| --- | --- | --- | --- | --- |
| GET | `/` | 200 | — | API and student information |
| GET | `/api/products` | 200 | — | List products, optional `?category=` filter |
| GET | `/api/products/:id` | 200 | 404 | Get one product |
| POST | `/api/products` | 201 + `Location` | 400 | Create a product |
| PUT | `/api/products/:id` | 200 | 400, 404 | Replace a product |
| PATCH | `/api/products/:id` | 200 | 400, 404 | Update only the fields sent |
| DELETE | `/api/products/:id` | 204 | 404 | Delete a product |

An unsupported method on these paths returns 405 with an `Allow` header. An unknown path returns 404.

Fields: `name` (string, required), `category` (string, required), `price` (number ≥ 0, required), `inStock` (boolean, optional). The server sets `id`, `createdAt` and `updatedAt`.

## Architecture

Every request first gets an ID in `requestId`, is registered by `logger`, and has its JSON body parsed by `express.json()`. Then the router in `src/routes` matches the method and path; for POST, PUT and PATCH it runs the `validate` middleware with the rules from the model. The controller reads `req`, calls the model, chooses the status code and sends the JSON response. The model works with `data/products.json` and knows nothing about `req` or `res`. Requests that match no route reach `notFound`, and any thrown error, including one from async code, reaches `errorHandler`.

## What Express replaced

1. **Reading the body.** `parseBody()` collected the stream and called `JSON.parse`; now `express.json()` does it.
2. **Routing.** `router.js` compared `req.method` and the path with `if` statements and a regular expression; now `express.Router()` does it.
3. **Route parameters.** The id was cut out of the path with `substring()`; now it is `req.params.id`.
4. **Query parameters.** `new URL()` and `searchParams.get()` were needed for the filter; now it is `req.query.category`.
5. **Sending JSON.** `sendJson()` set the header and called `JSON.stringify`; now it is `res.status().json()`.
6. **Catching async errors.** The server wrapped every request in `try/catch`; Express 5 passes rejected promises to the error handler.

## Postman

Start the server, import `postman/assignment2.postman_collection.json` and run the requests in the listed order: "Create product" saves the id used by the next requests.

## AI usage statement

Claude (Anthropic) was used to write the code, this README and the Postman collection, based on my Assignment 1 project, and to test the API.
