import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { TaskService } from '../../services/task.service';
import { DashboardService } from '../../services/dashboard.service';
import { SnackbarService } from '../../services/snackbar.service';
import { Task } from '../../models/task.model';
import { CalendarDay } from '../../models/dashboard.model';
import { TaskCardComponent } from '../../components/task-card/task-card.component';
import { LoadingSkeletonComponent } from '../../components/loading-skeleton/loading-skeleton.component';
import { EmptyStateComponent } from '../../components/empty-state/empty-state.component';
import { getApiErrorMessage, formatDate } from '../../shared/utils';

interface CalendarCell {
  date: Date;
  day: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  taskCount: number;
  dateStr: string;
}

@Component({
  selector: 'app-calendar',
  standalone: true,
  imports: [TaskCardComponent, LoadingSkeletonComponent, EmptyStateComponent],
  template: `
    <div class="space-y-6 animate-fade-in">
      <div class="glass-card p-5">
        <div class="mb-6 flex items-center justify-between">
          <button class="btn-icon" (click)="prevMonth()">
            <span class="material-icons">chevron_left</span>
          </button>
          <h2 class="text-xl font-semibold text-slate-800 dark:text-white">{{ monthLabel() }}</h2>
          <button class="btn-icon" (click)="nextMonth()">
            <span class="material-icons">chevron_right</span>
          </button>
        </div>

        <div class="grid grid-cols-7 gap-1 text-center text-xs font-semibold uppercase text-slate-500 dark:text-slate-400 mb-2">
          @for (day of weekDays; track day) {
            <div class="py-2">{{ day }}</div>
          }
        </div>

        <div class="grid grid-cols-7 gap-1">
          @for (cell of calendarCells(); track cell.dateStr) {
            <button
              class="relative flex flex-col items-center rounded-xl p-2 min-h-[60px] transition-all duration-200"
              [class]="cellClass(cell)"
              (click)="selectDate(cell)"
            >
              <span class="text-sm font-medium">{{ cell.day }}</span>
              @if (cell.taskCount > 0) {
                <div class="mt-1 flex gap-0.5">
                  @for (dot of getDots(cell.taskCount); track $index) {
                    <span class="h-1.5 w-1.5 rounded-full bg-primary"></span>
                  }
                </div>
                <span class="mt-0.5 text-[10px] text-primary font-medium">{{ cell.taskCount }}</span>
              }
            </button>
          }
        </div>
      </div>

      <div class="glass-card p-5">
        <h3 class="mb-4 text-lg font-semibold text-slate-800 dark:text-white">
          Tasks for {{ selectedDateLabel() }}
        </h3>
        @if (loading()) {
          <app-loading-skeleton [rows]="[1, 2, 3]" />
        } @else if (selectedTasks().length === 0) {
          <app-empty-state icon="event_busy" title="No tasks" description="No tasks found for the selected date." />
        } @else {
          <div class="space-y-3">
            @for (task of selectedTasks(); track task.taskId) {
              <app-task-card [task]="task" />
            }
          </div>
        }
      </div>
    </div>
  `,
})
export class CalendarComponent implements OnInit {
  private readonly taskService = inject(TaskService);
  private readonly dashboardService = inject(DashboardService);
  private readonly snackbar = inject(SnackbarService);

  readonly currentMonth = signal(new Date());
  readonly selectedDate = signal(formatDate());
  readonly selectedTasks = signal<Task[]>([]);
  readonly loading = signal(false);
  readonly calendarData = signal<CalendarDay[]>([]);

  readonly weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  readonly monthLabel = computed(() => {
    const d = this.currentMonth();
    return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  });

  readonly selectedDateLabel = computed(() => {
    return new Date(this.selectedDate() + 'T00:00:00').toLocaleDateString('en-US', {
      weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
    });
  });

  readonly calendarCells = computed(() => this.buildCalendar());

  ngOnInit(): void {
    this.dashboardService.getDashboard().subscribe({
      next: (data) => this.calendarData.set(data.calendarData),
      error: (err) => this.snackbar.error(getApiErrorMessage(err)),
    });
    this.loadTasksForDate(this.selectedDate());
  }

  prevMonth(): void {
    const d = new Date(this.currentMonth());
    d.setMonth(d.getMonth() - 1);
    this.currentMonth.set(d);
  }

  nextMonth(): void {
    const d = new Date(this.currentMonth());
    d.setMonth(d.getMonth() + 1);
    this.currentMonth.set(d);
  }

  selectDate(cell: CalendarCell): void {
    this.selectedDate.set(cell.dateStr);
    this.loadTasksForDate(cell.dateStr);
  }

  getDots(count: number): number[] {
    return Array.from({ length: Math.min(count, 3) }, (_, i) => i);
  }

  cellClass(cell: CalendarCell): string {
    const base = 'hover:bg-blue-50 dark:hover:bg-slate-700/50';
    if (cell.dateStr === this.selectedDate()) return `${base} bg-primary/10 ring-2 ring-primary`;
    if (cell.isToday) return `${base} bg-blue-50 dark:bg-blue-900/20`;
    if (!cell.isCurrentMonth) return `${base} text-slate-300 dark:text-slate-600`;
    return base;
  }

  private buildCalendar(): CalendarCell[] {
    const month = this.currentMonth();
    const year = month.getFullYear();
    const m = month.getMonth();
    const firstDay = new Date(year, m, 1);
    const lastDay = new Date(year, m + 1, 0);
    const startPad = firstDay.getDay();
    const cells: CalendarCell[] = [];
    const today = formatDate();
    const dataMap = new Map(this.calendarData().map((d) => [d.date, d.taskCount]));

    for (let i = startPad - 1; i >= 0; i--) {
      const d = new Date(year, m, -i);
      cells.push(this.makeCell(d, false, today, dataMap));
    }
    for (let day = 1; day <= lastDay.getDate(); day++) {
      const d = new Date(year, m, day);
      cells.push(this.makeCell(d, true, today, dataMap));
    }
    const remaining = 42 - cells.length;
    for (let i = 1; i <= remaining; i++) {
      const d = new Date(year, m + 1, i);
      cells.push(this.makeCell(d, false, today, dataMap));
    }
    return cells;
  }

  private makeCell(date: Date, isCurrentMonth: boolean, today: string, dataMap: Map<string, number>): CalendarCell {
    const dateStr = formatDate(date);
    return {
      date,
      day: date.getDate(),
      isCurrentMonth,
      isToday: dateStr === today,
      taskCount: dataMap.get(dateStr) || 0,
      dateStr,
    };
  }

  private loadTasksForDate(date: string): void {
    this.loading.set(true);
    this.taskService.getTasksByDate(date).subscribe({
      next: (res) => {
        this.selectedTasks.set(res.tasks);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.snackbar.error(getApiErrorMessage(err));
      },
    });
  }
}
