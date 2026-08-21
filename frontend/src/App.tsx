import { useEffect, useState } from 'react'
import './App.css'

type Recipe = {
  id: number
  name: string
  description: string | null
  category: string | null
  ingredients: string[]
  instructions: string[]
  cooking_time: number | null
  servings: number | null
}

const emptyForm = {
  name: '',
  description: '',
  category: '',
  ingredients: '',
  instructions: '',
  cooking_time: '',
  servings: '',
}

function App() {
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState(emptyForm)

  const loadRecipes = async () => {
    setLoading(true)
    const res = await fetch('/api/recipes')
    const data = await res.json()
    setRecipes(data)
    setLoading(false)
  }

  useEffect(() => {
    loadRecipes()
  }, [])

  const resetForm = () => {
    setForm(emptyForm)
    setEditingId(null)
    setShowForm(false)
  }

  const startEdit = (r: Recipe) => {
    setForm({
      name: r.name,
      description: r.description ?? '',
      category: r.category ?? '',
      ingredients: r.ingredients.join('\n'),
      instructions: r.instructions.join('\n'),
      cooking_time: r.cooking_time?.toString() ?? '',
      servings: r.servings?.toString() ?? '',
    })
    setEditingId(r.id)
    setShowForm(true)
  }

  const submitForm = async (e: React.FormEvent) => {
    e.preventDefault()
    const payload = {
      name: form.name,
      description: form.description || null,
      category: form.category || null,
      ingredients: form.ingredients.split('\n').map((s) => s.trim()).filter(Boolean),
      instructions: form.instructions.split('\n').map((s) => s.trim()).filter(Boolean),
      cooking_time: form.cooking_time ? Number(form.cooking_time) : null,
      servings: form.servings ? Number(form.servings) : null,
    }

    if (editingId) {
      await fetch(`/api/recipes/${editingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
    } else {
      await fetch('/api/recipes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
    }

    resetForm()
    loadRecipes()
  }

  const deleteRecipe = async (id: number) => {
    if (!confirm('Delete this recipe?')) return
    await fetch(`/api/recipes/${id}`, { method: 'DELETE' })
    loadRecipes()
  }

  return (
    <div className="page">
      <header className="topbar">
        <div>
          <p className="eyebrow">Your recipe box</p>
          <h1>RecipeHub</h1>
        </div>
        <button className="btn-accent" onClick={() => { resetForm(); setShowForm(true) }}>
          + New recipe
        </button>
      </header>

      {showForm && (
        <form className="card form-card" onSubmit={submitForm}>
          <h2>{editingId ? 'Edit recipe' : 'New recipe'}</h2>
          <label>
            Name
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </label>
          <label>
            Description
            <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </label>
          <label>
            Category
            <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
          </label>
          <div className="row">
            <label>
              Cooking time (min)
              <input type="number" value={form.cooking_time} onChange={(e) => setForm({ ...form, cooking_time: e.target.value })} />
            </label>
            <label>
              Servings
              <input type="number" value={form.servings} onChange={(e) => setForm({ ...form, servings: e.target.value })} />
            </label>
          </div>
          <label>
            Ingredients <span className="hint">(one per line)</span>
            <textarea required rows={4} value={form.ingredients} onChange={(e) => setForm({ ...form, ingredients: e.target.value })} />
          </label>
          <label>
            Instructions <span className="hint">(one step per line)</span>
            <textarea required rows={4} value={form.instructions} onChange={(e) => setForm({ ...form, instructions: e.target.value })} />
          </label>
          <div className="form-actions">
            <button type="button" className="btn-ghost" onClick={resetForm}>Cancel</button>
            <button type="submit" className="btn-accent">{editingId ? 'Save changes' : 'Add recipe'}</button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="empty">Loading recipes…</p>
      ) : recipes.length === 0 ? (
        <div className="empty-state">
          <p>Your recipe box is empty.</p>
          <p className="hint">Add your first recipe to get started.</p>
        </div>
      ) : (
        <div className="grid">
          {recipes.map((r, i) => (
            <article className={`card recipe-card ${i % 2 === 0 ? 'tilt-left' : 'tilt-right'}`} key={r.id}>
              {r.category && <span className="stamp">{r.category}</span>}
              <h3>{r.name}</h3>
              {r.description && <p className="desc">{r.description}</p>}
              <div className="meta">
                {r.cooking_time && <span>{r.cooking_time} min</span>}
                {r.servings && <span>Serves {r.servings}</span>}
              </div>
              <div className="section">
                <p className="label">Ingredients</p>
                <ul>{r.ingredients.map((ing, idx) => <li key={idx}>{ing}</li>)}</ul>
              </div>
              <div className="section">
                <p className="label">Instructions</p>
                <ol>{r.instructions.map((step, idx) => <li key={idx}>{step}</li>)}</ol>
              </div>
              <div className="card-actions">
                <button className="btn-ghost" onClick={() => startEdit(r)}>Edit</button>
                <button className="btn-danger" onClick={() => deleteRecipe(r.id)}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

export default App