import { User } from '../../types/user';

export type Permission = 
  | 'read_cashflow'
  | 'write_cashflow'
  | 'delete_cashflow'
  | 'read_analytics'
  | 'write_analytics'
  | 'read_strategies'
  | 'write_strategies'
  | 'delete_strategies'
  | 'manage_users'
  | 'manage_business'
  | 'read_chat'
  | 'write_chat'
  | 'delete_chat'
  | 'voice_commands'
  | 'export_data'
  | 'import_data';

export type Resource = 
  | 'cashflow'
  | 'analytics'
  | 'strategies'
  | 'users'
  | 'business'
  | 'chat'
  | 'settings'
  | 'reports';

interface PermissionMatrix {
  [key: string]: Permission[];
}

const ROLE_PERMISSIONS: PermissionMatrix = {
  owner: [
    'read_cashflow',
    'write_cashflow',
    'delete_cashflow',
    'read_analytics',
    'write_analytics',
    'read_strategies',
    'write_strategies',
    'delete_strategies',
    'manage_users',
    'manage_business',
    'read_chat',
    'write_chat',
    'delete_chat',
    'voice_commands',
    'export_data',
    'import_data',
  ],
  manager: [
    'read_cashflow',
    'write_cashflow',
    'read_analytics',
    'read_strategies',
    'write_strategies',
    'read_chat',
    'write_chat',
    'voice_commands',
    'export_data',
  ],
  employee: [
    'read_cashflow',
    'read_analytics',
    'read_strategies',
    'read_chat',
    'write_chat',
    'voice_commands',
  ],
};

class AuthorizationService {
  private currentUser: User | null = null;

  setCurrentUser(user: User | null): void {
    this.currentUser = user;
  }

  hasPermission(permission: Permission): boolean {
    if (!this.currentUser) {
      return false;
    }

    const userPermissions = ROLE_PERMISSIONS[this.currentUser.role] || [];
    return userPermissions.includes(permission);
  }

  hasAnyPermission(permissions: Permission[]): boolean {
    return permissions.some(permission => this.hasPermission(permission));
  }

  hasAllPermissions(permissions: Permission[]): boolean {
    return permissions.every(permission => this.hasPermission(permission));
  }

  canAccessResource(resource: Resource, action: 'read' | 'write' | 'delete'): boolean {
    if (!this.currentUser) {
      return false;
    }

    const permission = `${action}_${resource}` as Permission;
    return this.hasPermission(permission);
  }

  canManageBusiness(): boolean {
    return this.hasPermission('manage_business');
  }

  canManageUsers(): boolean {
    return this.hasPermission('manage_users');
  }

  canExportData(): boolean {
    return this.hasPermission('export_data');
  }

  canImportData(): boolean {
    return this.hasPermission('import_data');
  }

  canUseVoiceCommands(): boolean {
    return this.hasPermission('voice_commands');
  }

  getRolePermissions(): Permission[] {
    if (!this.currentUser) {
      return [];
    }
    return ROLE_PERMISSIONS[this.currentUser.role] || [];
  }

  getUserRole(): string {
    return this.currentUser?.role || 'guest';
  }

  isOwner(): boolean {
    return this.currentUser?.role === 'owner';
  }

  isManager(): boolean {
    return this.currentUser?.role === 'manager';
  }

  isEmployee(): boolean {
    return this.currentUser?.role === 'employee';
  }

  canAccessBusinessSettings(): boolean {
    return this.isOwner() || this.isManager();
  }

  canModifyCashFlow(): boolean {
    return this.hasPermission('write_cashflow');
  }

  canDeleteCashFlow(): boolean {
    return this.hasPermission('delete_cashflow');
  }

  canModifyStrategies(): boolean {
    return this.hasPermission('write_strategies');
  }

  canDeleteStrategies(): boolean {
    return this.hasPermission('delete_strategies');
  }

  canModifyAnalytics(): boolean {
    return this.hasPermission('write_analytics');
  }

  canModifyChat(): boolean {
    return this.hasPermission('write_chat');
  }

  canDeleteChat(): boolean {
    return this.hasPermission('delete_chat');
  }

  // Business-specific authorization
  canAccessBusinessData(businessId: string): boolean {
    if (!this.currentUser) {
      return false;
    }

    // Users can only access their own business data
    return this.currentUser.businessId === businessId;
  }

  canSwitchBusiness(businessId: string): boolean {
    if (!this.currentUser) {
      return false;
    }

    // Only owners can switch between businesses
    return this.isOwner() && this.currentUser.businessId === businessId;
  }

  // Data access authorization
  canViewSensitiveData(): boolean {
    return this.isOwner() || this.isManager();
  }

  canModifyUserRoles(): boolean {
    return this.isOwner();
  }

  canAccessAuditLogs(): boolean {
    return this.isOwner();
  }

  canModifyBusinessSettings(): boolean {
    return this.isOwner();
  }

  canAccessFinancialReports(): boolean {
    return this.hasPermission('read_analytics');
  }

  canModifyFinancialData(): boolean {
    return this.hasPermission('write_cashflow');
  }

  // Feature flags based on role
  canUseAdvancedFeatures(): boolean {
    return this.isOwner() || this.isManager();
  }

  canUseBetaFeatures(): boolean {
    return this.isOwner();
  }

  canAccessAdminPanel(): boolean {
    return this.isOwner();
  }

  // Permission checking for UI components
  shouldShowFeature(feature: string): boolean {
    switch (feature) {
      case 'cashflow_management':
        return this.canModifyCashFlow();
      case 'strategy_management':
        return this.canModifyStrategies();
      case 'user_management':
        return this.canManageUsers();
      case 'business_settings':
        return this.canModifyBusinessSettings();
      case 'advanced_analytics':
        return this.canAccessFinancialReports();
      case 'voice_commands':
        return this.canUseVoiceCommands();
      case 'data_export':
        return this.canExportData();
      case 'data_import':
        return this.canImportData();
      default:
        return false;
    }
  }

  // Get user's accessible features
  getAccessibleFeatures(): string[] {
    const features = [
      'cashflow_management',
      'strategy_management',
      'user_management',
      'business_settings',
      'advanced_analytics',
      'voice_commands',
      'data_export',
      'data_import',
    ];

    return features.filter(feature => this.shouldShowFeature(feature));
  }
}

export const authorizationService = new AuthorizationService();
