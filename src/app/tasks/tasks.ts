import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../task.service';
import { Task } from '../task';

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './tasks.html',
  styleUrl: './tasks.css'
})
export class Tasks implements OnInit {

  tasks: Task[] = [];
  newTask: Task = { title: '', description: '', completed: false };
  editingTask: Task | null = null;
  errorMessage: string = '';

  constructor(private taskService: TaskService) {}

  ngOnInit(): void {
    this.loadTasks();
  }

  loadTasks(): void {
    this.taskService.getAllTasks().subscribe({
      next: (data) => this.tasks = data,
      error: (err) => this.errorMessage = 'Failed to load tasks'
    });
  }

  createTask(): void {
    if (!this.newTask.title.trim()) return;
    this.taskService.createTask(this.newTask).subscribe({
      next: (task) => {
        this.tasks.push(task);
        this.newTask = { title: '', description: '', completed: false };
      },
      error: (err) => this.errorMessage = 'Failed to create task'
    });
  }

  startEdit(task: Task): void {
    this.editingTask = { ...task };
  }

  saveEdit(): void {
    if (!this.editingTask) return;
    this.taskService.updateTask(this.editingTask.id!, this.editingTask).subscribe({
      next: (updated) => {
        const index = this.tasks.findIndex(t => t.id === updated.id);
        this.tasks[index] = updated;
        this.editingTask = null;
      },
      error: (err) => this.errorMessage = 'Failed to update task'
    });
  }

  deleteTask(id: number): void {
    this.taskService.deleteTask(id).subscribe({
      next: () => this.tasks = this.tasks.filter(t => t.id !== id),
      error: (err) => this.errorMessage = 'Failed to delete task'
    });
  }

  cancelEdit(): void {
    this.editingTask = null;
  }

  completedCount(): number {
    return this.tasks.filter(t => t.completed).length;
  }
}
