import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TaskTableComponent } from '../../components/task-table/task-table.component';
import { TaskCardComponent } from '../../components/task-card/task-card.component';
import { LoadingSkeletonComponent } from '../../components/loading-skeleton/loading-skeleton.component';
import { EmptyStateComponent } from '../../components/empty-state/empty-state.component';
import { TaskFormComponent } from '../../components/task-form/task-form.component';
import { TaskService } from '../../services/task.service';
import { SnackbarService } from '../../services/snackbar.service';
import { ConfirmDialogService } from '../../services/confirm-dialog.service';
import { ExportService } from '../../services/export.service';
import { Task, TaskFormData, TaskFilters, CATEGORIES, PRIORITIES, STATUS_FILTERS } from '../../models/task.model';
import { getApiErrorMessage } from '../../shared/utils';

@Component({
  selector: 'app-history',
  standalone: true,
  imports: [
    FormsModule,
    TaskTableComponent,
    TaskCardComponent,
    LoadingSkeletonComponent,
    EmptyStateComponent,
    TaskFormComponent,
  ],
  template: `
    <div class="space-y-6 animate-fade-in">
      <div class="glass-card p-4">
        <h2 class="mb-4 text-lg font-semibold text-slate-800 dark:text-white">Task History</h2>
        <div class="flex flex-wrap items-center gap-3">
          <div class="relative flex-1 min-w-[200px]">
            <span class="material-icons absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-lg">search</span>
            <input type="text" class="input-field pl-10" placeholder="Search history..." [(ngModel)]="searchTerm" (ngModelChange)="onFilterChange()" />
          </div>
          <input type="date" class="input-field w-auto" [(ngModel)]="filters.dateFrom" (ngModelChange)="onFilterChange()" title="From Date" />
          <input type="date" class="input-field w-auto" [(ngModel)]="filters.dateTo" (ngModelChange)="onFilterChange()" title="To Date" />
          <select class="input-field w-auto" [(ngModel)]="filters.status" (ngModelChange)="onFilterChange()">
            @for (s of statusFilters; track s.value) { <option [value]="s.value">{{ s.label }}</option> }
          </select>
          <select class="input-field w-auto" [(ngModel)]="filters.priority" (ngModelChange)="onFilterChange()">
            <option value="">All Priority</option>
            @for (p of priorities; track p) { <option [value]="p">{{ p }}</option> }
          </select>
          <select class="input-field w-auto" [(ngModel)]="filters.category" (ngModelChange)="onFilterChange()">
            <option value="">All Categories</option>
            @for (c of categories; track c) { <option [value]="c">{{ c }}</option> }
          </select>
          <button class="btn-primary" (click)="exportExcel()">
            <span class="material-icons text-lg">download</span> Export Excel
          </button>
        </div>
      </div>

      <div class="glass-card p-4">
        @if (loading()) {
          <app-loading-skeleton />
        } @else if (tasks().length === 0) {
          <app-empty-state icon="history" title="No history found" description="Previous day tasks will appear here once you start tracking." />
        } @else {
          <div class="hidden md:block">
            <app-task-table
              [tasks]="tasks()"
              (complete)="onComplete($event)"
              (edit)="openForm($event)"
              (delete)="onDelete($event)"
              (duplicate)="onDuplicate($event)"
              (sort)="onSort($event)"
            />
          </div>
          <div class="space-y-3 md:hidden">
            @for (task of tasks(); track task.taskId) {
              <app-task-card [task]="task" (complete)="onComplete($event)" (edit)="openForm($event)" />
            }
          </div>
          @if (totalPages() > 1) {
            <div class="mt-4 flex items-center justify-center gap-2">
              <button class="btn-icon" [disabled]="currentPage() <= 1" (click)="goToPage(currentPage() - 1)">
                <span class="material-icons">chevron_left</span>
              </button>
              <span class="text-sm text-slate-500">Page {{ currentPage() }} of {{ totalPages() }} ({{ total() }} tasks)</span>
              <button class="btn-icon" [disabled]="currentPage() >= totalPages()" (click)="goToPage(currentPage() + 1)">
                <span class="material-icons">chevron_right</span>
              </button>
            </div>
          }
        }
      </div>
    </div>

    @if (showForm()) {
      <div class="fixed inset-0 z-40 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-fade-in">
        <div class="glass-card mx-4 w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 animate-slide-up">
          <h2 class="mb-5 text-xl font-semibold text-slate-800 dark:text-white">Edit Task</h2>
          <app-task-form [task]="editingTask()" [saving]="saving()" (saved)="onSave($event)" (cancelled)="closeForm()" />
        </div>
      </div>
    }
  `,
})
export class HistoryComponent implements OnInit {
  private readonly taskService = inject(TaskService);
  private readonly snackbar = inject(SnackbarService);
  private readonly confirm = inject(ConfirmDialogService);
  private readonly exportService = inject(ExportService);

