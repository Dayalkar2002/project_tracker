import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  template: `
    <div class="flex flex-col items-center justify-center py-16 text-center animate-fade-in">
      <div class="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
        <span class="material-icons text-4xl text-slate-400">{{ icon() }}</span>
      </div>
      <h3 class="mb-2 text-lg font-semibold text-slate-700 dark:text-slate-200">{{ title() }}</h3>
      <p class="max-w-sm text-sm text-slate-500 dark:text-slate-400">{{ description() }}</p>
      @if (actionLabel()) {
        <button class="btn-primary mt-6" (click)="actionClick.emit()">
          <span class="material-icons text-lg">add</span>
          {{ actionLabel() }}
        </button>
      }
    </div>
  `,
})
export class EmptyStateComponent {
  readonly icon = input('task_alt');
  readonly title = input('No tasks found');
  readonly description = input('Get started by adding your first task for today.');
  readonly actionLabel = input('');
  readonly actionClick = output<void>();
}
