import { Hono } from 'hono'

type Bindings = {
  DB: D1Database
}

const app = new Hono<{ Bindings: Bindings }>()
app.get('/', async (c) => {
  const { results } = await c.env.DB.prepare('SELECT * FROM recipes ORDER BY created_at DESC').all()
  const parsed = results.map((r: any) => ({
    ...r,
    ingredients: JSON.parse(r.ingredients),
    instructions: JSON.parse(r.instructions),
  }))
  return c.json(parsed)
})

// CREATE
app.post('/api/recipes', async (c) => {
  const body = await c.req.json()
  const { name, description, category, ingredients, instructions, cooking_time, servings } = body

  if (!name || !ingredients || !instructions) {
    return c.json({ error: 'name, ingredients, and instructions are required' }, 400)
  }

  const result = await c.env.DB.prepare(
    `INSERT INTO recipes (name, description, category, ingredients, instructions, cooking_time, servings)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).bind(
    name,
    description ?? null,
    category ?? null,
    JSON.stringify(ingredients),
    JSON.stringify(instructions),
    cooking_time ?? null,
    servings ?? null
  ).run()

  return c.json({ id: result.meta.last_row_id, ...body }, 201)
})

// READ ALL
app.get('/api/recipes', async (c) => {
  const { results } = await c.env.DB.prepare('SELECT * FROM recipes ORDER BY created_at DESC').all()
  const parsed = results.map((r: any) => ({
    ...r,
    ingredients: JSON.parse(r.ingredients),
    instructions: JSON.parse(r.instructions),
  }))
  return c.json(parsed)
})

// READ ONE
app.get('/api/recipes/:id', async (c) => {
  const id = c.req.param('id')
  const recipe = await c.env.DB.prepare('SELECT * FROM recipes WHERE id = ?').bind(id).first()

  if (!recipe) return c.json({ error: 'Recipe not found' }, 404)

  return c.json({
    ...recipe,
    ingredients: JSON.parse(recipe.ingredients as string),
    instructions: JSON.parse(recipe.instructions as string),
  })
})

// UPDATE
app.patch('/api/recipes/:id', async (c) => {
  const id = c.req.param('id')
  const body = await c.req.json()

  const existing = await c.env.DB.prepare('SELECT * FROM recipes WHERE id = ?').bind(id).first()
  if (!existing) return c.json({ error: 'Recipe not found' }, 404)

  const name = body.name ?? existing.name
  const description = body.description ?? existing.description
  const category = body.category ?? existing.category
  const ingredients = body.ingredients ? JSON.stringify(body.ingredients) : existing.ingredients
  const instructions = body.instructions ? JSON.stringify(body.instructions) : existing.instructions
  const cooking_time = body.cooking_time ?? existing.cooking_time
  const servings = body.servings ?? existing.servings

  await c.env.DB.prepare(
    `UPDATE recipes SET name=?, description=?, category=?, ingredients=?, instructions=?, cooking_time=?, servings=?, updated_at=CURRENT_TIMESTAMP
     WHERE id=?`
  ).bind(name, description, category, ingredients, instructions, cooking_time, servings, id).run()

  return c.json({
    id: Number(id),
    name,
    description,
    category,
    ingredients: JSON.parse(ingredients as string),
    instructions: JSON.parse(instructions as string),
    cooking_time,
    servings,
  })
})

// DELETE
app.delete('/api/recipes/:id', async (c) => {
  const id = c.req.param('id')
  const existing = await c.env.DB.prepare('SELECT id FROM recipes WHERE id = ?').bind(id).first()
  if (!existing) return c.json({ error: 'Recipe not found' }, 404)

  await c.env.DB.prepare('DELETE FROM recipes WHERE id = ?').bind(id).run()
  return c.json({ message: 'Recipe deleted' })
})

export default app
