import { Component, inject } from '@angular/core';
import { SnackbarService } from '../../services/snackbar.service';

@Component({
  selector: 'app-snackbar',
  standalone: true,
  template: `
    @if (snackbarService.message(); as msg) {
      <div
        class="fixed bottom-6 right-6 z-50 flex max-w-sm animate-slide-up items-center gap-3 rounded-xl px-5 py-3 shadow-lg"
        [class]="typeClasses[msg.type]"
        role="alert"
      >
        <span class="material-icons text-lg">{{ icons[msg.type] }}</span>
        <span class="flex-1 text-sm font-medium">{{ msg.message }}</span>
        <button class="btn-icon !h-7 !w-7" (click)="snackbarService.dismiss()" aria-label="Dismiss">
          <span class="material-icons text-sm">close</span>
        </button>
      </div>
    }
  `,
})
export class SnackbarComponent {
  readonly snackbarService = inject(SnackbarService);
  readonly icons = { success: 'check_circle', error: 'error', warning: 'warning', info: 'info' };
  readonly typeClasses = {
    success: 'bg-green-600 text-white',
    error: 'bg-danger text-white',
    warning: 'bg-warning text-white',
    info: 'bg-primary text-white',
  };
}
