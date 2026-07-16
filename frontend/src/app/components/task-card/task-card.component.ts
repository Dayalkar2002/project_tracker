import { Component, input, output } from '@angular/core';
import { Task } from '../../models/task.model';

@Component({
  selector: 'app-task-card',
  standalone: true,
  template: `
    <div class="glass-card p-4 transition-all duration-200 hover:shadow-soft">
      <div class="flex items-start justify-between gap-3">
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2 mb-1">
            <span [class]="badgeClass(task().displayStatus)" class="text-xs">{{ task().displayStatus }}</span>
            <span [class]="priorityClass(task().priority)" class="text-xs">{{ task().priority }}</span>
          </div>
          <h4 class="font-semibold text-slate-800 dark:text-white truncate">{{ task().taskName }}</h4>
          <p class="text-xs text-slate-500 mt-1">{{ task().category }} · {{ task().targetDate }}</p>
        </div>
        <div class="flex gap-1 shrink-0">
          @if (!task().status) {
            <button class="btn-icon" (click)="complete.emit(task())" title="Complete">
              <span class="material-icons text-success">check_circle</span>
            </button>
          }
          <button class="btn-icon" (click)="edit.emit(task())" title="Edit">
            <span class="material-icons">edit</span>
          </button>
        </div>
      </div>
    </div>
  `,
})
export class TaskCardComponent {
  readonly task = input.required<Task>();
  readonly complete = output<Task>();
  readonly edit = output<Task>();

  badgeClass(status: string): string {
    const map: Record<string, string> = {
      Completed: 'badge-completed',
      Pending: 'badge-pending',
      Overdue: 'badge-overdue',
    };
    return map[status] || 'badge-pending';
  }

  priorityClass(priority: string): string {
    const map: Record<string, string> = {
      High: 'text-danger font-semibold',
      Medium: 'text-warning font-semibold',
      Low: 'text-slate-500',
    };
    return map[priority] || '';
  }
}
