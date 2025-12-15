/**
 * Permission definitions for the Church Management System
 * 
 * All permissions are stored in the database and can be modified without code changes.
 * These constants are for convenience and type safety.
 */

// User Management
export const PERMISSION_USER_MANAGE = 'user.manage'

// Configuration
export const PERMISSION_CONFIG_MANAGE = 'config.manage'

// Income
export const PERMISSION_INCOME_CREATE = 'income.create'
export const PERMISSION_INCOME_VIEW = 'income.view'
export const PERMISSION_INCOME_DELETE = 'income.delete'

// Expenses
export const PERMISSION_EXPENSE_CREATE = 'expense.create'
export const PERMISSION_EXPENSE_VIEW = 'expense.view'
export const PERMISSION_EXPENSE_DELETE = 'expense.delete'

// Reporting
export const PERMISSION_REPORT_VIEW = 'report.view'
export const PERMISSION_REPORT_EXPORT = 'report.export'

// Audit
export const PERMISSION_AUDIT_VIEW = 'audit.view'

/**
 * All permissions as an array for easy iteration
 */
export const ALL_PERMISSIONS = [
  PERMISSION_USER_MANAGE,
  PERMISSION_CONFIG_MANAGE,
  PERMISSION_INCOME_CREATE,
  PERMISSION_INCOME_VIEW,
  PERMISSION_INCOME_DELETE,
  PERMISSION_EXPENSE_CREATE,
  PERMISSION_EXPENSE_VIEW,
  PERMISSION_EXPENSE_DELETE,
  PERMISSION_REPORT_VIEW,
  PERMISSION_REPORT_EXPORT,
  PERMISSION_AUDIT_VIEW,
] as const

/**
 * Permission type for TypeScript
 */
export type Permission = typeof ALL_PERMISSIONS[number]

/**
 * Check if a permission string is valid
 */
export function isValidPermission(permission: string): permission is Permission {
  return ALL_PERMISSIONS.includes(permission as Permission)
}

