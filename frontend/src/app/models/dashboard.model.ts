export interface DashboardData {
  todayTotal: number;
  completed: number;
  pending: number;
  completionPercentage: number;
  currentStreak: number;
  longestStreak: number;
  averageCompletion: number;
  categoryBreakdown: CategoryBreakdown[];
  dailyProductivity: DailyProductivity[];
  calendarData: CalendarDay[];
}

export interface CategoryBreakdown {
  category: string;
  count: number;
}

export interface DailyProductivity {
  date: string;
  total: number;
  completed: number;
  percentage: number;
}

export interface CalendarDay {
  date: string;
  taskCount: number;
}
