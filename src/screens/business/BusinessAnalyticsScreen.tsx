import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  RefreshControl,
  Alert,
} from 'react-native';
import { LineChart, BarChart, PieChart } from 'react-native-chart-kit';
import { useBusiness } from '../../contexts/BusinessContext';
import { useAuth } from '../../contexts/AuthContext';
import { analyticsService } from '../../services/analytics/AnalyticsService';
import { authorizationService } from '../../services/auth/AuthorizationService';

const screenWidth = Dimensions.get('window').width;

interface BusinessInsight {
  id: string;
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

const BusinessAnalyticsScreen: React.FC = () => {
  const { metrics, getMetricsForPeriod, isLoading } = useBusiness();
  const { user, business } = useAuth();
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'quarter' | 'year'>('month');
  const [periodMetrics, setPeriodMetrics] = useState(metrics);
  const [insights, setInsights] = useState<BusinessInsight[]>([]);
  const [usageAnalytics, setUsageAnalytics] = useState<UsageAnalytics | null>(null);
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (user && business) {
      loadAnalyticsData();
    }
  }, [selectedPeriod, user, business]);

  const loadAnalyticsData = async () => {
    if (!user || !business) return;

    try {
      // Track analytics screen access
      await analyticsService.trackInteraction(
        user.id,
        business.id,
        'view_analytics',
        'analytics',
        { period: selectedPeriod }
      );

      // Load all analytics data
      const [metrics, insightsData, usageData, recommendationsData] = await Promise.all([
        getMetricsForPeriod(getPeriodStartDate(), new Date()),
        analyticsService.getInsights(business.id),
        analyticsService.getUsageAnalytics(business.id),
        analyticsService.getRecommendations(business.id),
      ]);

      setPeriodMetrics(metrics);
      setInsights(insightsData);
      setUsageAnalytics(usageData);
      setRecommendations(recommendationsData);
    } catch (error) {
      console.error('Failed to load analytics data:', error);
      Alert.alert('Error', 'Failed to load analytics data');
    }
  };

  const getPeriodStartDate = (): Date => {
    const now = new Date();
    switch (selectedPeriod) {
      case 'week':
        return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      case 'month':
        return new Date(now.getFullYear(), now.getMonth(), 1);
      case 'quarter':
        const quarterStart = Math.floor(now.getMonth() / 3) * 3;
        return new Date(now.getFullYear(), quarterStart, 1);
      case 'year':
        return new Date(now.getFullYear(), 0, 1);
      default:
        return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await loadAnalyticsData();
    } catch (error) {
      Alert.alert('Error', 'Failed to refresh analytics');
    } finally {
      setRefreshing(false);
    }
  };

  const markInsightAsRead = async (insightId: string) => {
    try {
      await analyticsService.markInsightAsRead(insightId);
      setInsights(prev => prev.map(insight => 
        insight.id === insightId ? { ...insight, isRead: true } : insight
      ));
    } catch (error) {
      console.error('Failed to mark insight as read:', error);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const getPeriodLabel = () => {
    switch (selectedPeriod) {
      case 'week': return 'Last 7 Days';
      case 'month': return 'This Month';
      case 'quarter': return 'This Quarter';
      case 'year': return 'This Year';
      default: return 'This Month';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low': return '#34C759';
      case 'medium': return '#FF9500';
      case 'high': return '#FF3B30';
      case 'critical': return '#AF52DE';
      default: return '#8E8E93';
    }
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'revenue': return '💰';
      case 'expense': return '💸';
      case 'profit': return '📈';
      case 'growth': return '🚀';
      case 'efficiency': return '⚡';
      case 'risk': return '⚠️';
      default: return '💡';
    }
  };

  // Sample data for charts (in a real app, this would come from your data)
  const generateSampleData = () => {
    const data = [];
    const labels = [];
    const now = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
      data.push(Math.floor(Math.random() * 1000) + 500);
    }
    
    return { labels, data };
  };

  const sampleData = generateSampleData();

  const chartConfig = {
    backgroundColor: '#ffffff',
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(0, 122, 255, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '6',
      strokeWidth: '2',
      stroke: '#007AFF',
    },
  };

  const pieData = periodMetrics?.topCategories.slice(0, 5).map((category, index) => ({
    name: category.category,
    population: category.amount,
    color: ['#007AFF', '#34C759', '#FF9500', '#FF3B30', '#AF52DE'][index],
    legendFontColor: '#7F7F7F',
    legendFontSize: 12,
  })) || [];

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.title}>Business Analytics</Text>
        <View style={styles.periodSelector}>
          {(['week', 'month', 'quarter', 'year'] as const).map((period) => (
            <TouchableOpacity
              key={period}
              style={[
                styles.periodButton,
                selectedPeriod === period && styles.periodButtonActive,
              ]}
              onPress={() => setSelectedPeriod(period)}
            >
              <Text style={[
                styles.periodButtonText,
                selectedPeriod === period && styles.periodButtonTextActive,
              ]}>
                {period.charAt(0).toUpperCase() + period.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.summaryContainer}>
        <Text style={styles.periodLabel}>{getPeriodLabel()}</Text>
        
        <View style={styles.summaryGrid}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>
              {periodMetrics ? formatCurrency(periodMetrics.totalRevenue) : '$0'}
            </Text>
            <Text style={styles.summaryLabel}>Revenue</Text>
          </View>
          
          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>
              {periodMetrics ? formatCurrency(periodMetrics.totalExpenses) : '$0'}
            </Text>
            <Text style={styles.summaryLabel}>Expenses</Text>
          </View>
          
          <View style={styles.summaryCard}>
            <Text style={[
              styles.summaryValue,
              { color: periodMetrics && periodMetrics.netProfit >= 0 ? '#34C759' : '#FF3B30' }
            ]}>
              {periodMetrics ? formatCurrency(periodMetrics.netProfit) : '$0'}
            </Text>
            <Text style={styles.summaryLabel}>Net Profit</Text>
          </View>
          
          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>
              {periodMetrics ? `${periodMetrics.profitMargin.toFixed(1)}%` : '0%'}
            </Text>
            <Text style={styles.summaryLabel}>Profit Margin</Text>
          </View>
        </View>
      </View>

      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>Revenue Trend</Text>
        <LineChart
          data={{
            labels: sampleData.labels,
            datasets: [
              {
                data: sampleData.data,
                strokeWidth: 2,
              },
            ],
          }}
          width={screenWidth - 40}
          height={220}
          chartConfig={chartConfig}
          bezier
          style={styles.chart}
        />
      </View>

      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>Expense Categories</Text>
        {pieData.length > 0 ? (
          <PieChart
            data={pieData}
            width={screenWidth - 40}
            height={220}
            chartConfig={chartConfig}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="15"
            style={styles.chart}
          />
        ) : (
          <View style={styles.noDataContainer}>
            <Text style={styles.noDataText}>No expense data available</Text>
          </View>
        )}
      </View>

      {/* Usage Analytics Section */}
      {usageAnalytics && (
        <View style={styles.usageContainer}>
          <Text style={styles.sectionTitle}>Usage Analytics</Text>
          
          <View style={styles.usageGrid}>
            <View style={styles.usageCard}>
              <Text style={styles.usageValue}>{usageAnalytics.totalSessions}</Text>
              <Text style={styles.usageLabel}>Total Sessions</Text>
            </View>
            
            <View style={styles.usageCard}>
              <Text style={styles.usageValue}>{usageAnalytics.averageSessionDuration}m</Text>
              <Text style={styles.usageLabel}>Avg Session</Text>
            </View>
            
            <View style={styles.usageCard}>
              <Text style={styles.usageValue}>{usageAnalytics.voiceCommandUsage}</Text>
              <Text style={styles.usageLabel}>Voice Commands</Text>
            </View>
            
            <View style={styles.usageCard}>
              <Text style={styles.usageValue}>{usageAnalytics.chatInteractions}</Text>
              <Text style={styles.usageLabel}>Chat Interactions</Text>
            </View>
          </View>
          
          <View style={styles.featureUsageContainer}>
            <Text style={styles.featureUsageTitle}>Most Used Features</Text>
            {usageAnalytics.mostUsedFeatures.map((feature, index) => (
              <View key={index} style={styles.featureUsageItem}>
                <Text style={styles.featureUsageName}>{feature.feature}</Text>
                <View style={styles.featureUsageBar}>
                  <View 
                    style={[
                      styles.featureUsageProgress, 
                      { width: `${feature.percentage}%` }
                    ]} 
                  />
                </View>
                <Text style={styles.featureUsagePercentage}>{feature.percentage.toFixed(1)}%</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Business Insights Section */}
      {insights.length > 0 && (
        <View style={styles.insightsContainer}>
          <Text style={styles.insightsTitle}>Business Insights</Text>
          
          {insights.slice(0, 5).map((insight) => (
            <TouchableOpacity
              key={insight.id}
              style={[
                styles.insightCard,
                !insight.isRead && styles.insightCardUnread,
              ]}
              onPress={() => markInsightAsRead(insight.id)}
            >
              <View style={styles.insightHeader}>
                <Text style={[
                  styles.insightIcon,
                  { color: getSeverityColor(insight.severity) }
                ]}>
                  {getInsightIcon(insight.type)}
                </Text>
                <View style={styles.insightContent}>
                  <Text style={styles.insightTitle}>{insight.title}</Text>
                  <Text style={styles.insightSeverity}>
                    {insight.severity.toUpperCase()}
                  </Text>
                </View>
                {!insight.isRead && <View style={styles.unreadDot} />}
              </View>
              
              <Text style={styles.insightDescription}>{insight.description}</Text>
              <Text style={styles.insightRecommendation}>{insight.recommendation}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* AI Recommendations Section */}
      {recommendations.length > 0 && (
        <View style={styles.recommendationsContainer}>
          <Text style={styles.recommendationsTitle}>AI Recommendations</Text>
          
          {recommendations.map((recommendation, index) => (
            <View key={index} style={styles.recommendationCard}>
              <Text style={styles.recommendationIcon}>💡</Text>
              <Text style={styles.recommendationText}>{recommendation}</Text>
            </View>
          ))}
        </View>
      )}

      <View style={styles.insightsContainer}>
        <Text style={styles.insightsTitle}>AI Insights</Text>
        
        <View style={styles.insightCard}>
          <Text style={styles.insightIcon}>💡</Text>
          <View style={styles.insightContent}>
            <Text style={styles.insightTitle}>Revenue Optimization</Text>
            <Text style={styles.insightText}>
              Your revenue has been consistent. Consider diversifying your income streams to increase growth potential.
            </Text>
          </View>
        </View>
        
        <View style={styles.insightCard}>
          <Text style={styles.insightIcon}>📈</Text>
          <View style={styles.insightContent}>
            <Text style={styles.insightTitle}>Expense Management</Text>
            <Text style={styles.insightText}>
              Monitor your top expense categories closely. There might be opportunities to optimize costs.
            </Text>
          </View>
        </View>
        
        <View style={styles.insightCard}>
          <Text style={styles.insightIcon}>🎯</Text>
          <View style={styles.insightContent}>
            <Text style={styles.insightTitle}>Growth Strategy</Text>
            <Text style={styles.insightText}>
              Your profit margin is healthy. Consider reinvesting in marketing or new product development.
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.bottomPadding} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 16,
  },
  periodSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  periodButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
    marginHorizontal: 2,
    backgroundColor: '#f0f0f0',
  },
  periodButtonActive: {
    backgroundColor: '#007AFF',
  },
  periodButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666666',
  },
  periodButtonTextActive: {
    color: '#ffffff',
  },
  summaryContainer: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    backgroundColor: '#ffffff',
    marginBottom: 1,
  },
  periodLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 16,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  summaryCard: {
    width: '48%',
    alignItems: 'center',
    paddingVertical: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    marginBottom: 12,
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666666',
  },
  chartContainer: {
    backgroundColor: '#ffffff',
    marginBottom: 1,
    paddingVertical: 20,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  noDataContainer: {
    height: 220,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noDataText: {
    fontSize: 14,
    color: '#666666',
  },
  insightsContainer: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  insightsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 16,
  },
  insightCard: {
    flexDirection: 'row',
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  insightIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  insightContent: {
    flex: 1,
  },
  insightTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  insightText: {
    fontSize: 12,
    color: '#666666',
    lineHeight: 16,
  },
  bottomPadding: {
    height: 40,
  },
  // Usage Analytics Styles
  usageContainer: {
    backgroundColor: '#ffffff',
    marginBottom: 1,
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  usageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  usageCard: {
    width: '48%',
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  usageValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  usageLabel: {
    fontSize: 12,
    color: '#666666',
    textAlign: 'center',
  },
  featureUsageContainer: {
    marginTop: 16,
  },
  featureUsageTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 12,
  },
  featureUsageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  featureUsageName: {
    fontSize: 14,
    color: '#1a1a1a',
    width: 80,
  },
  featureUsageBar: {
    flex: 1,
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    marginHorizontal: 12,
  },
  featureUsageProgress: {
    height: '100%',
    backgroundColor: '#007AFF',
    borderRadius: 4,
  },
  featureUsagePercentage: {
    fontSize: 12,
    color: '#666666',
    width: 40,
    textAlign: 'right',
  },
  // Business Insights Styles
  insightCardUnread: {
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  insightSeverity: {
    fontSize: 10,
    fontWeight: '600',
    color: '#666666',
    marginTop: 2,
  },
  insightDescription: {
    fontSize: 14,
    color: '#1a1a1a',
    marginBottom: 8,
    lineHeight: 18,
  },
  insightRecommendation: {
    fontSize: 12,
    color: '#007AFF',
    fontStyle: 'italic',
    lineHeight: 16,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#007AFF',
    marginLeft: 'auto',
  },
  // Recommendations Styles
  recommendationsContainer: {
    backgroundColor: '#ffffff',
    marginBottom: 1,
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  recommendationsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 16,
  },
  recommendationCard: {
    flexDirection: 'row',
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  recommendationIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  recommendationText: {
    flex: 1,
    fontSize: 14,
    color: '#1a1a1a',
    lineHeight: 18,
  },
});

export default BusinessAnalyticsScreen;
