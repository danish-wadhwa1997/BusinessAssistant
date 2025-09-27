export interface CashFlowEntry {
  id: string;
  businessId: string;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  description: string;
  date: Date;
  source: string;
  tags: string[];
}

export interface BusinessMetrics {
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  profitMargin: number;
  monthlyGrowth: number;
  topCategories: Array<{
    category: string;
    amount: number;
    percentage: number;
  }>;
}

export interface BusinessStrategy {
  id: string;
  title: string;
  description: string;
  category: 'marketing' | 'operations' | 'finance' | 'growth' | 'technology';
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'draft' | 'active' | 'completed' | 'paused';
  targetDate: Date;
  progress: number; // 0-100
  resources: string[];
  milestones: Array<{
    id: string;
    title: string;
    completed: boolean;
    dueDate: Date;
  }>;
}

export interface ChatMessage {
  id: string;
  userId: string;
  businessId: string;
  content: string;
  type: 'user' | 'assistant';
  timestamp: Date;
  language: 'en' | 'hi' | 'pa';
  context?: {
    module: string;
    action?: string;
    data?: any;
  };
}
