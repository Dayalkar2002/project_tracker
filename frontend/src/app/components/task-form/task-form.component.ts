import {
  Component, input, output, OnInit, OnDestroy, inject, effect,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Task, CATEGORIES, PRIORITIES, TaskFormData } from '../../models/task.model';
import { saveDraft, loadDraft, clearDraft, formatDate } from '../../shared/utils';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-5">
      <div>
        <label class="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
          Task Name <span class="text-danger">*</span>
        </label>
        <input type="text" formControlName="taskName" class="input-field" placeholder="Enter task name" maxlength="300" />
        @if (form.controls.taskName.touched && form.controls.taskName.errors?.['required']) {
          <p class="mt-1 text-xs text-danger">Task name is required</p>
        }
        @if (form.controls.taskName.errors?.['maxlength']) {
          <p class="mt-1 text-xs text-danger">Maximum 300 characters</p>
        }
      </div>

      <div>
        <label class="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">Description</label>
        <textarea formControlName="description" rows="3" class="input-field resize-none" placeholder="Task description" maxlength="5000"></textarea>
      </div>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label class="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Category <span class="text-danger">*</span>
          </label>
          <select formControlName="category" class="input-field">
            <option value="">Select category</option>
            @for (cat of categories; track cat) {
              <option [value]="cat">{{ cat }}</option>
            }
          </select>
          @if (form.controls.category.touched && form.controls.category.errors?.['required']) {
            <p class="mt-1 text-xs text-danger">Category is required</p>
          }
        </div>

        <div>
          <label class="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Priority <span class="text-danger">*</span>
          </label>
          <select formControlName="priority" class="input-field">
            <option value="">Select priority</option>
            @for (p of priorities; track p) {
              <option [value]="p">{{ p }}</option>
            }
          </select>
          @if (form.controls.priority.touched && form.controls.priority.errors?.['required']) {
            <p class="mt-1 text-xs text-danger">Priority is required</p>
          }
        </div>
      </div>

      <div>
        <label class="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
          Target Date <span class="text-danger">*</span>
        </label>
        <input type="date" formControlName="targetDate" class="input-field" />
        @if (form.controls.targetDate.touched && form.controls.targetDate.errors?.['required']) {
          <p class="mt-1 text-xs text-danger">Target date is required</p>
        }
      </div>

      <div>
        <label class="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">Remarks</label>
        <textarea formControlName="remarks" rows="2" class="input-field resize-none" placeholder="Additional remarks" maxlength="5000"></textarea>
      </div>

      <div class="flex items-center gap-2">
        <input type="checkbox" formControlName="status" id="completed" class="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary" />
        <label for="completed" class="text-sm font-medium text-slate-700 dark:text-slate-300">Mark as Completed</label>
      </div>

      <div class="flex flex-wrap gap-3 pt-2">
        <button type="submit" class="btn-primary" [disabled]="saving()">
          <span class="material-icons text-lg">{{ saving() ? 'hourglass_empty' : 'save' }}</span>
          {{ saving() ? 'Saving...' : 'Save' }}
        </button>
        <button type="button" class="btn-secondary" (click)="cancelled.emit()">Cancel</button>
        @if (!task()) {
          <span class="ml-auto text-xs text-slate-400 self-center">Draft auto-saved · Ctrl+S to save</span>
        }
      </div>
    </form>
  `,
})
export class TaskFormComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);

  readonly task = input<Task | null>(null);
  readonly saving = input(false);
  readonly saved = output<TaskFormData>();
  readonly cancelled = output<void>();

  readonly categories = CATEGORIES;
  readonly priorities = PRIORITIES;

  readonly form = this.fb.nonNullable.group({
    taskName: ['', [Validators.required, Validators.maxLength(300)]],
    description: ['', Validators.maxLength(5000)],
    category: ['' as TaskFormData['category'], Validators.required],
    priority: ['' as TaskFormData['priority'], Validators.required],
    remarks: ['', Validators.maxLength(5000)],
    status: [false],
    targetDate: [formatDate(), Validators.required],
  });

  private autoSaveInterval: ReturnType<typeof setInterval> | null = null;

  constructor() {
    effect(() => {
      const t = this.task();
      if (t) {
        this.form.patchValue({
          taskName: t.taskName,
          description: t.description || '',
          category: t.category,
          priority: t.priority,
          remarks: t.remarks || '',
          status: t.status,
          targetDate: t.targetDate,
        });
      }
    });
  }

  ngOnInit(): void {
    if (!this.task()) {
      const draft = loadDraft<TaskFormData>();
      if (draft) {
        this.form.patchValue(draft);
      }
      this.autoSaveInterval = setInterval(() => {
        if (this.form.dirty && !this.task()) {
          saveDraft(this.form.getRawValue());
        }
      }, 3000);
    }

    document.addEventListener('keydown', this.handleKeyboard);
  }

  ngOnDestroy(): void {
    if (this.autoSaveInterval) clearInterval(this.autoSaveInterval);
    document.removeEventListener('keydown', this.handleKeyboard);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (!this.task()) clearDraft();
    this.saved.emit(this.form.getRawValue());
  }

  saveFromShortcut(): void {
    this.onSubmit();
  }

  private handleKeyboard = (e: KeyboardEvent): void => {
    if (e.ctrlKey && e.key === 's') {
      e.preventDefault();
      this.saveFromShortcut();
    }
  };
}
