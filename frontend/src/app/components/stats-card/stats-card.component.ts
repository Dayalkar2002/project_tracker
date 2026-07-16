import { Component, input } from '@angular/core';

@Component({
  selector: 'app-stats-card',
  standalone: true,
  template: `
    <div class="glass-card animate-slide-up p-5">
      <div class="flex items-start justify-between">
        <div>
          <p class="text-sm font-medium text-slate-500 dark:text-slate-400">{{ label() }}</p>
          <p class="mt-2 text-3xl font-bold" [class]="valueColor()">{{ value() }}</p>
          @if (subtitle()) {
            <p class="mt-1 text-xs text-slate-400">{{ subtitle() }}</p>
          }
        </div>
        <div class="flex h-12 w-12 items-center justify-center rounded-xl" [class]="iconBg()">
          <span class="material-icons text-xl" [class]="iconColor()">{{ icon() }}</span>
        </div>
      </div>
    </div>
  `,
})
export class StatsCardComponent {
  readonly label = input.required<string>();
  readonly value = input.required<string | number>();
  readonly icon = input.required<string>();
  readonly valueColor = input('text-slate-800 dark:text-white');
  readonly iconBg = input('bg-blue-50 dark:bg-blue-900/30');
  readonly iconColor = input('text-primary');
  readonly subtitle = input('');
}
