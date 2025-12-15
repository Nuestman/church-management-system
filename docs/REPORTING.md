# Reporting Module Documentation

## Overview

The Reporting module provides financial summaries, analytics, and export capabilities. Reports aggregate data from the Financial Domain and present it in various formats.

## Design Principles

1. **Performance**: Efficient queries for large datasets
2. **Flexibility**: Filterable by date range, type, category
3. **Exportability**: PDF and CSV export formats
4. **Accuracy**: Reports match on-screen data exactly
5. **Authorization**: Permission-based access control

## Report Types

### Financial Summary
- Total income vs total expenses
- Net balance (income - expenses)
- Period comparison (month-over-month, year-over-year)
- Breakdown by type/category

### Income Report
- Total income by period
- Breakdown by income type
- Trends over time
- Top income types

### Expense Report
- Total expenses by period
- Breakdown by expense category
- Trends over time
- Top expense categories

### Period-Based Reports
- **Monthly**: Current month, previous month, custom month
- **Quarterly**: Current quarter, previous quarter, custom quarter
- **Yearly**: Current year, previous year, custom year
- **Custom Range**: Any date range

## Database Queries

### Income Aggregation
```sql
-- Total income by period
SELECT 
  DATE_TRUNC('month', date) as period,
  SUM(amount) as total
FROM "Income"
WHERE deleted_at IS NULL
  AND date >= :startDate
  AND date <= :endDate
GROUP BY period
ORDER BY period;
```

### Expense Aggregation
```sql
-- Total expenses by period
SELECT 
  DATE_TRUNC('month', date) as period,
  SUM(amount) as total
FROM "Expense"
WHERE deleted_at IS NULL
  AND date >= :startDate
  AND date <= :endDate
GROUP BY period
ORDER BY period;
```

### Income by Type
```sql
-- Income breakdown by type
SELECT 
  it.name as type,
  SUM(i.amount) as total,
  COUNT(*) as count
FROM "Income" i
JOIN "IncomeType" it ON i.income_type_id = it.id
WHERE i.deleted_at IS NULL
  AND i.date >= :startDate
  AND i.date <= :endDate
GROUP BY it.id, it.name
ORDER BY total DESC;
```

### Expense by Category
```sql
-- Expense breakdown by category
SELECT 
  ec.name as category,
  SUM(e.amount) as total,
  COUNT(*) as count
FROM "Expense" e
JOIN "ExpenseCategory" ec ON e.expense_category_id = ec.id
WHERE e.deleted_at IS NULL
  AND e.date >= :startDate
  AND e.date <= :endDate
GROUP BY ec.id, ec.name
ORDER BY total DESC;
```

## API Contracts

### GET `/api/reports/summary`
**Query Parameters:**
- `startDate: string` (ISO date, required)
- `endDate: string` (ISO date, required)
- `groupBy?: 'day' | 'week' | 'month' | 'quarter' | 'year'` (default: 'month')

**Response:**
```typescript
{
  summary: {
    totalIncome: string;
    totalExpenses: string;
    netBalance: string;
    periodCount: number;
  };
  byPeriod: Array<{
    period: string;
    income: string;
    expenses: string;
    balance: string;
  }>;
  incomeByType: Array<{
    type: string;
    total: string;
    count: number;
    percentage: number;
  }>;
  expensesByCategory: Array<{
    category: string;
    total: string;
    count: number;
    percentage: number;
  }>;
}
```

**Authorization:** Requires `report.view` permission

### GET `/api/reports/income`
**Query Parameters:**
- `startDate: string` (ISO date, required)
- `endDate: string` (ISO date, required)
- `incomeTypeId?: string`
- `groupBy?: 'day' | 'week' | 'month' | 'quarter' | 'year'` (default: 'month')

**Response:**
```typescript
{
  total: string;
  count: number;
  byPeriod: Array<{
    period: string;
    total: string;
    count: number;
  }>;
  byType: Array<{
    type: string;
    total: string;
    count: number;
    percentage: number;
  }>;
}
```

**Authorization:** Requires `report.view` permission

### GET `/api/reports/expenses`
**Query Parameters:**
- `startDate: string` (ISO date, required)
- `endDate: string` (ISO date, required)
- `expenseCategoryId?: string`
- `groupBy?: 'day' | 'week' | 'month' | 'quarter' | 'year'` (default: 'month')

