import { Component, inject } from '@angular/core';
import { ConfirmDialogService } from '../../services/confirm-dialog.service';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  template: `
    @if (confirmService.dialog(); as dialog) {
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-fade-in">
        <div class="glass-card mx-4 w-full max-w-md animate-slide-up p-6">
          <div class="mb-4 flex items-center gap-3">
            <span class="material-icons text-2xl" [class]="iconClass[dialog.type || 'warning']">
              {{ icons[dialog.type || 'warning'] }}
            </span>
            <h3 class="text-lg font-semibold text-slate-800 dark:text-white">{{ dialog.title }}</h3>
          </div>
          <p class="mb-6 text-sm text-slate-600 dark:text-slate-300">{{ dialog.message }}</p>
          <div class="flex justify-end gap-3">
            <button class="btn-secondary" (click)="confirmService.reject()">{{ dialog.cancelText }}</button>
            <button
              class="rounded-xl px-4 py-2.5 text-sm font-medium text-white transition-all"
              [class]="dialog.type === 'danger' ? 'bg-danger hover:bg-red-700' : 'bg-primary hover:bg-blue-700'"
              (click)="confirmService.accept()"
            >
              {{ dialog.confirmText }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class ConfirmDialogComponent {
  readonly confirmService = inject(ConfirmDialogService);
  readonly icons = { danger: 'delete_forever', warning: 'help_outline', info: 'info' };
  readonly iconClass = {
    danger: 'text-danger',
    warning: 'text-warning',
    info: 'text-primary',
  };
}
