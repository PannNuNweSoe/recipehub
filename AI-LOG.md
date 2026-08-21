# AI Development Log

## 1. API Design

### Prompt

Design a REST API for a recipe application using React + Vite, TypeScript, Hono, Cloudflare Workers, and Cloudflare D1. The API should support creating, reading, updating, and deleting recipes. A recipe has a name, description, category, ingredients, instructions, cooking time, servings, and timestamps.

### AI Suggestion

Use the following endpoints:

- `GET /api/recipes` to list recipes
- `GET /api/recipes/:id` to retrieve one recipe
- `POST /api/recipes` to create a recipe
- `PATCH /api/recipes/:id` to update a recipe
- `DELETE /api/recipes/:id` to delete a recipe

Store `ingredients` and `instructions` as JSON strings in D1, then parse them before returning API responses. Use parameterized SQL statements with Hono's D1 binding.

### My Decision

Accepted with modifications.

### Why

The design matches the application workflow and the existing Cloudflare stack. D1 stores the two list fields as text, while the API exposes them as arrays for the React frontend. The required fields are validated when creating a recipe, and missing recipe IDs return `404 Not Found`.

---

## 2. Implementation

### Task

Build the RecipeHub backend and connect it to the React frontend.

### Prompt

Implement the recipe CRUD API with Hono and Cloudflare D1. Use TypeScript, validate required input, safely bind SQL parameters, serialize array fields for storage, deserialize them for responses, and connect the frontend with same-origin `fetch` requests.

### What AI Generated

The implementation includes:

- A Hono application with a typed D1 `DB` binding.
- A root route that returns the newest recipes.
- CRUD routes under `/api/recipes`.
- JSON serialization for `ingredients` and `instructions` before insertion or update.
- JSON parsing for those fields in list and detail responses.
- `400` responses for missing required create fields.
- `404` responses when a recipe does not exist.
- Parameterized SQL queries for recipe IDs and values.
- React requests using relative URLs such as `/api/recipes`.

### What I Changed

I adapted the generic workshop example from tasks to recipes. I used the `recipes` table defined in `schema.sql`, added recipe-specific fields, and connected the existing React form to the API. The frontend converts newline-separated form values into arrays and uses `POST`, `PATCH`, and `DELETE` requests as appropriate.

---

## 3. Debugging

### Problem

No specific debugging incident or complete error transcript was included in the available project notes.

### Error

No verified error was recorded.

### AI Diagnosis

The implementation should be checked first at the API and database boundary if requests fail. Likely areas include an unapplied D1 schema, an incorrect `DB` binding, malformed JSON in `ingredients` or `instructions`, or a mismatch between the frontend payload and the API contract.

### Actual Root Cause

Not documented in the available materials.

### Fix

No debugging fix can be attributed without an observed error. The current implementation uses a D1 binding named `DB`, parameterized SQL, and JSON conversion for the array fields.

---

## 4. Testing

### Tests Suggested by AI

The compact API test plan should cover:

- `GET /api/recipes` returns a list.
- `GET /api/recipes/:id` returns an existing recipe.
- `POST /api/recipes` creates a recipe and returns `201`.
- `PATCH /api/recipes/:id` updates an existing recipe.
- `DELETE /api/recipes/:id` removes an existing recipe.
- A `POST` request missing `name`, `ingredients`, or `instructions` returns `400`.
- A request for a nonexistent recipe returns `404`.
- Ingredients and instructions are returned as arrays.
- SQL values and IDs are handled through parameter binding.
- The React frontend can load, create, edit, and delete recipes through same-origin requests.

### Tests I Actually Ran

No automated test suite is configured in `package.json`. The repository contains development, deployment, and Cloudflare type-generation scripts, but no test script. Manual API and production verification should be recorded here after running the commands from the workshop, including local CRUD checks, invalid-input checks, remote D1 verification, and production GET/POST checks.

---

## 5. Reflection

### What did AI do well?

AI helped structure the API around a clear REST contract, connected the Hono routes to the D1 binding, and identified the need to serialize list fields for storage. It also encouraged checking both successful requests and invalid input instead of stopping after the UI appeared to work.

### What did AI get wrong?

The original workshop examples use a task-management API, so they did not directly match this recipe application. They also described test and deployment steps without providing evidence that those steps had actually been run for this project.

### What engineering decisions did I make myself?

I chose the recipe-specific schema and field names, decided that ingredients and instructions should be edited one item per line in the form, selected `PATCH` for partial updates, and kept frontend requests relative so the same code can work locally and in production. I also kept the existing project structure and Cloudflare D1 deployment approach.
