import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { Task, TaskFilters, TaskFormData, TaskListResponse } from '../models/task.model';

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  getTasks(filters: TaskFilters = {}): Observable<TaskListResponse> {
    return this.http.get<ApiResponse<TaskListResponse>>(`${this.baseUrl}/tasks`, {
      params: this.buildParams(filters),
    }).pipe(map((res) => res.data));
  }

  getTodayTasks(): Observable<TaskListResponse> {
    return this.http.get<ApiResponse<TaskListResponse>>(`${this.baseUrl}/tasks/today`)
      .pipe(map((res) => res.data));
  }

  getHistoryTasks(filters: TaskFilters = {}): Observable<TaskListResponse> {
    return this.http.get<ApiResponse<TaskListResponse>>(`${this.baseUrl}/tasks/history`, {
      params: this.buildParams(filters),
    }).pipe(map((res) => res.data));
  }

  getTasksByDate(date: string): Observable<TaskListResponse> {
    return this.http.get<ApiResponse<TaskListResponse>>(`${this.baseUrl}/tasks/by-date`, {
      params: new HttpParams().set('date', date),
    }).pipe(map((res) => res.data));
  }

  createTask(task: TaskFormData): Observable<Task> {
    return this.http.post<ApiResponse<Task>>(`${this.baseUrl}/task`, task)
      .pipe(map((res) => res.data));
  }

  updateTask(id: number, task: TaskFormData): Observable<Task> {
    return this.http.put<ApiResponse<Task>>(`${this.baseUrl}/task/${id}`, task)
      .pipe(map((res) => res.data));
  }

  deleteTask(id: number): Observable<void> {
    return this.http.delete<ApiResponse<void>>(`${this.baseUrl}/task/${id}`)
      .pipe(map(() => undefined));
  }

  completeTask(id: number): Observable<Task> {
    return this.http.put<ApiResponse<Task>>(`${this.baseUrl}/task/complete/${id}`, {})
      .pipe(map((res) => res.data));
  }

  duplicateTask(id: number): Observable<Task> {
    return this.http.post<ApiResponse<Task>>(`${this.baseUrl}/task/duplicate/${id}`, {})
      .pipe(map((res) => res.data));
  }

  private buildParams(filters: TaskFilters): HttpParams {
    let params = new HttpParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, String(value));
      }
    });
    return params;
  }
}
