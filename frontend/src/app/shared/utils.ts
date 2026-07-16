const DRAFT_KEY = 'dwt-task-draft';

export function saveDraft(data: unknown): void {
  localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
}

export function loadDraft<T>(): T | null {
  const raw = localStorage.getItem(DRAFT_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function clearDraft(): void {
  localStorage.removeItem(DRAFT_KEY);
}

export function formatDate(date: Date = new Date()): string {
  return date.toISOString().split('T')[0];
}

export function formatTime(dateStr: string | null): string {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function formatDateTime(dateStr: string | null): string {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleString();
}

export function getApiErrorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'error' in error) {
    const err = error as { error?: { message?: string } };
    if (err.error?.message) return err.error.message;
  }
  if (error && typeof error === 'object' && 'message' in error) {
    return (error as { message: string }).message;
  }
  return 'An unexpected error occurred';
}
