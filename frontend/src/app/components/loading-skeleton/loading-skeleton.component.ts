import { Component, input } from '@angular/core';

@Component({
  selector: 'app-loading-skeleton',
  standalone: true,
  template: `
    <div class="space-y-4 animate-fade-in">
      @for (row of rows(); track $index) {
        <div class="flex gap-4">
          <div class="skeleton h-10 w-10 rounded-xl"></div>
          <div class="flex-1 space-y-2">
            <div class="skeleton h-4 w-3/4"></div>
            <div class="skeleton h-3 w-1/2"></div>
          </div>
        </div>
      }
    </div>
  `,
})
export class LoadingSkeletonComponent {
  readonly rows = input([1, 2, 3, 4, 5]);
}
