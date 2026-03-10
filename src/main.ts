import './style.css'

type Todo = {
  id: number
  text: string
  done: boolean
}

const app = document.querySelector<HTMLDivElement>('#app')

if (!app) {
  throw new Error('Could not find #app element')
}

const todos: Todo[] = []

app.innerHTML = `
  <main class="todo-app">
    <h1>Simple To-Do App</h1>
    <form id="todo-form" class="todo-form">
      <input
        id="todo-input"
        type="text"
        placeholder="What do you need to do?"
        autocomplete="off"
      />
      <button type="submit">Add</button>
    </form>
    <ul id="todo-list" class="todo-list"></ul>
  </main>
`

const todoForm = document.querySelector<HTMLFormElement>('#todo-form')
const todoInput = document.querySelector<HTMLInputElement>('#todo-input')
const todoList = document.querySelector<HTMLUListElement>('#todo-list')

if (!todoForm || !todoInput || !todoList) {
  throw new Error('Could not find required to-do elements')
}

const form = todoForm
const input = todoInput
const list = todoList

function renderTodos() {
  list.innerHTML = ''

  if (todos.length === 0) {
    list.innerHTML = '<li class="empty-state">No tasks yet.</li>'
    return
  }

  for (const todo of todos) {
    const item = document.createElement('li')
    item.className = 'todo-item'

    const text = document.createElement('span')
    text.textContent = todo.text
    if (todo.done) {
      text.classList.add('done')
    }

    const actions = document.createElement('div')
    actions.className = 'todo-actions'

    const toggleButton = document.createElement('button')
    toggleButton.textContent = todo.done ? 'Undo' : 'Done'
    toggleButton.type = 'button'
    toggleButton.addEventListener('click', () => {
      todo.done = !todo.done
      renderTodos()
    })

    const deleteButton = document.createElement('button')
    deleteButton.textContent = 'Delete'
    deleteButton.type = 'button'
    deleteButton.className = 'delete-button'
    deleteButton.addEventListener('click', () => {
      const index = todos.findIndex((t) => t.id === todo.id)
      if (index >= 0) {
        todos.splice(index, 1)
      }
      renderTodos()
    })

    actions.append(toggleButton, deleteButton)
    item.append(text, actions)
    list.append(item)
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault()

  const text = input.value.trim()
  if (text.length === 0) {
    return
  }

  todos.push({
    id: Date.now(),
    text,
    done: false,
  })

  input.value = ''
  input.focus()
  renderTodos()
})

renderTodos()
