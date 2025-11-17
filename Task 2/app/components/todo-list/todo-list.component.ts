import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TodoService, Todo } from '../../services/todo.service';

@Component({
  selector: 'app-todo-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './todo-list.component.html',
  styleUrls: ['./todo-list.component.scss']
})
export class TodoListComponent implements OnInit {
  todos = signal<Todo[]>([]);
  newTodoDescription = signal('');
  editingTodoId = signal<string | null>(null);
  editingDescription = signal('');
  
  filterDateFrom = signal('2024-01-01');
  filterDateTo = signal('2024-07-01');
  
  currentSort = signal<'description' | 'date' | null>(null);
  sortDirection = signal<{ [key: string]: 'asc' | 'desc' }>({});
  
  showDeleteModal = signal(false);
  pendingDeleteId = signal<string | null>(null);
  
  showEditSidebar = signal(false);

  filteredAndSortedTodos = computed(() => this.getFilteredAndSortedTodos());

  constructor(private todoService: TodoService) {}

  ngOnInit(): void {
    this.todoService.todos$.subscribe(todos => {
      this.todos.set(todos);
    });
  }

  addTodo(): void {
    const desc = this.newTodoDescription().trim();
    if (desc) {
      this.todoService.addTodo(desc);
      this.newTodoDescription.set('');
    }
  }

  openEditSidebar(todo: Todo): void {
    this.editingTodoId.set(todo.id);
    this.editingDescription.set(todo.description);
    this.showEditSidebar.set(true);
  }

  closeEditSidebar(): void {
    this.showEditSidebar.set(false);
    this.editingTodoId.set(null);
    this.editingDescription.set('');
  }

  saveEdit(): void {
    const id = this.editingTodoId();
    const desc = this.editingDescription().trim();
    if (id && desc) {
      this.todoService.updateTodo(id, desc);
      this.closeEditSidebar();
    }
  }

  openDeleteModal(id: string): void {
    this.pendingDeleteId.set(id);
    this.showDeleteModal.set(true);
  }

  closeDeleteModal(): void {
    this.showDeleteModal.set(false);
    this.pendingDeleteId.set(null);
  }

  confirmDelete(): void {
    const id = this.pendingDeleteId();
    if (id) {
      this.todoService.deleteTodo(id);
      this.closeDeleteModal();
    }
  }

  toggleTodo(todo: Todo): void {
    this.todoService.toggleTodo(todo.id);
  }

  applyFilter(): void {
  }

  clearFilter(): void {
    this.filterDateFrom.set('');
    this.filterDateTo.set('');
  }

  toggleSort(type: 'description' | 'date'): void {
    const currentSort = this.currentSort();
    const currentDirection = { ...this.sortDirection() };
    
    if (currentSort === type) {
      currentDirection[type] = currentDirection[type] === 'asc' ? 'desc' : 'asc';
    } else {
      currentDirection[type] = 'asc';
    }
    
    this.currentSort.set(type);
    this.sortDirection.set(currentDirection);
  }

  getSortIndicator(type: 'description' | 'date'): string {
    const currentSort = this.currentSort();
    const direction = this.sortDirection();
    if (currentSort === type) {
      return direction[type] === 'asc' ? '▲' : '▼';
    }
    return '';
  }

  getFilteredAndSortedTodos(): Todo[] {
    let filtered = [...this.todos()];
    const fromDate = this.filterDateFrom();
    const toDate = this.filterDateTo();

    if (fromDate || toDate) {
      filtered = filtered.filter(todo => {
        const todoDate = new Date(todo.date);
        const from = fromDate ? new Date(fromDate) : null;
        const to = toDate ? new Date(toDate) : null;

        if (from && todoDate < from) return false;
        if (to && todoDate > to) return false;
        return true;
      });
    }

    const sort = this.currentSort();
    const direction = this.sortDirection();

    if (sort === 'description') {
      const dir = direction['description'] === 'desc' ? -1 : 1;
      filtered.sort((a, b) => a.description.localeCompare(b.description) * dir);
    } else if (sort === 'date') {
      const dir = direction['date'] === 'desc' ? -1 : 1;
      filtered.sort((a, b) => (new Date(a.date).getTime() - new Date(b.date).getTime()) * dir);
    }

    return filtered;
  }

  formatDate(dateString: string): string {
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  }
}
