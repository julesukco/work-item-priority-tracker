export interface WorkItem {
  id: string;
  title: string;
  description?: string;
  source: 'self' | 'assigned';
  priority: number;
  dailyActivity: Record<string, number>; // date string -> count
  completed?: boolean;
  completedAt?: string;
}

export interface Category {
  id: string;
  name: string;
  items: WorkItem[];
  color: string;
}

export interface AppState {
  categories: Category[];
}