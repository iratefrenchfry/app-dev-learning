import './style.css'

type Todo = {
  id: number
  text: string
  done: boolean
}

type Point = {
  x: number
  y: number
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

    <section class="snake-panel">
      <div class="snake-top">
        <h2>Mini Snake</h2>
        <div id="snake-score" class="snake-score">Score: 0</div>
      </div>
      <canvas
        id="snake-canvas"
        class="snake-canvas"
        width="192"
        height="192"
      ></canvas>
      <div class="snake-controls">
        <button id="snake-restart" type="button">Restart</button>
        <p class="snake-help">Use arrow keys or WASD to move.</p>
      </div>
    </section>
  </main>
`

const todoForm = document.querySelector<HTMLFormElement>('#todo-form')
const todoInput = document.querySelector<HTMLInputElement>('#todo-input')
const todoList = document.querySelector<HTMLUListElement>('#todo-list')
const snakeCanvas = document.querySelector<HTMLCanvasElement>('#snake-canvas')
const snakeScore = document.querySelector<HTMLDivElement>('#snake-score')
const snakeRestart = document.querySelector<HTMLButtonElement>('#snake-restart')

if (!todoForm || !todoInput || !todoList || !snakeCanvas || !snakeScore || !snakeRestart) {
  throw new Error('Could not find required to-do elements')
}

const form = todoForm
const input = todoInput
const list = todoList
const canvas = snakeCanvas
const scoreLabel = snakeScore
const restartButton = snakeRestart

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

const context = canvas.getContext('2d')
if (!context) {
  throw new Error('Could not get 2D canvas context')
}
const ctx = context

const gridSize = 16
const cellSize = canvas.width / gridSize
const snakeSpeedMs = 120

let snake: Point[] = []
let direction: Point = { x: 1, y: 0 }
let nextDirection: Point = { x: 1, y: 0 }
let food: Point = { x: 0, y: 0 }
let score = 0
let gameOver = false

function randomCell() {
  return Math.floor(Math.random() * gridSize)
}

function createFood() {
  let newFood: Point = { x: randomCell(), y: randomCell() }

  while (snake.some((segment) => segment.x === newFood.x && segment.y === newFood.y)) {
    newFood = { x: randomCell(), y: randomCell() }
  }

  food = newFood
}

function resetSnakeGame() {
  snake = [
    { x: 8, y: 8 },
    { x: 7, y: 8 },
    { x: 6, y: 8 },
  ]
  direction = { x: 1, y: 0 }
  nextDirection = { x: 1, y: 0 }
  score = 0
  gameOver = false
  scoreLabel.textContent = `Score: ${score}`
  createFood()
  drawSnakeGame()
}

function drawCell(point: Point, color: string) {
  ctx.fillStyle = color
  ctx.fillRect(point.x * cellSize, point.y * cellSize, cellSize - 1, cellSize - 1)
}

function drawSnakeGame() {
  ctx.fillStyle = '#14532d'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  drawCell(food, '#fef08a')

  for (const segment of snake) {
    drawCell(segment, '#4ade80')
  }

  if (gameOver) {
    ctx.fillStyle = 'rgba(20, 83, 45, 0.8)'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 18px Arial'
    ctx.textAlign = 'center'
    ctx.fillText('Game Over', canvas.width / 2, canvas.height / 2 - 6)
    ctx.font = '14px Arial'
    ctx.fillText('Press Restart', canvas.width / 2, canvas.height / 2 + 16)
  }
}

function updateSnakeGame() {
  if (gameOver) {
    drawSnakeGame()
    return
  }

  direction = { ...nextDirection }

  const head = snake[0]
  const newHead: Point = {
    x: head.x + direction.x,
    y: head.y + direction.y,
  }

  const hitWall =
    newHead.x < 0 ||
    newHead.x >= gridSize ||
    newHead.y < 0 ||
    newHead.y >= gridSize

  const hitSelf = snake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)

  if (hitWall || hitSelf) {
    gameOver = true
    drawSnakeGame()
    return
  }

  snake.unshift(newHead)

  const ateFood = newHead.x === food.x && newHead.y === food.y

  if (ateFood) {
    score += 1
    scoreLabel.textContent = `Score: ${score}`
    createFood()
  } else {
    snake.pop()
  }

  drawSnakeGame()
}

function isOppositeDirection(a: Point, b: Point) {
  return a.x + b.x === 0 && a.y + b.y === 0
}

window.addEventListener('keydown', (event) => {
  let newDirection: Point | null = null

  if (event.key === 'ArrowUp' || event.key.toLowerCase() === 'w') {
    newDirection = { x: 0, y: -1 }
  }
  if (event.key === 'ArrowDown' || event.key.toLowerCase() === 's') {
    newDirection = { x: 0, y: 1 }
  }
  if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') {
    newDirection = { x: -1, y: 0 }
  }
  if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') {
    newDirection = { x: 1, y: 0 }
  }

  if (!newDirection) {
    return
  }

  if (!isOppositeDirection(direction, newDirection)) {
    nextDirection = newDirection
  }
})

restartButton.addEventListener('click', () => {
  resetSnakeGame()
})

resetSnakeGame()
setInterval(updateSnakeGame, snakeSpeedMs)
