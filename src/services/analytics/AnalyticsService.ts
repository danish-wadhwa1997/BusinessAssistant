import AsyncStorage from '@react-native-async-storage/async-storage';
import { CashFlowEntry, BusinessMetrics } from '../../types/business';
import { User } from '../../types/user';

interface UserInteraction {
  id: string;
  userId: string;
  businessId: string;
  action: string;
  resource: string;
  timestamp: Date;
  metadata?: Record<string, any>;
}

interface BusinessInsight {
  id: string;
  businessId: string;
  type: 'revenue' | 'expense' | 'profit' | 'growth' | 'efficiency' | 'risk';
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  recommendation: string;
  generatedAt: Date;
  isRead: boolean;
}

interface UsageAnalytics {
  totalSessions: number;
  averageSessionDuration: number;
  mostUsedFeatures: Array<{
    feature: string;
    count: number;
    percentage: number;
  }>;
  voiceCommandUsage: number;
  chatInteractions: number;
  cashFlowEntries: number;
  strategiesCreated: number;
}

interface BusinessTrend {
  period: string;
  revenue: number;
  expenses: number;
  profit: number;
  growth: number;
}

class AnalyticsService {
  private readonly INTERACTIONS_KEY = 'user_interactions';
  private readonly INSIGHTS_KEY = 'business_insights';
  private readonly USAGE_KEY = 'usage_analytics';

  async trackInteraction(
    userId: string,
    businessId: string,
    action: string,
    resource: string,
    metadata?: Record<string, any>
  ): Promise<void> {
    try {
      const interaction: UserInteraction = {
        id: this.generateId(),
        userId,
        businessId,
        action,
        resource,
        timestamp: new Date(),
        metadata,
      };

      const interactions = await this.getInteractions();
      interactions.push(interaction);
      
      // Keep only last 1000 interactions to prevent storage bloat
      if (interactions.length > 1000) {
        interactions.splice(0, interactions.length - 1000);
      }

      await AsyncStorage.setItem(this.INTERACTIONS_KEY, JSON.stringify(interactions));
      
      // Generate insights based on new interaction
      await this.generateInsights(businessId, interaction);
    } catch (error) {
      console.error('Failed to track interaction:', error);
    }
  }

  async getBusinessMetrics(businessId: string, period: 'week' | 'month' | 'quarter' | 'year'): Promise<BusinessMetrics> {
    try {
      const interactions = await this.getInteractions();
      const businessInteractions = interactions.filter(i => i.businessId === businessId);
      
      // Calculate metrics based on interactions and cash flow data
      const cashFlowData = await this.getCashFlowData(businessId);
      
      const totalRevenue = cashFlowData
        .filter(entry => entry.type === 'income')
        .reduce((sum, entry) => sum + entry.amount, 0);

      const totalExpenses = cashFlowData
        .filter(entry => entry.type === 'expense')
        .reduce((sum, entry) => sum + entry.amount, 0);

      const netProfit = totalRevenue - totalExpenses;
      const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

      // Calculate growth based on period
      const growth = await this.calculateGrowth(businessId, period);

      // Top categories
      const categoryTotals: Record<string, number> = {};
      cashFlowData.forEach(entry => {
        categoryTotals[entry.category] = (categoryTotals[entry.category] || 0) + entry.amount;
      });

      const topCategories = Object.entries(categoryTotals)
        .map(([category, amount]) => ({
          category,
          amount,
          percentage: totalRevenue > 0 ? (amount / totalRevenue) * 100 : 0,
        }))
        .sort((a, b) => b.amount - a.amount)
        .slice(0, 5);

      return {
        totalRevenue,
        totalExpenses,
        netProfit,
        profitMargin,
        monthlyGrowth: growth,
        topCategories,
      };
    } catch (error) {
      console.error('Failed to get business metrics:', error);
      return this.getDefaultMetrics();
    }
  }

