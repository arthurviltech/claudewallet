export type AccountType = 'CASH' | 'BANK' | 'CREDIT'
export type TransactionType = 'INCOME' | 'EXPENSE'

export interface Account { id: string; name: string; type: AccountType; initialBalance: number }
export interface Category { id: string; name: string; type: TransactionType }
export interface Subcategory { id: string; name: string; categoryId: string }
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
