import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { SnackbarComponent } from './components/snackbar/snackbar.component';
import { ConfirmDialogComponent } from './components/confirm-dialog/confirm-dialog.component';
import { ThemeService } from './services/theme.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, SnackbarComponent, ConfirmDialogComponent],
  template: `
    <div class="min-h-screen bg-background dark:bg-slate-900 transition-colors duration-300">
      <!-- Gradient Header -->
      <header class="no-print sticky top-0 z-30 bg-gradient-to-r from-primary via-blue-600 to-indigo-600 shadow-lg">
        <div class="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div class="flex items-center gap-3">
            <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
              <span class="material-icons text-white">track_changes</span>
            </div>
            <div>
              <h1 class="text-lg font-bold text-white sm:text-xl">Daily Work Tracker</h1>
              <p class="text-xs text-blue-100 hidden sm:block">Track your daily productivity</p>
            </div>
          </div>

          <nav class="flex items-center gap-1 sm:gap-2">
            @for (link of navLinks; track link.path) {
              <a
                [routerLink]="link.path"
                routerLinkActive="bg-white/20 text-white"
                class="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-blue-100 transition-all duration-200 hover:bg-white/10 hover:text-white"
              >
                <span class="material-icons text-lg">{{ link.icon }}</span>
                <span class="hidden sm:inline">{{ link.label }}</span>
              </a>
            }
            <button
              class="ml-2 flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white transition-all hover:bg-white/20"
              (click)="theme.toggle()"
              [title]="theme.isDark() ? 'Light Mode' : 'Dark Mode'"
            >
              <span class="material-icons">{{ theme.isDark() ? 'light_mode' : 'dark_mode' }}</span>
            </button>
          </nav>
        </div>
      </header>

      <main class="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <router-outlet />
      </main>

      <app-snackbar />
      <app-confirm-dialog />
    </div>
  `,
})
export class App {
  readonly theme = inject(ThemeService);

  readonly navLinks = [
    { path: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
    { path: '/calendar', label: 'Calendar', icon: 'calendar_month' },
    { path: '/history', label: 'History', icon: 'history' },
  ];
}
