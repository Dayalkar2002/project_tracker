export type TaskStatus = 'Completed' | 'Pending' | 'Overdue';
export type TaskPriority = 'High' | 'Medium' | 'Low';
export type TaskCategory =
  | 'Development'
  | 'Bug Fix'
  | 'Meeting'
  | 'Learning'
  | 'Testing'
  | 'Research'
  | 'Deployment'
  | 'Client Work';

export interface Task {
  taskId: number;
  taskName: string;
  description: string | null;
  category: TaskCategory;
  priority: TaskPriority;
  remarks: string | null;
  status: boolean;
  displayStatus: TaskStatus;
  targetDate: string;
  createdDate: string;
  completedDate: string | null;
  updatedDate: string;
}

export interface TaskFormData {
  taskName: string;
  description: string;
  category: TaskCategory | '';
  priority: TaskPriority | '';
  remarks: string;
  status: boolean;
  targetDate: string;
}

export interface TaskFilters {
  search?: string;
  status?: string;
  priority?: string;
  category?: string;
  dateFilter?: string;
  dateFrom?: string;
  dateTo?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  pageSize?: number;
}

export interface TaskListResponse {
  tasks: Task[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export const CATEGORIES: TaskCategory[] = [
  'Development',
  'Bug Fix',
  'Meeting',
  'Learning',
  'Testing',
  'Research',
  'Deployment',
  'Client Work',
];

export const PRIORITIES: TaskPriority[] = ['High', 'Medium', 'Low'];

export const DATE_FILTERS = [
  { value: '', label: 'All Dates' },
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: 'thisWeek', label: 'This Week' },
  { value: 'thisMonth', label: 'This Month' },
];

export const STATUS_FILTERS = [
  { value: 'all', label: 'All Status' },
  { value: 'completed', label: 'Completed' },
  { value: 'pending', label: 'Pending' },
  { value: 'overdue', label: 'Overdue' },
];
