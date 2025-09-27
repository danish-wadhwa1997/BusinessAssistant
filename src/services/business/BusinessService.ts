import AsyncStorage from '@react-native-async-storage/async-storage';
import { BusinessMetrics, CashFlowEntry, BusinessStrategy, ChatMessage } from '../../types/business';
import { authService } from '../auth/AuthService';

class BusinessService {
  private getBusinessId(): string {
    const { business } = authService.getCurrentUser();
    return business?.id || '';
  }

  private getUserId(): string {
    const { user } = authService.getCurrentUser();
    return user?.id || '';
  }

  async getMetrics(): Promise<BusinessMetrics> {
    try {
      const businessId = this.getBusinessId();
      const data = await AsyncStorage.getItem(`metrics_${businessId}`);
      
      if (data) {
        return JSON.parse(data);
      }

      // Return default metrics if none exist
      return {
        totalRevenue: 0,
        totalExpenses: 0,
        netProfit: 0,
        profitMargin: 0,
        monthlyGrowth: 0,
        topCategories: [],
      };
    } catch (error) {
      console.error('Get metrics error:', error);
      throw error;
    }
  }

  async getMetricsForPeriod(startDate: Date, endDate: Date): Promise<BusinessMetrics> {
    try {
      const businessId = this.getBusinessId();
      const cashFlowEntries = await this.getCashFlowEntries();
      
      const filteredEntries = cashFlowEntries.filter(entry => {
        const entryDate = new Date(entry.date);
        return entryDate >= startDate && entryDate <= endDate;
      });

      const totalRevenue = filteredEntries
        .filter(entry => entry.type === 'income')
        .reduce((sum, entry) => sum + entry.amount, 0);

      const totalExpenses = filteredEntries
        .filter(entry => entry.type === 'expense')
        .reduce((sum, entry) => sum + entry.amount, 0);

      const netProfit = totalRevenue - totalExpenses;
      const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

      // Calculate top categories
      const categoryTotals: Record<string, number> = {};
      filteredEntries.forEach(entry => {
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
        monthlyGrowth: 0, // Calculate based on previous period
        topCategories,
      };
    } catch (error) {
      console.error('Get metrics for period error:', error);
      throw error;
    }
  }

  async getCashFlowEntries(): Promise<CashFlowEntry[]> {
    try {
      const businessId = this.getBusinessId();
      const data = await AsyncStorage.getItem(`cashflow_${businessId}`);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Get cash flow entries error:', error);
      throw error;
    }
  }

  async addCashFlowEntry(entry: Omit<CashFlowEntry, 'id' | 'businessId'>): Promise<CashFlowEntry> {
    try {
      const businessId = this.getBusinessId();
      const newEntry: CashFlowEntry = {
        ...entry,
        id: Date.now().toString(),
        businessId,
      };

      const entries = await this.getCashFlowEntries();
      entries.push(newEntry);
      
      await AsyncStorage.setItem(`cashflow_${businessId}`, JSON.stringify(entries));
      return newEntry;
    } catch (error) {
      console.error('Add cash flow entry error:', error);
      throw error;
    }
  }

  async updateCashFlowEntry(id: string, entry: Partial<CashFlowEntry>): Promise<CashFlowEntry> {
    try {
      const businessId = this.getBusinessId();
      const entries = await this.getCashFlowEntries();
      const index = entries.findIndex(e => e.id === id);
      
      if (index === -1) {
        throw new Error('Cash flow entry not found');
      }

      entries[index] = { ...entries[index], ...entry };
      await AsyncStorage.setItem(`cashflow_${businessId}`, JSON.stringify(entries));
      return entries[index];
    } catch (error) {
      console.error('Update cash flow entry error:', error);
      throw error;
    }
  }

  async deleteCashFlowEntry(id: string): Promise<void> {
    try {
      const businessId = this.getBusinessId();
      const entries = await this.getCashFlowEntries();
      const filteredEntries = entries.filter(e => e.id !== id);
      
      await AsyncStorage.setItem(`cashflow_${businessId}`, JSON.stringify(filteredEntries));
    } catch (error) {
      console.error('Delete cash flow entry error:', error);
      throw error;
    }
  }

  async getStrategies(): Promise<BusinessStrategy[]> {
    try {
      const businessId = this.getBusinessId();
      const data = await AsyncStorage.getItem(`strategies_${businessId}`);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Get strategies error:', error);
      throw error;
    }
  }

  async createStrategy(strategy: Omit<BusinessStrategy, 'id'>): Promise<BusinessStrategy> {
    try {
      const businessId = this.getBusinessId();
      const newStrategy: BusinessStrategy = {
        ...strategy,
        id: Date.now().toString(),
      };

      const strategies = await this.getStrategies();
      strategies.push(newStrategy);
      
      await AsyncStorage.setItem(`strategies_${businessId}`, JSON.stringify(strategies));
      return newStrategy;
    } catch (error) {
      console.error('Create strategy error:', error);
      throw error;
    }
  }

  async updateStrategy(id: string, strategy: Partial<BusinessStrategy>): Promise<BusinessStrategy> {
    try {
      const businessId = this.getBusinessId();
      const strategies = await this.getStrategies();
      const index = strategies.findIndex(s => s.id === id);
      
      if (index === -1) {
        throw new Error('Strategy not found');
      }

      strategies[index] = { ...strategies[index], ...strategy };
      await AsyncStorage.setItem(`strategies_${businessId}`, JSON.stringify(strategies));
      return strategies[index];
    } catch (error) {
      console.error('Update strategy error:', error);
      throw error;
    }
  }

  async deleteStrategy(id: string): Promise<void> {
    try {
      const businessId = this.getBusinessId();
      const strategies = await this.getStrategies();
      const filteredStrategies = strategies.filter(s => s.id !== id);
      
      await AsyncStorage.setItem(`strategies_${businessId}`, JSON.stringify(filteredStrategies));
    } catch (error) {
      console.error('Delete strategy error:', error);
      throw error;
    }
  }

  async getChatHistory(): Promise<ChatMessage[]> {
    try {
      const businessId = this.getBusinessId();
      const data = await AsyncStorage.getItem(`chat_${businessId}`);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Get chat history error:', error);
      throw error;
    }
  }

  async sendMessage(content: string, language: 'en' | 'hi' | 'pa'): Promise<ChatMessage> {
    try {
      const businessId = this.getBusinessId();
      const userId = this.getUserId();
      
      const userMessage: ChatMessage = {
        id: Date.now().toString(),
        userId,
        businessId,
        content,
        type: 'user',
        timestamp: new Date(),
        language,
      };

      // Get AI response (simplified)
      const aiResponse = await this.generateAIResponse(content, language);
      
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        userId: 'assistant',
        businessId,
        content: aiResponse,
        type: 'assistant',
        timestamp: new Date(),
        language,
      };

      const chatHistory = await this.getChatHistory();
      chatHistory.push(userMessage, assistantMessage);
      
      await AsyncStorage.setItem(`chat_${businessId}`, JSON.stringify(chatHistory));
      return assistantMessage;
    } catch (error) {
      console.error('Send message error:', error);
      throw error;
    }
  }

