import { useEffect, useState } from 'react'
import './App.css'

const API = '/api/tasks/'

export default function App() {
  const [tasks, setTasks] = useState([])
  const [title, setTitle] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')

  async function loadTasks() {
    try {
      const res = await fetch(API)
      if (!res.ok) throw new Error()
      setTasks(await res.json())
      setError('')
    } catch {
      setError('Could not load tasks. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTasks()
  }, [])

  async function addTask(e) {
    e.preventDefault()
    if (!title.trim()) {
      setFormError('Please enter a task title.')
      return
    }
    try {
      const res = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        setFormError(data.title?.[0] || 'Could not add the task.')
        return
      }
      setTitle('')
      setFormError('')
      loadTasks()
    } catch {
      setFormError('Could not reach the server.')
    }
  }

  async function toggleTask(task) {
    try {
      const res = await fetch(`${API}${task.id}/`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !task.completed }),
      })
      if (!res.ok) throw new Error()
      loadTasks()
    } catch {
      setError('Could not update the task.')
    }
  }

  async function deleteTask(task) {
    if (!window.confirm(`Delete "${task.title}"?`)) return
    try {
      const res = await fetch(`${API}${task.id}/`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      loadTasks()
    } catch {
      setError('Could not delete the task.')
    }
  }

  const completed = tasks.filter((t) => t.completed).length
  const pending = tasks.length - completed

  return (
    <main className="app">
      <header>
        <h1>Task Tracker</h1>
        <p className="summary">
          {pending} pending / {completed} completed
        </p>
      </header>

      <form className="add-form" onSubmit={addTask}>
        <input
          type="text"
          value={title}
          maxLength={200}
          placeholder="Enter a task title"
          aria-label="Task title"
          onChange={(e) => {
            setTitle(e.target.value)
            setFormError('')
          }}
        />
        <button type="submit">Add task</button>
      </form>
      {formError && <p className="message error">{formError}</p>}
      {error && <p className="message error">{error}</p>}

      {loading ? (
        <p className="message">Loading tasks...</p>
      ) : tasks.length === 0 ? (
        <p className="message">No tasks yet. Add your first one above.</p>
      ) : (
        <ul className="task-list">
          {tasks.map((task) => (
            <li key={task.id} className="task">
              <span className={task.completed ? 'title done' : 'title'}>
                {task.title}
              </span>
              <span className={task.completed ? 'badge done' : 'badge'}>
                {task.completed ? 'Completed' : 'Pending'}
              </span>
              <div className="actions">
                <button className="secondary" onClick={() => toggleTask(task)}>
                  {task.completed ? 'Reopen' : 'Complete'}
                </button>
                <button className="danger" onClick={() => deleteTask(task)}>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}