  async generateInsights(businessId: string, interaction: UserInteraction): Promise<void> {
    try {
      const insights = await this.getInsights();
      const businessInsights = insights.filter(i => i.businessId === businessId);
      
      // Generate insights based on interaction patterns
      const newInsights = await this.analyzeInteractionPatterns(businessId, interaction);
      
      // Add new insights
      businessInsights.push(...newInsights);
      
      // Keep only last 50 insights per business
      if (businessInsights.length > 50) {
        businessInsights.splice(0, businessInsights.length - 50);
      }

      // Update insights for this business
      const allInsights = insights.filter(i => i.businessId !== businessId);
      allInsights.push(...businessInsights);
      
      await AsyncStorage.setItem(this.INSIGHTS_KEY, JSON.stringify(allInsights));
    } catch (error) {
      console.error('Failed to generate insights:', error);
    }
  }

  async getInsights(businessId: string): Promise<BusinessInsight[]> {
    try {
      const insights = await this.getInsights();
      return insights.filter(i => i.businessId === businessId);
    } catch (error) {
      console.error('Failed to get insights:', error);
      return [];
    }
  }

  async markInsightAsRead(insightId: string): Promise<void> {
    try {
      const insights = await this.getInsights();
      const insight = insights.find(i => i.id === insightId);
      if (insight) {
        insight.isRead = true;
        await AsyncStorage.setItem(this.INSIGHTS_KEY, JSON.stringify(insights));
      }
    } catch (error) {
      console.error('Failed to mark insight as read:', error);
    }
  }

  async getUsageAnalytics(businessId: string): Promise<UsageAnalytics> {
    try {
      const interactions = await this.getInteractions();
      const businessInteractions = interactions.filter(i => i.businessId === businessId);
      
      const totalSessions = this.calculateSessions(businessInteractions);
      const averageSessionDuration = this.calculateAverageSessionDuration(businessInteractions);
      const mostUsedFeatures = this.calculateMostUsedFeatures(businessInteractions);
      
      const voiceCommandUsage = businessInteractions.filter(i => i.action === 'voice_command').length;
      const chatInteractions = businessInteractions.filter(i => i.resource === 'chat').length;
      const cashFlowEntries = businessInteractions.filter(i => i.resource === 'cashflow').length;
      const strategiesCreated = businessInteractions.filter(i => i.action === 'create_strategy').length;

      return {
        totalSessions,
        averageSessionDuration,
        mostUsedFeatures,
        voiceCommandUsage,
        chatInteractions,
        cashFlowEntries,
        strategiesCreated,
      };
    } catch (error) {
      console.error('Failed to get usage analytics:', error);
      return this.getDefaultUsageAnalytics();
    }
  }

  async getBusinessTrends(businessId: string, periods: number = 12): Promise<BusinessTrend[]> {
    try {
      const trends: BusinessTrend[] = [];
      const now = new Date();
      
      for (let i = periods - 1; i >= 0; i--) {
        const periodStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const periodEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
        
        const metrics = await this.getBusinessMetrics(businessId, 'month');
        
        trends.push({
          period: periodStart.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
          revenue: metrics.totalRevenue,
          expenses: metrics.totalExpenses,
          profit: metrics.netProfit,
          growth: metrics.monthlyGrowth,
        });
      }
      
      return trends;
    } catch (error) {
      console.error('Failed to get business trends:', error);
      return [];
    }
  }

  async getRecommendations(businessId: string): Promise<string[]> {
    try {
      const insights = await this.getInsights(businessId);
      const metrics = await this.getBusinessMetrics(businessId, 'month');
      const usage = await this.getUsageAnalytics(businessId);
      
      const recommendations: string[] = [];
      
      // Revenue recommendations
      if (metrics.totalRevenue < 1000) {
        recommendations.push('Consider diversifying your income streams to increase revenue');
      }
      
      // Expense recommendations
      if (metrics.totalExpenses > metrics.totalRevenue * 0.8) {
        recommendations.push('Your expenses are high relative to revenue. Review and optimize costs');
      }
      
      // Usage recommendations
      if (usage.voiceCommandUsage < 5) {
        recommendations.push('Try using voice commands more often for hands-free operation');
      }
      
      if (usage.cashFlowEntries < 10) {
        recommendations.push('Track more cash flow entries for better financial insights');
      }
      
      // Growth recommendations
      if (metrics.monthlyGrowth < 5) {
        recommendations.push('Focus on growth strategies to increase monthly revenue');
      }
      
      return recommendations;
    } catch (error) {
      console.error('Failed to get recommendations:', error);
      return [];
    }
  }

