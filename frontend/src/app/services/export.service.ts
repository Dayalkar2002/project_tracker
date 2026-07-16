import { Injectable } from '@angular/core';
import * as XLSX from 'xlsx';
import { Task } from '../models/task.model';

@Injectable({ providedIn: 'root' })
export class ExportService {
  exportTasksToExcel(tasks: Task[], filename = 'tasks-export'): void {
    const data = tasks.map((t) => ({
      'Task ID': t.taskId,
      'Task Name': t.taskName,
      Description: t.description || '',
      Category: t.category,
      Priority: t.priority,
      Status: t.displayStatus,
      'Target Date': t.targetDate,
      Remarks: t.remarks || '',
      'Created Date': this.formatDateTime(t.createdDate),
      'Completed Date': t.completedDate ? this.formatDateTime(t.completedDate) : '',
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Tasks');
    XLSX.writeFile(workbook, `${filename}.xlsx`);
  }

  private formatDateTime(dateStr: string): string {
    return new Date(dateStr).toLocaleString();
  }
}
