// DOM элементы
const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const activeTaskForm = document.getElementById('active-task-form');
const activeTaskInput = document.getElementById('active-task-input');
const prioritySelect = document.getElementById('priority-select');
const recentTasksList = document.getElementById('recent-tasks-list');
const activeTasksList = document.getElementById('active-tasks-list');
const completedTasksList = document.getElementById('completed-tasks-list');
const totalTasksElement = document.getElementById('total-tasks');
const activeCountElement = document.getElementById('active-count');
const completedCountElement = document.getElementById('completed-count');
const clearCompletedBtn = document.getElementById('clear-completed');
const themeSwitch = document.getElementById('theme-switch');
const navLinks = document.querySelectorAll('.nav-links li');
const filterBtns = document.querySelectorAll('.filter-btn');

// Состояние приложения
let tasks = [];
let currentFilter = 'all';

// Инициализация приложения
function init() {
    loadTasksFromLocalStorage();
    renderTasks();
    updateTaskCounters();
    setupEventListeners();
    loadThemePreference();
}

// Загрузка задач из localStorage
function loadTasksFromLocalStorage() {
    const savedTasks = localStorage.getItem('tasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    }
}

// Сохранение задач в localStorage
function saveTasksToLocalStorage() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Настройка обработчиков событий
function setupEventListeners() {
    // Формы добавления задач
    taskForm.addEventListener('submit', handleAddTask);
    activeTaskForm.addEventListener('submit', handleAddTaskWithPriority);
    
    // Очистка завершенных задач
    clearCompletedBtn.addEventListener('click', clearCompletedTasks);
    
    // Переключение темы
    themeSwitch.addEventListener('change', toggleTheme);
    
    // Навигация между страницами
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const pageId = link.getAttribute('data-page');
            changePage(pageId);
        });
    });
    
    // Фильтрация задач
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const filter = btn.getAttribute('data-filter');
            filterTasks(filter);
        });
    });
}

// Добавление новой задачи (с главной страницы)
function handleAddTask(e) {
    e.preventDefault();
    const taskText = taskInput.value.trim();
    if (taskText) {
        addTask(taskText, 'medium');
        taskInput.value = '';
    }
}

// Добавление новой задачи с приоритетом (со страницы активных задач)
function handleAddTaskWithPriority(e) {
    e.preventDefault();
    const taskText = activeTaskInput.value.trim();
    const priority = prioritySelect.value;
    if (taskText) {
        addTask(taskText, priority);
        activeTaskInput.value = '';
    }
}

// Добавление задачи в массив
function addTask(text, priority) {
    const newTask = {
        id: Date.now().toString(),
        text,
        completed: false,
        priority,
        createdAt: new Date()
    };
    
    tasks.unshift(newTask); // Добавляем в начало массива
    saveTasksToLocalStorage();
    renderTasks();
    updateTaskCounters();
}

// Переключение статуса задачи (выполнена/не выполнена)
function toggleTaskStatus(taskId) {
    const taskIndex = tasks.findIndex(task => task.id === taskId);
    if (taskIndex !== -1) {
        tasks[taskIndex].completed = !tasks[taskIndex].completed;
        saveTasksToLocalStorage();
        renderTasks();
        updateTaskCounters();
    }
}

// Удаление задачи
function deleteTask(taskId) {
    tasks = tasks.filter(task => task.id !== taskId);
    saveTasksToLocalStorage();
    renderTasks();
    updateTaskCounters();
}

// Очистка всех завершенных задач
function clearCompletedTasks() {
    tasks = tasks.filter(task => !task.completed);
    saveTasksToLocalStorage();
    renderTasks();
    updateTaskCounters();
}

