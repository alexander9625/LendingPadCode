import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs';

export interface Todo {
  id: string;
  description: string;
  date: string;
  completed: boolean;
}

interface ApiTodo {
  userId: number;
  id: number;
  title: string;
  completed: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class TodoService {
  private todos: Todo[] = [];
  private todosSubject = new BehaviorSubject<Todo[]>([]);
  public todos$ = this.todosSubject.asObservable();
  private apiUrl = 'https://jsonplaceholder.typicode.com/todos?_limit=20';

  constructor(private http: HttpClient) {
    this.loadTodos();
  }

  private loadTodos(): void {
    localStorage.removeItem('todos');
    this.fetchTodosFromApi();
  }

  private fetchTodosFromApi(): void {
    this.http.get<ApiTodo[]>(this.apiUrl).subscribe({
      next: (apiTodos) => {
        this.todos = apiTodos.map(todo => ({
          id: todo.id.toString(),
          description: todo.title,
          date: this.generateRandomDate(),
          completed: todo.completed
        }));
        this.saveTodos();
      },
      error: (err) => {
        console.error('Failed to fetch todos from API:', err);
        this.todosSubject.next([]);
      }
    });
  }

  private generateRandomDate(): string {
    const start = new Date(2024, 0, 1);
    const end = new Date(2024, 6, 1);
    const randomTime = start.getTime() + Math.random() * (end.getTime() - start.getTime());
    const randomDate = new Date(randomTime);
    return randomDate.toISOString().split('T')[0];
  }

  private saveTodos(): void {
    localStorage.setItem('todos', JSON.stringify(this.todos));
    this.todosSubject.next([...this.todos]);
  }

  addTodo(description: string): void {
    const newTodo: Todo = {
      id: Date.now().toString(),
      description,
      date: new Date().toISOString().split('T')[0],
      completed: false
    };
    this.todos.push(newTodo);
    this.saveTodos();
  }

  updateTodo(id: string, description: string): void {
    const todo = this.todos.find(t => t.id === id);
    if (todo) {
      todo.description = description;
      this.saveTodos();
    }
  }

  deleteTodo(id: string): void {
    this.todos = this.todos.filter(t => t.id !== id);
    this.saveTodos();
  }

  toggleTodo(id: string): void {
    const todo = this.todos.find(t => t.id === id);
    if (todo) {
      todo.completed = !todo.completed;
      this.saveTodos();
    }
  }
}
