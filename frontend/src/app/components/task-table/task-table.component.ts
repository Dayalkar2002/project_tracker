import { Component, input, output } from '@angular/core';
import { Task } from '../../models/task.model';
import { formatTime, formatDateTime } from '../../shared/utils';

@Component({
  selector: 'app-task-table',
  standalone: true,
  template: `
    <div class="overflow-x-auto">
      <table class="w-full min-w-[900px] text-left text-sm">
        <thead>
          <tr class="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 dark:border-slate-700 dark:text-slate-400">
            @for (col of columns; track col.key) {
              <th class="px-4 py-3 font-semibold">
                @if (col.sortable) {
                  <button class="flex items-center gap-1 hover:text-primary" (click)="sort.emit(col.key)">
                    {{ col.label }}
                    <span class="material-icons text-sm">unfold_more</span>
                  </button>
                } @else {
                  {{ col.label }}
                }
              </th>
            }
          </tr>
        </thead>
        <tbody>
          @for (task of tasks(); track task.taskId) {
            <tr class="border-b border-slate-100 transition-colors hover:bg-slate-50/80 dark:border-slate-800 dark:hover:bg-slate-800/50">
              <td class="px-4 py-3">
                <span [class]="badgeClass(task.displayStatus)">{{ task.displayStatus }}</span>
              </td>
              <td class="px-4 py-3">
                <div class="font-medium text-slate-800 dark:text-slate-100">{{ task.taskName }}</div>
                @if (task.description) {
                  <div class="mt-0.5 text-xs text-slate-400 line-clamp-1">{{ task.description }}</div>
                }
              </td>
              <td class="px-4 py-3">
                <span [class]="priorityClass(task.priority)">{{ task.priority }}</span>
              </td>
              <td class="px-4 py-3 text-slate-600 dark:text-slate-300">{{ task.category }}</td>
              <td class="px-4 py-3 text-slate-500 dark:text-slate-400 max-w-[150px] truncate">{{ task.remarks || '-' }}</td>
              <td class="px-4 py-3 text-slate-500 dark:text-slate-400 whitespace-nowrap">{{ formatDateTime(task.createdDate) }}</td>
              <td class="px-4 py-3 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                {{ task.completedDate ? formatDateTime(task.completedDate) : '-' }}
              </td>
              <td class="px-4 py-3">
                <div class="flex items-center gap-1">
                  @if (!task.status) {
                    <button class="btn-icon" title="Complete" (click)="complete.emit(task)">
                      <span class="material-icons text-success text-lg">check_circle</span>
                    </button>
                  }
                  <button class="btn-icon" title="Edit" (click)="edit.emit(task)">
                    <span class="material-icons text-lg">edit</span>
                  </button>
                  <button class="btn-icon" title="Duplicate" (click)="duplicate.emit(task)">
                    <span class="material-icons text-lg">content_copy</span>
                  </button>
                  <button class="btn-icon" title="Delete" (click)="delete.emit(task)">
                    <span class="material-icons text-danger text-lg">delete</span>
                  </button>
                </div>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class TaskTableComponent {
  readonly tasks = input.required<Task[]>();
  readonly complete = output<Task>();
  readonly edit = output<Task>();
  readonly delete = output<Task>();
  readonly duplicate = output<Task>();
  readonly sort = output<string>();

  readonly formatDateTime = formatDateTime;
  readonly formatTime = formatTime;

  readonly columns = [
    { key: 'displayStatus', label: 'Status', sortable: true },
    { key: 'taskName', label: 'Task', sortable: true },
    { key: 'priority', label: 'Priority', sortable: true },
    { key: 'category', label: 'Category', sortable: true },
    { key: 'remarks', label: 'Remarks', sortable: false },
    { key: 'createdDate', label: 'Created Time', sortable: true },
    { key: 'completedDate', label: 'Completed Time', sortable: true },
    { key: 'actions', label: 'Actions', sortable: false },
  ];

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
      Low: 'text-slate-500 font-medium',
    };
    return map[priority] || '';
  }
}
