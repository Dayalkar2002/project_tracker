import { Injectable, signal } from '@angular/core';

export type SnackbarType = 'success' | 'error' | 'warning' | 'info';

export interface SnackbarMessage {
  message: string;
  type: SnackbarType;
}

@Injectable({ providedIn: 'root' })
export class SnackbarService {
  readonly message = signal<SnackbarMessage | null>(null);
  private timeoutId: ReturnType<typeof setTimeout> | null = null;

  show(message: string, type: SnackbarType = 'info', duration = 3500): void {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }
    this.message.set({ message, type });
    this.timeoutId = setTimeout(() => this.dismiss(), duration);
  }

  success(message: string): void {
    this.show(message, 'success');
  }

  error(message: string): void {
    this.show(message, 'error', 5000);
  }

  dismiss(): void {
    this.message.set(null);
  }
}
