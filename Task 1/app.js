document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const todoList = document.getElementById('todo-items');
    const newTodoInput = document.getElementById('new-todo');
    const addTodoBtn = document.getElementById('add-todo');
    const editTodoInput = document.getElementById('edit-todo');
    const saveEditBtn = document.getElementById('save-edit');
    const cancelEditBtn = document.getElementById('cancel-edit');
    const filterDateInput = document.getElementById('filter-date');
    const applyFilterBtn = document.getElementById('apply-filter');
    const clearFilterBtn = document.getElementById('clear-filter');
    const sortDescBtn = document.getElementById('sort-desc');
    const sortDateBtn = document.getElementById('sort-date');
    const editSidebar = document.getElementById('edit-sidebar');

    // State
    let todos = JSON.parse(localStorage.getItem('todos')) || [];
    let currentEditId = null;
    let currentFilter = null;
    let currentSort = null;

    // Initialize the app
    function init() {
        renderTodoList();
        setupEventListeners();
    }

    // Set up event listeners
    function setupEventListeners() {
        // Add new todo
        addTodoBtn.addEventListener('click', addTodo);
        newTodoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') addTodo();
        });

        // Edit todo
        saveEditBtn.addEventListener('click', saveEdit);
        cancelEditBtn.addEventListener('click', closeEditSidebar);
        editTodoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') saveEdit();
        });

        // Filter and sort
        applyFilterBtn.addEventListener('click', applyFilter);
        clearFilterBtn.addEventListener('click', clearFilter);
        sortDescBtn.addEventListener('click', () => sortBy('description'));
        sortDateBtn.addEventListener('click', () => sortBy('date'));
    }

    // Add a new todo
    function addTodo() {
        const description = newTodoInput.value.trim();
        if (!description) return;

        const newTodo = {
            id: Date.now().toString(),
            description,
            date: new Date().toISOString().split('T')[0],
            completed: false
        };

        todos.push(newTodo);
        saveTodos();
        newTodoInput.value = '';
        renderTodoList();
    }

    // Render the todo list
    function renderTodoList() {
        let filteredTodos = [...todos];

        // Apply filter if active
        if (currentFilter) {
            filteredTodos = filteredTodos.filter(todo => todo.date === currentFilter);
        }

        // Apply sort if active
        if (currentSort === 'description') {
            filteredTodos.sort((a, b) => a.description.localeCompare(b.description));
        } else if (currentSort === 'date') {
            filteredTodos.sort((a, b) => new Date(a.date) - new Date(b.date));
        }

        // Clear the list
        todoList.innerHTML = '';

        if (filteredTodos.length === 0) {
            const emptyMessage = document.createElement('li');
            emptyMessage.textContent = currentFilter ? 'No todos found for the selected date.' : 'No todos yet. Add one above!';
            emptyMessage.style.padding = '20px';
            emptyMessage.style.textAlign = 'center';
            emptyMessage.style.color = '#777';
            todoList.appendChild(emptyMessage);
            return;
        }

        // Add todos to the list
        filteredTodos.forEach(todo => {
            const li = document.createElement('li');
            li.className = 'todo-item';
            li.dataset.id = todo.id;

            const todoInfo = document.createElement('div');
            todoInfo.className = 'todo-info';
            
            const desc = document.createElement('div');
            desc.className = 'todo-desc';
            desc.textContent = todo.description;
            
            const date = document.createElement('div');
            date.className = 'todo-date';
            date.textContent = `Created: ${formatDate(todo.date)}`;
            
            todoInfo.appendChild(desc);
            todoInfo.appendChild(date);

            const actions = document.createElement('div');
            actions.className = 'todo-actions';
            
            const editBtn = document.createElement('button');
            editBtn.className = 'edit-btn';
            editBtn.textContent = 'Edit';
            editBtn.addEventListener('click', () => openEditSidebar(todo));
            
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'delete-btn';
            deleteBtn.textContent = 'Delete';
            deleteBtn.addEventListener('click', () => deleteTodo(todo.id));
            
            actions.appendChild(editBtn);
            actions.appendChild(deleteBtn);

            li.appendChild(todoInfo);
            li.appendChild(actions);
            
            todoList.appendChild(li);
        });
    }

    // Open edit sidebar
    function openEditSidebar(todo) {
        currentEditId = todo.id;
        editTodoInput.value = todo.description;
        editSidebar.classList.remove('hidden');
        editTodoInput.focus();
    }

    // Close edit sidebar
    function closeEditSidebar() {
        editSidebar.classList.add('hidden');
        currentEditId = null;
        editTodoInput.value = '';
    }

    // Save edited todo
    function saveEdit() {
        const description = editTodoInput.value.trim();
        if (!description || !currentEditId) return;

        const todoIndex = todos.findIndex(todo => todo.id === currentEditId);
        if (todoIndex !== -1) {
            todos[todoIndex].description = description;
            saveTodos();
            renderTodoList();
            closeEditSidebar();
        }
    }

    // Delete a todo
    function deleteTodo(id) {
        if (confirm('Are you sure you want to delete this todo?')) {
            todos = todos.filter(todo => todo.id !== id);
            saveTodos();
            renderTodoList();
            
            // Close edit sidebar if the deleted todo was being edited
            if (currentEditId === id) {
                closeEditSidebar();
            }
        }
    }

    // Apply date filter
    function applyFilter() {
        currentFilter = filterDateInput.value;
        renderTodoList();
    }

    // Clear date filter
    function clearFilter() {
        currentFilter = null;
        filterDateInput.value = '';
        renderTodoList();
    }

    // Sort todos
    function sortBy(type) {
        currentSort = type;
        renderTodoList();
    }

    // Save todos to localStorage
    function saveTodos() {
        localStorage.setItem('todos', JSON.stringify(todos));
    }

    // Format date for display
    function formatDate(dateString) {
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    }

    // Initialize the app
    init();
});
