const STORAGE_KEY = 'focus-todo-items-v1';

const form = document.querySelector('#todo-form');
const input = document.querySelector('#todo-input');
const list = document.querySelector('#todo-list');
const emptyState = document.querySelector('#empty-state');
const formHint = document.querySelector('#form-hint');
const totalCount = document.querySelector('#total-count');
const allFilterCount = document.querySelector('#all-filter-count');
const remainingCount = document.querySelector('#remaining-count');
const progressLabel = document.querySelector('#progress-label');
const progressBar = document.querySelector('#progress-bar');
const clearCompletedButton = document.querySelector('#clear-completed');
const filterButtons = document.querySelectorAll('.filter-button');

let tasks = loadTasks();
let currentFilter = 'all';

function loadTasks() {
  try {
    const savedTasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(savedTasks)
      ? savedTasks.filter(task => task && typeof task.id === 'string' && typeof task.text === 'string' && typeof task.completed === 'boolean')
      : [];
  } catch (error) {
    console.warn('Не удалось прочитать сохранённые задачи:', error);
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    formHint.textContent = 'Не удалось сохранить задачи в браузере.';
    formHint.classList.add('error');
    console.error('Не удалось сохранить задачи:', error);
  }
}

function getVisibleTasks() {
  if (currentFilter === 'active') return tasks.filter(task => !task.completed);
  if (currentFilter === 'completed') return tasks.filter(task => task.completed);
  return tasks;
}

function render() {
  const visibleTasks = getVisibleTasks();
  const completed = tasks.filter(task => task.completed).length;
  const remaining = tasks.length - completed;
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  list.replaceChildren();
  visibleTasks.forEach(task => list.append(createTaskElement(task)));
  emptyState.hidden = visibleTasks.length > 0;
  totalCount.textContent = tasks.length;
  allFilterCount.textContent = tasks.length;
  remainingCount.textContent = `${remaining} ${getTaskWord(remaining)} осталось`;
  progressLabel.textContent = `${progress}%`;
  progressBar.style.width = `${progress}%`;
  clearCompletedButton.disabled = completed === 0;
  clearCompletedButton.style.opacity = completed === 0 ? '.4' : '1';

  filterButtons.forEach(button => {
    const isActive = button.dataset.filter === currentFilter;
    button.classList.toggle('active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });
}

function createTaskElement(task) {
  const item = document.createElement('li');
  item.className = `todo-item${task.completed ? ' completed' : ''}`;

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.className = 'todo-check';
  checkbox.checked = task.completed;
  checkbox.setAttribute('aria-label', `Отметить задачу «${task.text}» как ${task.completed ? 'невыполненную' : 'выполненную'}`);
  checkbox.addEventListener('change', () => toggleTask(task.id));

  const text = document.createElement('span');
  text.className = 'todo-text';
  text.textContent = task.text;

  const deleteButton = document.createElement('button');
  deleteButton.type = 'button';
  deleteButton.className = 'delete-button';
  deleteButton.textContent = '×';
  deleteButton.setAttribute('aria-label', `Удалить задачу «${task.text}»`);
  deleteButton.addEventListener('click', () => deleteTask(task.id));

  item.append(checkbox, text, deleteButton);
  return item;
}

function addTask(text) {
  tasks.unshift({ id: createId(), text, completed: false });
  saveTasks();
  currentFilter = 'all';
  render();
}

function toggleTask(id) {
  tasks = tasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task);
  saveTasks();
  render();
}

function deleteTask(id) {
  tasks = tasks.filter(task => task.id !== id);
  saveTasks();
  render();
}

function createId() {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function getTaskWord(number) {
  const lastTwo = number % 100;
  const last = number % 10;
  if (lastTwo >= 11 && lastTwo <= 14) return 'задач';
  if (last === 1) return 'задача';
  if (last >= 2 && last <= 4) return 'задачи';
  return 'задач';
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) {
    formHint.textContent = 'Введите текст задачи перед добавлением.';
    formHint.classList.add('error');
    input.focus();
    return;
  }
  formHint.textContent = 'Напишите задачу и нажмите «Добавить»';
  formHint.classList.remove('error');
  addTask(text);
  input.value = '';
  input.focus();
});

filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    currentFilter = button.dataset.filter;
    render();
  });
});

clearCompletedButton.addEventListener('click', () => {
  tasks = tasks.filter(task => !task.completed);
  saveTasks();
  render();
});

render();