// Фильтрация задач по приоритету
function filterTasks(filter) {
    currentFilter = filter;
    
    // Обновляем активную кнопку фильтра
    filterBtns.forEach(btn => {
        if (btn.getAttribute('data-filter') === filter) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    renderActiveTasks();
}

// Отображение задач
function renderTasks() {
    renderRecentTasks();
    renderActiveTasks();
    renderCompletedTasks();
}

// Отображение недавних задач (на главной странице)
function renderRecentTasks() {
    recentTasksList.innerHTML = '';
    
    // Показываем только 5 последних задач
    const recentTasks = tasks.slice(0, 5);
    
    if (recentTasks.length === 0) {
        recentTasksList.innerHTML = '<li class="task-item"><div class="task-content">Нет задач</div></li>';
        return;
    }
    
    recentTasks.forEach(task => {
        const taskElement = createTaskElement(task);
        recentTasksList.appendChild(taskElement);
    });
}

// Отображение активных задач
function renderActiveTasks() {
    activeTasksList.innerHTML = '';
    
    // Фильтруем задачи по статусу и приоритету
    let filteredTasks = tasks.filter(task => !task.completed);
    
    if (currentFilter !== 'all') {
        const priorityMap = {
            'priority-high': 'high',
            'priority-medium': 'medium',
            'priority-low': 'low'
        };
        filteredTasks = filteredTasks.filter(task => task.priority === priorityMap[currentFilter]);
    }
    
    if (filteredTasks.length === 0) {
        activeTasksList.innerHTML = '<li class="task-item"><div class="task-content">Нет активных задач</div></li>';
        return;
    }
    
    filteredTasks.forEach(task => {
        const taskElement = createTaskElement(task);
        activeTasksList.appendChild(taskElement);
    });
}

// Отображение завершенных задач
function renderCompletedTasks() {
    completedTasksList.innerHTML = '';
    
    const completedTasks = tasks.filter(task => task.completed);
    
    if (completedTasks.length === 0) {
        completedTasksList.innerHTML = '<li class="task-item"><div class="task-content">Нет завершенных задач</div></li>';
        return;
    }
    
    completedTasks.forEach(task => {
        const taskElement = createTaskElement(task);
        completedTasksList.appendChild(taskElement);
    });
}

// Создание элемента задачи
function createTaskElement(task) {
    const li = document.createElement('li');
    li.className = 'task-item';
    
    // Чекбокс
    const checkbox = document.createElement('div');
    checkbox.className = `task-checkbox ${task.completed ? 'completed' : ''}`;
    checkbox.innerHTML = '<i class="fas fa-check"></i>';
    checkbox.addEventListener('click', () => toggleTaskStatus(task.id));
    
    // Текст задачи
    const content = document.createElement('div');
    content.className = `task-content ${task.completed ? 'completed' : ''}`;
    content.textContent = task.text;
    
    // Приоритет
    const priority = document.createElement('div');
    priority.className = `task-priority priority-${task.priority}`;
    
    const priorityLabels = {
        'high': 'Высокий',
        'medium': 'Средний',
        'low': 'Низкий'
    };
    
    priority.textContent = priorityLabels[task.priority];
    
    // Кнопка удаления
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'task-btn delete-btn';
    deleteBtn.innerHTML = '<i class="fas fa-trash"></i>';
    deleteBtn.addEventListener('click', () => deleteTask(task.id));
    
    // Действия
    const actions = document.createElement('div');
    actions.className = 'task-actions';
    actions.appendChild(deleteBtn);
    
    // Добавляем все элементы в задачу
    li.appendChild(checkbox);
    li.appendChild(content);
    li.appendChild(priority);
    li.appendChild(actions);
    
    return li;
}

// Обновление счетчиков задач
function updateTaskCounters() {
    const totalTasks = tasks.length;
    const activeTasks = tasks.filter(task => !task.completed).length;
    const completedTasks = tasks.filter(task => task.completed).length;
    
    totalTasksElement.textContent = totalTasks;
    activeCountElement.textContent = activeTasks;
    completedCountElement.textContent = completedTasks;
}

// Переключение между страницами
function changePage(pageId) {
    // Обновляем активную ссылку в меню
    navLinks.forEach(link => {
        if (link.getAttribute('data-page') === pageId) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
    
    // Показываем выбранную страницу
    const pages = document.querySelectorAll('.page');
    pages.forEach(page => {
        if (page.id === pageId) {
            page.classList.add('active');
        } else {
            page.classList.remove('active');
        }
    });
}

// Переключение темы
function toggleTheme() {
    document.body.classList.toggle('dark-theme');
    
    // Сохраняем предпочтение темы
    const isDarkTheme = document.body.classList.contains('dark-theme');
    localStorage.setItem('darkTheme', isDarkTheme);
}

// Загрузка предпочтения темы
function loadThemePreference() {
    const isDarkTheme = localStorage.getItem('darkTheme') === 'true';
    if (isDarkTheme) {
        document.body.classList.add('dark-theme');
        themeSwitch.checked = true;
    }
}

// Запуск приложения
init();