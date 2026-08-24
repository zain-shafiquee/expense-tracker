import { useEffect, useState } from 'react'
import './App.css'

const categories = [
  'Food',
  'Transport',
  'Housing',
  'Utilities',
  'Shopping',
  'Health',
  'Entertainment',
  'Travel',
  'Education',
  'Other',
]

const defaultExpenses = [
  { id: 1, name: 'Groceries', amount: 72.5, category: 'Food', date: '2026-08-10' },
  { id: 2, name: 'Fuel', amount: 48, category: 'Transport', date: '2026-08-08' },
  { id: 3, name: 'Internet bill', amount: 59.99, category: 'Utilities', date: '2026-08-05' },
]

const initialForm = {
  name: '',
  amount: '',
  category: 'Food',
  date: '',
}

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
})

function ExpenseSummary({ totalExpenses, expenseCount }) {
  const average = expenseCount ? totalExpenses / expenseCount : 0

  return (
    <div className="summary-grid">
      <div className="metric-card primary">
        <span>Total</span>
        <strong>{currencyFormatter.format(totalExpenses)}</strong>
      </div>
      <div className="metric-card">
        <span>Transactions</span>
        <strong>{expenseCount}</strong>
      </div>
      <div className="metric-card">
        <span>Average</span>
        <strong>{currencyFormatter.format(average)}</strong>
      </div>
    </div>
  )
}

function ExpenseList({ expenses, onDelete }) {
  if (expenses.length === 0) {
    return (
      <div className="empty-state">
        <p>No expenses added yet.</p>
        <span>Add your first expense to start tracking your spending.</span>
      </div>
    )
  }

  return (
    <ul className="expense-list">
      {expenses.map((expense) => (
        <li key={expense.id} className="expense-item">
          <div className="expense-main">
            <div className="expense-badge">{expense.category}</div>
            <div>
              <h3>{expense.name}</h3>
              <p>{new Date(expense.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
            </div>
          </div>

          <div className="expense-actions">
            <strong>{currencyFormatter.format(expense.amount)}</strong>
            <button type="button" onClick={() => onDelete(expense.id)} aria-label={`Delete ${expense.name}`}>
              Delete
            </button>
          </div>
        </li>
      ))}
    </ul>
  )
}

function App() {
  const [expenses, setExpenses] = useState(() => {
    try {
      const savedExpenses = localStorage.getItem('expense-tracker-items')
      return savedExpenses ? JSON.parse(savedExpenses) : defaultExpenses
    } catch (error) {
      return defaultExpenses
    }
  })

  const [formData, setFormData] = useState(initialForm)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    localStorage.setItem('expense-tracker-items', JSON.stringify(expenses))
  }, [expenses])

  const totalExpenses = expenses.reduce((sum, expense) => sum + Number(expense.amount), 0)

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previousValue) => ({
      ...previousValue,
      [name]: value,
    }))

    if (errors[name]) {
      setErrors((previousValue) => ({
        ...previousValue,
        [name]: '',
      }))
    }
  }

  const validateForm = () => {
    const nextErrors = {}

    if (!formData.name.trim()) {
      nextErrors.name = 'Expense name is required.'
    }

    if (!formData.amount || Number(formData.amount) <= 0) {
      nextErrors.amount = 'Enter a valid amount greater than zero.'
    }

    if (!formData.category) {
      nextErrors.category = 'Choose a category.'
    }

    if (!formData.date) {
      nextErrors.date = 'Please select a date.'
    }

    return nextErrors
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const nextErrors = validateForm()

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    const newExpense = {
      id: Date.now() + Math.random(),
      name: formData.name.trim(),
      amount: Number(formData.amount),
      category: formData.category,
      date: formData.date,
    }

    setExpenses((previousExpenses) => [newExpense, ...previousExpenses])
    setFormData(initialForm)
    setErrors({})
  }

  const handleDelete = (expenseId) => {
    setExpenses((previousExpenses) => previousExpenses.filter((expense) => expense.id !== expenseId))
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Personal finance dashboard</p>
          <h1>Expense Tracker</h1>
        </div>
        <div className="topbar-badge">
          <span className="dot" aria-hidden="true" />
          {expenses.length} entries
        </div>
      </header>

      <main className="dashboard">
        <section className="panel form-panel">
          <div className="panel-header">
            <h2>Add expense</h2>
            <span>Track your spending</span>
          </div>

          <form className="expense-form" onSubmit={handleSubmit} noValidate>
            <div className="field-group">
              <label htmlFor="name">Expense name</label>
              <input
                id="name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g., Bakery groceries"
                className={errors.name ? 'input-error' : ''}
              />
              {errors.name && <small className="error-text">{errors.name}</small>}
            </div>

            <div className="field-row">
              <div className="field-group">
                <label htmlFor="amount">Amount</label>
                <input
                  id="amount"
                  name="amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={formData.amount}
                  onChange={handleChange}
                  placeholder="0.00"
                  className={errors.amount ? 'input-error' : ''}
                />
                {errors.amount && <small className="error-text">{errors.amount}</small>}
              </div>

              <div className="field-group">
                <label htmlFor="date">Date</label>
                <input
                  id="date"
                  name="date"
                  type="date"
                  value={formData.date}
                  onChange={handleChange}
                  className={errors.date ? 'input-error' : ''}
                />
                {errors.date && <small className="error-text">{errors.date}</small>}
              </div>
            </div>

            <div className="field-group">
              <label htmlFor="category">Category</label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className={errors.category ? 'input-error' : ''}
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              {errors.category && <small className="error-text">{errors.category}</small>}
            </div>

            <button type="submit" className="submit-button">
              Add expense
            </button>
          </form>
        </section>

        <aside className="panel summary-panel">
          <div className="panel-header summary-header">
            <h2>Overview</h2>
            <span>This month</span>
          </div>
          <ExpenseSummary totalExpenses={totalExpenses} expenseCount={expenses.length} />
        </aside>
      </main>

      <section className="panel list-panel">
        <div className="panel-header">
          <h2>Recent expenses</h2>
          <span>{expenses.length} items</span>
        </div>

        <ExpenseList expenses={expenses} onDelete={handleDelete} />
      </section>
    </div>
  )
}

export default App
