import { Injectable, signal } from '@angular/core';

export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'warning' | 'info';
}

@Injectable({ providedIn: 'root' })
export class ConfirmDialogService {
  readonly dialog = signal<ConfirmDialogData | null>(null);
  private resolveFn: ((value: boolean) => void) | null = null;

  confirm(data: ConfirmDialogData): Promise<boolean> {
    this.dialog.set({
      confirmText: 'Confirm',
      cancelText: 'Cancel',
      type: 'warning',
      ...data,
    });
    return new Promise((resolve) => {
      this.resolveFn = resolve;
    });
  }

  accept(): void {
    this.resolveFn?.(true);
    this.close();
  }

  reject(): void {
    this.resolveFn?.(false);
    this.close();
  }

  private close(): void {
    this.dialog.set(null);
    this.resolveFn = null;
  }
}