  private async generateAIResponse(content: string, language: 'en' | 'hi' | 'pa'): Promise<string> {
    // Simplified AI response generation
    // In a real app, this would integrate with OpenAI, Claude, or similar AI service
    
    const responses = {
      en: {
        greeting: "Hello! I'm your business assistant. How can I help you today?",
        cashflow: "Let me help you with your cash flow analysis. What specific information do you need?",
        strategy: "I can help you develop business strategies. What area would you like to focus on?",
        default: "I understand you're asking about business management. Let me provide some insights based on your business data.",
      },
      hi: {
        greeting: "नमस्ते! मैं आपका व्यापार सहायक हूं। आज मैं आपकी कैसे मदद कर सकता हूं?",
        cashflow: "मैं आपके नकदी प्रवाह विश्लेषण में मदद कर सकता हूं। आपको क्या जानकारी चाहिए?",
        strategy: "मैं व्यापार रणनीतियों के विकास में मदद कर सकता हूं। आप किस क्षेत्र पर ध्यान देना चाहते हैं?",
        default: "मैं समझता हूं कि आप व्यापार प्रबंधन के बारे में पूछ रहे हैं। मैं आपके व्यापार डेटा के आधार पर कुछ अंतर्दृष्टि प्रदान करूंगा।",
      },
      pa: {
        greeting: "ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਤੁਹਾਡਾ ਵਪਾਰ ਸਹਾਇਕ ਹਾਂ। ਅੱਜ ਮੈਂ ਤੁਹਾਡੀ ਕਿਵੇਂ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ?",
        cashflow: "ਮੈਂ ਤੁਹਾਡੇ ਕੈਸ਼ ਫਲੋ ਵਿਸ਼ਲੇਸ਼ਣ ਵਿੱਚ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ। ਤੁਹਾਨੂੰ ਕੀ ਜਾਣਕਾਰੀ ਚਾਹੀਦੀ ਹੈ?",
        strategy: "ਮੈਂ ਵਪਾਰ ਰਣਨੀਤੀਆਂ ਦੇ ਵਿਕਾਸ ਵਿੱਚ ਮਦਦ ਕਰ ਸਕਦਾ ਹਾਂ। ਤੁਸੀਂ ਕਿਸ ਖੇਤਰ 'ਤੇ ਧਿਆਨ ਦੇਣਾ ਚਾਹੁੰਦੇ ਹੋ?",
        default: "ਮੈਂ ਸਮਝਦਾ ਹਾਂ ਕਿ ਤੁਸੀਂ ਵਪਾਰ ਪ੍ਰਬੰਧਨ ਬਾਰੇ ਪੁੱਛ ਰਹੇ ਹੋ। ਮੈਂ ਤੁਹਾਡੇ ਵਪਾਰ ਡੇਟਾ ਦੇ ਆਧਾਰ 'ਤੇ ਕੁਝ ਸੂਝ ਪ੍ਰਦਾਨ ਕਰਾਂਗਾ।",
      },
    };

    const langResponses = responses[language];
    const lowerContent = content.toLowerCase();

    if (lowerContent.includes('hello') || lowerContent.includes('hi') || lowerContent.includes('नमस्ते') || lowerContent.includes('ਸਤ ਸ੍ਰੀ ਅਕਾਲ')) {
      return langResponses.greeting;
    }
    
    if (lowerContent.includes('cash') || lowerContent.includes('revenue') || lowerContent.includes('नकदी') || lowerContent.includes('ਕੈਸ਼')) {
      return langResponses.cashflow;
    }
    
    if (lowerContent.includes('strategy') || lowerContent.includes('plan') || lowerContent.includes('रणनीति') || lowerContent.includes('ਰਣਨੀਤੀ')) {
      return langResponses.strategy;
    }

    return langResponses.default;
  }

  async clearChatHistory(): Promise<void> {
    try {
      const businessId = this.getBusinessId();
      await AsyncStorage.removeItem(`chat_${businessId}`);
    } catch (error) {
      console.error('Clear chat history error:', error);
      throw error;
    }
  }
}

export const businessService = new BusinessService();