  // Private helper methods
  private async getInteractions(): Promise<UserInteraction[]> {
    try {
      const data = await AsyncStorage.getItem(this.INTERACTIONS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      return [];
    }
  }

  private async getInsights(): Promise<BusinessInsight[]> {
    try {
      const data = await AsyncStorage.getItem(this.INSIGHTS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      return [];
    }
  }

  private async getCashFlowData(businessId: string): Promise<CashFlowEntry[]> {
    try {
      const data = await AsyncStorage.getItem(`cashflow_${businessId}`);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      return [];
    }
  }

  private async analyzeInteractionPatterns(businessId: string, interaction: UserInteraction): Promise<BusinessInsight[]> {
    const insights: BusinessInsight[] = [];
    
    // Analyze cash flow patterns
    if (interaction.resource === 'cashflow' && interaction.action === 'add_entry') {
      insights.push({
        id: this.generateId(),
        businessId,
        type: 'revenue',
        title: 'Cash Flow Activity',
        description: 'You\'ve been actively tracking your cash flow. Keep it up for better financial insights!',
        severity: 'low',
        recommendation: 'Continue tracking all income and expenses for comprehensive financial analysis',
        generatedAt: new Date(),
        isRead: false,
      });
    }
    
    // Analyze voice usage
    if (interaction.action === 'voice_command') {
      insights.push({
        id: this.generateId(),
        businessId,
        type: 'efficiency',
        title: 'Voice Command Usage',
        description: 'Great use of voice commands! This improves efficiency and accessibility.',
        severity: 'low',
        recommendation: 'Consider using voice commands for quick data entry and navigation',
        generatedAt: new Date(),
        isRead: false,
      });
    }
    
    // Analyze chat interactions
    if (interaction.resource === 'chat') {
      insights.push({
        id: this.generateId(),
        businessId,
        type: 'growth',
        title: 'AI Assistant Engagement',
        description: 'You\'re actively using the AI assistant for business advice. This is excellent for growth!',
        severity: 'low',
        recommendation: 'Ask the AI assistant about specific business challenges for personalized advice',
        generatedAt: new Date(),
        isRead: false,
      });
    }
    
    return insights;
  }

  private calculateSessions(interactions: UserInteraction[]): number {
    // Simple session calculation - group interactions by day
    const sessionDays = new Set();
    interactions.forEach(interaction => {
      const day = new Date(interaction.timestamp).toDateString();
      sessionDays.add(day);
    });
    return sessionDays.size;
  }

  private calculateAverageSessionDuration(interactions: UserInteraction[]): number {
    // Simplified calculation - assume 5 minutes per session
    return 5;
  }

  private calculateMostUsedFeatures(interactions: UserInteraction[]): Array<{
    feature: string;
    count: number;
    percentage: number;
  }> {
    const featureCounts: Record<string, number> = {};
    
    interactions.forEach(interaction => {
      featureCounts[interaction.resource] = (featureCounts[interaction.resource] || 0) + 1;
    });
    
    const total = Object.values(featureCounts).reduce((sum, count) => sum + count, 0);
    
    return Object.entries(featureCounts)
      .map(([feature, count]) => ({
        feature,
        count,
        percentage: total > 0 ? (count / total) * 100 : 0,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }

  private async calculateGrowth(businessId: string, period: string): Promise<number> {
    // Simplified growth calculation
    return Math.random() * 20 - 10; // Random growth between -10% and +10%
  }

  private generateId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }

  private getDefaultMetrics(): BusinessMetrics {
    return {
      totalRevenue: 0,
      totalExpenses: 0,
      netProfit: 0,
      profitMargin: 0,
      monthlyGrowth: 0,
      topCategories: [],
    };
  }

  private getDefaultUsageAnalytics(): UsageAnalytics {
    return {
      totalSessions: 0,
      averageSessionDuration: 0,
      mostUsedFeatures: [],
      voiceCommandUsage: 0,
      chatInteractions: 0,
      cashFlowEntries: 0,
      strategiesCreated: 0,
    };
  }
}

export const analyticsService = new AnalyticsService();
