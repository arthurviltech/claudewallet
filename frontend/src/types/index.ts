export type AccountType = 'CASH' | 'BANK' | 'CREDIT'
export type TransactionType = 'INCOME' | 'EXPENSE'

export interface Account { id: string; name: string; type: AccountType; initialBalance: number; isDefault: boolean }
export interface Category { id: string; name: string; type: TransactionType; icon: string; color: string }
export interface Subcategory {
  id: string; name: string; categoryId: string
  icon: string | null; color: string | null
  effectiveIcon: string; effectiveColor: string
}
export interface Transaction {
  id: string; description: string; amount: number; type: TransactionType
  date: string; accountId: string; categoryId: string; subcategoryId: string | null
}
export interface Summary {
  totalBalance: number; totalIncome: number; totalExpense: number
  accounts: { accountId: string; name: string; type: AccountType; balance: number }[]
}
/** null = todos los meses */
export type Period = { year: number; month: number } | null
