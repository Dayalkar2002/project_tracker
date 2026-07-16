import {
  Component, OnInit, inject, signal, ViewChild, ElementRef, AfterViewInit, OnDestroy,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Chart, registerables } from 'chart.js';
import { StatsCardComponent } from '../../components/stats-card/stats-card.component';
import { ProgressBarComponent } from '../../components/progress-bar/progress-bar.component';
import { TaskTableComponent } from '../../components/task-table/task-table.component';
import { TaskCardComponent } from '../../components/task-card/task-card.component';
import { TaskFormComponent } from '../../components/task-form/task-form.component';
import { LoadingSkeletonComponent } from '../../components/loading-skeleton/loading-skeleton.component';
import { EmptyStateComponent } from '../../components/empty-state/empty-state.component';
import { TaskService } from '../../services/task.service';
import { DashboardService } from '../../services/dashboard.service';
import { SnackbarService } from '../../services/snackbar.service';
import { ConfirmDialogService } from '../../services/confirm-dialog.service';
import { Task, TaskFormData, TaskFilters, CATEGORIES, PRIORITIES, DATE_FILTERS, STATUS_FILTERS } from '../../models/task.model';
import { DashboardData } from '../../models/dashboard.model';
import { getApiErrorMessage } from '../../shared/utils';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    FormsModule,
    StatsCardComponent,
    ProgressBarComponent,
    TaskTableComponent,
    TaskCardComponent,
    TaskFormComponent,
    LoadingSkeletonComponent,
    EmptyStateComponent,
  ],
  template: `
    <div class="space-y-6 animate-fade-in">
      <!-- Stats Cards -->
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <app-stats-card label="Today's Tasks" [value]="dashboard()?.todayTotal ?? 0" icon="assignment" valueColor="text-primary" iconBg="bg-blue-50 dark:bg-blue-900/30" />
        <app-stats-card label="Completed" [value]="dashboard()?.completed ?? 0" icon="check_circle" valueColor="text-success" iconBg="bg-green-50 dark:bg-green-900/30" iconColor="text-success" />
        <app-stats-card label="Pending" [value]="dashboard()?.pending ?? 0" icon="pending_actions" valueColor="text-warning" iconBg="bg-amber-50 dark:bg-amber-900/30" iconColor="text-warning" />
        <app-stats-card label="Completion %" [value]="(dashboard()?.completionPercentage ?? 0) + '%'" icon="trending_up" />
        <app-stats-card label="Current Streak" [value]="(dashboard()?.currentStreak ?? 0) + ' days'" icon="local_fire_department" valueColor="text-orange-500" iconBg="bg-orange-50 dark:bg-orange-900/30" iconColor="text-orange-500" />
        <app-stats-card label="Longest Streak" [value]="(dashboard()?.longestStreak ?? 0) + ' days'" icon="emoji_events" subtitle="Avg: {{ dashboard()?.averageCompletion ?? 0 }}%" />
      </div>

      <!-- Progress Bar -->
      <div class="glass-card p-5">
        <app-progress-bar [percentage]="dashboard()?.completionPercentage ?? 0" />
      </div>

      <!-- Charts -->
      <div class="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div class="glass-card p-5">
          <h3 class="mb-4 text-sm font-semibold text-slate-700 dark:text-slate-200">Completed vs Pending</h3>
          <div class="relative h-52"><canvas #pieChart></canvas></div>
        </div>
        <div class="glass-card p-5">
          <h3 class="mb-4 text-sm font-semibold text-slate-700 dark:text-slate-200">Tasks by Category</h3>
          <div class="relative h-52"><canvas #barChart></canvas></div>
        </div>
        <div class="glass-card p-5">
          <h3 class="mb-4 text-sm font-semibold text-slate-700 dark:text-slate-200">Daily Productivity</h3>
          <div class="relative h-52"><canvas #lineChart></canvas></div>
        </div>
      </div>

      <!-- Filters & Actions -->
      <div class="glass-card p-4 no-print">
        <div class="flex flex-wrap items-center gap-3">
          <div class="relative flex-1 min-w-[200px]">
            <span class="material-icons absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-lg">search</span>
            <input type="text" class="input-field pl-10" placeholder="Search tasks..." [(ngModel)]="searchTerm" (ngModelChange)="onFilterChange()" />
          </div>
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
          <select class="input-field w-auto" [(ngModel)]="filters.dateFilter" (ngModelChange)="onFilterChange()">
            @for (d of dateFilters; track d.value) { <option [value]="d.value">{{ d.label }}</option> }
          </select>
          <button class="btn-primary" (click)="openForm()">
            <span class="material-icons text-lg">add</span> Add Task
          </button>
          <button class="btn-secondary" (click)="printTasks()">
            <span class="material-icons text-lg">print</span> Print
          </button>
        </div>
      </div>

      <!-- Task List -->
      <div class="glass-card p-4">
        <h2 class="mb-4 text-lg font-semibold text-slate-800 dark:text-white">Today's Tasks</h2>
        @if (loading()) {
          <app-loading-skeleton />
        } @else if (tasks().length === 0) {
          <app-empty-state title="No tasks for today" description="Add your first task to start tracking your daily work." actionLabel="Add Task" (actionClick)="openForm()" />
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
            <div class="mt-4 flex items-center justify-center gap-2 no-print">
              <button class="btn-icon" [disabled]="currentPage() <= 1" (click)="goToPage(currentPage() - 1)">
                <span class="material-icons">chevron_left</span>
              </button>
              <span class="text-sm text-slate-500">Page {{ currentPage() }} of {{ totalPages() }}</span>
              <button class="btn-icon" [disabled]="currentPage() >= totalPages()" (click)="goToPage(currentPage() + 1)">
                <span class="material-icons">chevron_right</span>
              </button>
            </div>
          }
        }
      </div>
    </div>

    <!-- Task Form Modal -->
    @if (showForm()) {
      <div class="fixed inset-0 z-40 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-fade-in no-print">
        <div class="glass-card mx-4 w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 animate-slide-up">
          <h2 class="mb-5 text-xl font-semibold text-slate-800 dark:text-white">
            {{ editingTask() ? 'Edit Task' : 'Add New Task' }}
          </h2>
          <app-task-form
            [task]="editingTask()"
            [saving]="saving()"
            (saved)="onSave($event)"
            (cancelled)="closeForm()"
          />
        </div>
      </div>
    }
  `,
})
export class DashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly taskService = inject(TaskService);
  private readonly dashboardService = inject(DashboardService);
  private readonly snackbar = inject(SnackbarService);
  private readonly confirm = inject(ConfirmDialogService);

  @ViewChild('pieChart') pieChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('barChart') barChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('lineChart') lineChartRef!: ElementRef<HTMLCanvasElement>;

  readonly tasks = signal<Task[]>([]);
  readonly dashboard = signal<DashboardData | null>(null);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly showForm = signal(false);
  readonly editingTask = signal<Task | null>(null);
  readonly currentPage = signal(1);
  readonly totalPages = signal(1);

  searchTerm = '';
  filters: TaskFilters = { status: 'all', dateFilter: 'today', page: 1, pageSize: 10, sortBy: 'CreatedDate', sortOrder: 'desc' };

  readonly categories = CATEGORIES;
  readonly priorities = PRIORITIES;
  readonly dateFilters = DATE_FILTERS;
  readonly statusFilters = STATUS_FILTERS;

  private pieChart?: Chart;
  private barChart?: Chart;
  private lineChart?: Chart;
  private chartsInitialized = false;

  ngOnInit(): void {
    this.loadData();
    document.addEventListener('keydown', this.handleGlobalKeyboard);
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.initCharts(), 100);
  }

  ngOnDestroy(): void {
    this.pieChart?.destroy();
    this.barChart?.destroy();
    this.lineChart?.destroy();
    document.removeEventListener('keydown', this.handleGlobalKeyboard);
  }

  loadData(): void {
    this.loading.set(true);
    this.dashboardService.getDashboard().subscribe({
      next: (data) => {
        this.dashboard.set(data);
        if (this.chartsInitialized) this.updateCharts(data);
        else setTimeout(() => { this.initCharts(); }, 200);
      },
      error: (err) => this.snackbar.error(getApiErrorMessage(err)),
    });

    this.taskService.getTasks(this.filters).subscribe({
      next: (res) => {
        this.tasks.set(res.tasks);
        this.currentPage.set(res.page);
        this.totalPages.set(res.totalPages);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.snackbar.error(getApiErrorMessage(err));
      },
    });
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

  openForm(task?: Task): void {
    this.editingTask.set(task || null);
    this.showForm.set(true);
  }

  closeForm(): void {
    this.showForm.set(false);
    this.editingTask.set(null);
  }

  onSave(data: TaskFormData): void {
    this.saving.set(true);
    const editing = this.editingTask();
    const op = editing
      ? this.taskService.updateTask(editing.taskId, data)
      : this.taskService.createTask(data);

    op.subscribe({
      next: () => {
        this.saving.set(false);
        this.snackbar.success(editing ? 'Task updated' : 'Task created');
        this.closeForm();
        this.loadData();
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
      message: `Are you sure you want to delete "${task.taskName}"?`,
      confirmText: 'Delete',
      type: 'danger',
    });
    if (!confirmed) return;

    this.taskService.deleteTask(task.taskId).subscribe({
      next: () => {
        this.snackbar.success('Task deleted');
        this.loadData();
      },
      error: (err) => this.snackbar.error(getApiErrorMessage(err)),
    });
  }

  onComplete(task: Task): void {
    this.taskService.completeTask(task.taskId).subscribe({
      next: () => {
        this.snackbar.success('Task completed');
        this.loadData();
      },
      error: (err) => this.snackbar.error(getApiErrorMessage(err)),
    });
  }

  onDuplicate(task: Task): void {
    this.taskService.duplicateTask(task.taskId).subscribe({
      next: () => {
        this.snackbar.success('Task duplicated');
        this.loadData();
      },
      error: (err) => this.snackbar.error(getApiErrorMessage(err)),
    });
  }

  printTasks(): void {
    window.print();
  }

  private loadTasks(): void {
    this.loading.set(true);
    this.taskService.getTasks(this.filters).subscribe({
      next: (res) => {
        this.tasks.set(res.tasks);
        this.currentPage.set(res.page);
        this.totalPages.set(res.totalPages);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.snackbar.error(getApiErrorMessage(err));
      },
    });
  }

  private initCharts(): void {
    const data = this.dashboard();
    if (!data || !this.pieChartRef) return;

    this.pieChart?.destroy();
    this.barChart?.destroy();
    this.lineChart?.destroy();

    const isDark = document.documentElement.classList.contains('dark');
    const textColor = isDark ? '#94a3b8' : '#64748b';
    const gridColor = isDark ? '#334155' : '#e2e8f0';

    this.pieChart = new Chart(this.pieChartRef.nativeElement, {
      type: 'pie',
      data: {
        labels: ['Completed', 'Pending'],
        datasets: [{
          data: [data.completed, data.pending],
          backgroundColor: ['#16A34A', '#F59E0B'],
          borderWidth: 0,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom', labels: { color: textColor, padding: 16 } } },
      },
    });

    this.barChart = new Chart(this.barChartRef.nativeElement, {
      type: 'bar',
      data: {
        labels: data.categoryBreakdown.map((c) => c.category),
        datasets: [{
          label: 'Tasks',
          data: data.categoryBreakdown.map((c) => c.count),
          backgroundColor: '#2563EB',
          borderRadius: 6,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: textColor, maxRotation: 45 }, grid: { display: false } },
          y: { ticks: { color: textColor, stepSize: 1 }, grid: { color: gridColor } },
        },
      },
    });

    this.lineChart = new Chart(this.lineChartRef.nativeElement, {
      type: 'line',
      data: {
        labels: data.dailyProductivity.map((d) => d.date.slice(5)),
        datasets: [{
          label: 'Completion %',
          data: data.dailyProductivity.map((d) => d.percentage),
          borderColor: '#2563EB',
          backgroundColor: 'rgba(37, 99, 235, 0.1)',
          fill: true,
          tension: 0.4,
          pointRadius: 3,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: textColor }, grid: { display: false } },
          y: { ticks: { color: textColor }, grid: { color: gridColor }, min: 0, max: 100 },
        },
      },
    });

    this.chartsInitialized = true;
  }

  private updateCharts(data: DashboardData): void {
    if (!this.pieChart || !this.barChart || !this.lineChart) return;

    this.pieChart.data.datasets[0].data = [data.completed, data.pending];
    this.pieChart.update();

    this.barChart.data.labels = data.categoryBreakdown.map((c) => c.category);
    this.barChart.data.datasets[0].data = data.categoryBreakdown.map((c) => c.count);
    this.barChart.update();

    this.lineChart.data.labels = data.dailyProductivity.map((d) => d.date.slice(5));
    this.lineChart.data.datasets[0].data = data.dailyProductivity.map((d) => d.percentage);
    this.lineChart.update();
  }

  private handleGlobalKeyboard = (e: KeyboardEvent): void => {
    if (e.ctrlKey && e.key === 'Enter' && this.tasks().length > 0) {
      const firstPending = this.tasks().find((t) => !t.status);
      if (firstPending) this.onComplete(firstPending);
    }
  };
}
