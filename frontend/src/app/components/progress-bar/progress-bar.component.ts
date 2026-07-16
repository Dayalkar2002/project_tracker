import { Component, input } from '@angular/core';

@Component({
  selector: 'app-progress-bar',
  standalone: true,
  template: `
    <div class="w-full">
      @if (showLabel()) {
        <div class="mb-2 flex items-center justify-between text-sm">
          <span class="font-medium text-slate-600 dark:text-slate-300">{{ label() }}</span>
          <span class="font-semibold text-primary">{{ percentage() }}%</span>
        </div>
      }
      <div class="h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
        <div
          class="h-full rounded-full bg-gradient-to-r from-primary to-blue-400 transition-all duration-700 ease-out"
          [style.width.%]="percentage()"
        ></div>
      </div>
    </div>
  `,
})
export class ProgressBarComponent {
  readonly percentage = input(0);
  readonly label = input("Today's Progress");
  readonly showLabel = input(true);
}