**Response:**
```typescript
{
  total: string;
  count: number;
  byPeriod: Array<{
    period: string;
    total: string;
    count: number;
  }>;
  byCategory: Array<{
    category: string;
    total: string;
    count: number;
    percentage: number;
  }>;
}
```

**Authorization:** Requires `report.view` permission

### GET `/api/reports/export`
**Query Parameters:**
- `type: 'summary' | 'income' | 'expenses'`
- `format: 'pdf' | 'csv'`
- `startDate: string` (ISO date, required)
- `endDate: string` (ISO date, required)
- `incomeTypeId?: string`
- `expenseCategoryId?: string`
- `groupBy?: string`

**Response:**
- PDF: Binary PDF file with `Content-Type: application/pdf`
- CSV: Text CSV file with `Content-Type: text/csv`

**Authorization:** Requires `report.export` permission

## Service Layer

### Reporting Service

#### `generateFinancialSummary(filters: ReportFilters): Promise<FinancialSummary>`
```typescript
interface ReportFilters {
  startDate: Date;
  endDate: Date;
  groupBy?: 'day' | 'week' | 'month' | 'quarter' | 'year';
  incomeTypeId?: string;
  expenseCategoryId?: string;
}
```

**Responsibilities:**
- Aggregates income and expenses
- Calculates net balance
- Groups by period
- Breaks down by type/category
- Returns formatted summary

#### `generateIncomeReport(filters: ReportFilters): Promise<IncomeReport>`
**Responsibilities:**
- Aggregates income data
- Groups by period
- Breaks down by income type
- Calculates percentages
- Returns formatted report

#### `generateExpenseReport(filters: ReportFilters): Promise<ExpenseReport>`
**Responsibilities:**
- Aggregates expense data
- Groups by period
- Breaks down by expense category
- Calculates percentages
- Returns formatted report

#### `exportToPDF(report: Report, format: 'summary' | 'income' | 'expenses'): Promise<Buffer>`
**Responsibilities:**
- Formats report data for PDF
- Generates PDF using jsPDF
- Includes charts/graphs (future)
- Returns PDF buffer

#### `exportToCSV(report: Report, format: 'summary' | 'income' | 'expenses'): Promise<string>`
**Responsibilities:**
- Formats report data for CSV
- Generates CSV string
- Includes all relevant columns
- Returns CSV string

## Frontend Components

### Report Dashboard
- `ReportFilters`: Date range, type/category filters
- `PeriodSelector`: Quick period selection (month, quarter, year)
- `SummaryCard`: Display total income, expenses, balance
- `TrendChart`: Line/bar chart showing trends (using Chart.js or similar)
- `BreakdownTable`: Table showing breakdown by type/category

### Export Controls
- `ExportButton`: Dropdown with PDF/CSV options
- `ExportModal`: Confirmation and options modal

### Report Views
- `SummaryReport`: Financial summary view
- `IncomeReport`: Income-focused view
- `ExpenseReport`: Expense-focused view

## Performance Considerations

1. **Indexing**: Date fields are indexed for efficient queries
2. **Pagination**: Large result sets are paginated
3. **Caching**: Report results can be cached (future)
4. **Raw SQL**: Complex aggregations use raw SQL for performance

## Export Formats

### PDF Format
- Header with church name and report title
- Date range and filters applied
- Summary section (totals, net balance)
- Charts/graphs (future)
- Detailed tables
- Footer with generation timestamp

### CSV Format
- Header row with column names
- One row per record or aggregation
- All numeric values as strings (no formatting)
- Date values in ISO format
- UTF-8 encoding

## Extension Points

### Custom Report Types (Future)
- User-defined report templates
- Saved report configurations
- Scheduled report generation

### Advanced Analytics (Future)
- Forecasting
- Budget vs actual comparisons
- Variance analysis
- Trend predictions

### Visualization (Future)
- Interactive charts
- Drill-down capabilities
- Comparative analysis
- Dashboard widgets

### Email Reports (Future)
- Scheduled email delivery
- Customizable recipients
- Report templates

---

*Last Updated: [Current Date]*
*Version: 1.0*