  readonly tasks = signal<Task[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly showForm = signal(false);
  readonly editingTask = signal<Task | null>(null);
  readonly currentPage = signal(1);
  readonly totalPages = signal(1);
  readonly total = signal(0);

  searchTerm = '';
  filters: TaskFilters = { status: 'all', page: 1, pageSize: 15, sortBy: 'TargetDate', sortOrder: 'desc' };

  readonly categories = CATEGORIES;
  readonly priorities = PRIORITIES;
  readonly statusFilters = STATUS_FILTERS;

  ngOnInit(): void {
    this.loadTasks();
  }

  onFilterChange(): void {
    this.filters = { ...this.filters, search: this.searchTerm, page: 1 };
    this.loadTasks();
  }

  onSort(column: string): void {
    if (this.filters.sortBy === column) {
      this.filters.sortOrder = this.filters.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      this.filters.sortBy = column;
      this.filters.sortOrder = 'asc';
    }
    this.loadTasks();
  }

  goToPage(page: number): void {
    this.filters.page = page;
    this.loadTasks();
  }

  openForm(task: Task): void {
    this.editingTask.set(task);
    this.showForm.set(true);
  }

  closeForm(): void {
    this.showForm.set(false);
    this.editingTask.set(null);
  }

  onSave(data: TaskFormData): void {
    const editing = this.editingTask();
    if (!editing) return;
    this.saving.set(true);
    this.taskService.updateTask(editing.taskId, data).subscribe({
      next: () => {
        this.saving.set(false);
        this.snackbar.success('Task updated');
        this.closeForm();
        this.loadTasks();
      },
      error: (err) => {
        this.saving.set(false);
        this.snackbar.error(getApiErrorMessage(err));
      },
    });
  }

  async onDelete(task: Task): Promise<void> {
    const confirmed = await this.confirm.confirm({
      title: 'Delete Task',
      message: `Delete "${task.taskName}" from history?`,
      confirmText: 'Delete',
      type: 'danger',
    });
    if (!confirmed) return;
    this.taskService.deleteTask(task.taskId).subscribe({
      next: () => { this.snackbar.success('Task deleted'); this.loadTasks(); },
      error: (err) => this.snackbar.error(getApiErrorMessage(err)),
    });
  }

  onComplete(task: Task): void {
    this.taskService.completeTask(task.taskId).subscribe({
      next: () => { this.snackbar.success('Task completed'); this.loadTasks(); },
      error: (err) => this.snackbar.error(getApiErrorMessage(err)),
    });
  }

  onDuplicate(task: Task): void {
    this.taskService.duplicateTask(task.taskId).subscribe({
      next: () => this.snackbar.success('Task duplicated'),
      error: (err) => this.snackbar.error(getApiErrorMessage(err)),
    });
  }

  exportExcel(): void {
    if (!this.tasks().length) {
      this.snackbar.error('No tasks to export');
      return;
    }
    this.exportService.exportTasksToExcel(this.tasks(), 'task-history');
    this.snackbar.success('Exported to Excel');
  }

  private loadTasks(): void {
    this.loading.set(true);
    this.taskService.getHistoryTasks(this.filters).subscribe({
      next: (res) => {
        this.tasks.set(res.tasks);
        this.currentPage.set(res.page);
        this.totalPages.set(res.totalPages);
        this.total.set(res.total);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.snackbar.error(getApiErrorMessage(err));
      },
    });
  }
}
