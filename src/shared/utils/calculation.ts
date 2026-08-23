import { DeltaType } from "@tremor/react"
import { categories, categoryKey } from "../constants/categories"
import { Budget } from "../types/budget"
import { Transaction } from "../types/transaction"

export const calcExpenseStats = (expenses: Transaction[]) => {
    const expensesStats = {
        min: Infinity,
        max: 0,
        avg: 0,
        sum: 0
    }
    expenses.forEach((expense) => {
        expensesStats.min = Math.min(expensesStats.min, expense.amount)
        expensesStats.max = Math.max(expensesStats.max, expense.amount)
        expensesStats.sum += expense.amount
    })
    expensesStats.avg = expensesStats.sum / expenses.length
    if (expensesStats.min === Infinity) {
        expensesStats.min = 0
    }
    return expensesStats
}

export type TransactionChange = DeltaType;
export type TransactionType = 'expense' | 'income' | 'saving';

export function calculateTransactionChange(resource: TransactionType, previousMonthTotal: number, currentMonthTotal: number): { percentage: number, transactionChange: TransactionChange, change: number } {
    const change = currentMonthTotal - previousMonthTotal;
    let percentage = (change / Math.abs(previousMonthTotal)) * 100;
    const isExpense = resource === 'expense';

    let transactionChange: TransactionChange = change > 0 ? 'moderateIncrease' : change < 0 ? 'moderateDecrease' : 'unchanged';
    if (isExpense) {
        transactionChange = change > 0 ? 'moderateDecrease' : 'moderateIncrease';
    }


    if (isNaN(percentage) || !isFinite(percentage)) {
        percentage = 0;
    }

    return {
        percentage,
        transactionChange,
        change,
    };
}

export function calculateTotalExpensesByCategory(expenses: Transaction[]): Record<string, { amount: number, transactionsCount: number, percentage: number, currency: string }> {
    const totalExpensesByCategory: Record<string, { amount: number, transactionsCount: number, percentage: number, currency: string }> = {};
    const totalExpense = expenses.reduce((acc, expense) => acc + expense.amount, 0);
    for (const expense of expenses) {
        const { amount, category } = expense;
        if (!totalExpensesByCategory[category]) {
            totalExpensesByCategory[category] = { amount: 0, transactionsCount: 0, percentage: 0, currency: expenses[0].currency }
        }
        totalExpensesByCategory[category].amount += amount;
        totalExpensesByCategory[category].transactionsCount += 1;
    }

    for (const category in totalExpensesByCategory) {
        const { amount } = totalExpensesByCategory[category];
        totalExpensesByCategory[category].percentage = (amount / totalExpense) * 100;
        totalExpensesByCategory[category].currency = expenses[0].currency;
    }

    return totalExpensesByCategory;
}

export function calcTotalExpByCategoryBuget(expenses: Transaction[]): Record<string, { amount: number, transactionsCount: number, percentage: number, currency: string }> {
    const totalExpensesByCategory: Record<string, { amount: number, transactionsCount: number, percentage: number, currency: string }> = {};
    const totalExpense = expenses.reduce((acc, expense) => acc + expense.amount, 0);
    if (expenses.length) {
        categories.forEach((category) => {
            totalExpensesByCategory[category.key] = { amount: 0, transactionsCount: 0, percentage: 0, currency: expenses[0].currency, }
        })
    }
    for (const expense of expenses) {
        const { amount, category } = expense;
        if (!totalExpensesByCategory[category]) {
            totalExpensesByCategory[category] = { amount: 0, transactionsCount: 0, percentage: 0, currency: expenses[0].currency }
        }
        totalExpensesByCategory[category].amount += amount;
        totalExpensesByCategory[category].transactionsCount += 1;
    }

    for (const category in totalExpensesByCategory) {
        const { amount } = totalExpensesByCategory[category];
        totalExpensesByCategory[category].percentage = (amount / totalExpense) * 100;
        totalExpensesByCategory[category].currency = expenses[0].currency;
    }

    return totalExpensesByCategory;
}


// export function groupExpensesByCategory(expenses: Transaction[]): Record<string, { expenses: Transaction }> {
//     const totalExpensesByCategory: Record<string, { amount: number, transactionsCount: number }> = {};

//     for (const expense of expenses) {
//         const { amount, category } = expense;
//         if (!totalExpensesByCategory[category]) {
//             totalExpensesByCategory[category] = { amount: 0, transactionsCount: 0 }
//         }
//         totalExpensesByCategory[category].amount += amount;
//         totalExpensesByCategory[category].transactionsCount += 1;
//     }

//     return totalExpensesByCategory;
// }


export interface CategoryData {
    totalExpenses: number;
    percentageChange: number;
    absolutePrevValue: number;
    absoluteCurrValue: number;
    eitherMonthHasNoExpenses: boolean;
}

export function calculateTotalExpensesWithPercentageChange(expenses: Transaction[], previousMonthTotals: Record<string, { amount: number, transactionsCount: number, percentage: number }>): Record<string, CategoryData> {
    const totalExpensesByCategory: Record<string, CategoryData> = {};

    for (const expense of expenses) {
        const { amount, category } = expense;

        if (!totalExpensesByCategory[category]) {
            totalExpensesByCategory[category] = {
                totalExpenses: 0,
                percentageChange: 0,
                absolutePrevValue: 0,
                absoluteCurrValue: 0,
                eitherMonthHasNoExpenses: false,
            };
        }

        totalExpensesByCategory[category].totalExpenses += amount;
        totalExpensesByCategory[category].absoluteCurrValue = totalExpensesByCategory[category].totalExpenses;

        if (previousMonthTotals[category]) {
            const previousMonthTotal = previousMonthTotals[category].amount;
            const currentMonthTotal = totalExpensesByCategory[category].totalExpenses;
            const change = currentMonthTotal - previousMonthTotal;
            const percentageChange = (change / previousMonthTotal) * 100;
            totalExpensesByCategory[category].percentageChange = percentageChange;
            totalExpensesByCategory[category].absolutePrevValue = previousMonthTotal;
            // totalExpensesByCategory[category].eitherMonthHasNoExpenses = previousMonthTotal === 0 || currentMonthTotal === 0;
        } else {
            // TODO: if there was no expense in earlier month in this category and now there is, then the percentage change should be 100% ?? correct behaviour?
            // totalExpensesByCategory[category].percentageChange = totalExpensesByCategory[category].totalExpenses;
        }

    }

    return totalExpensesByCategory;
}

export interface BudgetVsActualCategoryData {
    budget: number;
    spent: number;
    transactionsCount: number;
    budgetPercent: number;
    currency: string;
}

// Budgets carry their own date range, which rarely lines up with a weekly/fortnightly/monthly
// dashboard period, so each overlapping budget's per-category limit is prorated by how much of
// its own duration falls inside the requested period, then summed across overlapping budgets.
export function calculateBudgetVsActualByCategory(
    budgets: Budget[],
    periodStart: string,
    periodEnd: string,
    expensesByCategory: Record<string, { amount: number, transactionsCount: number, currency: string }>,
    fallbackCurrency: string,
): Record<categoryKey, BudgetVsActualCategoryData> {
    const periodStartMs = new Date(periodStart).getTime();
    const periodEndMs = new Date(periodEnd).getTime();

    const budgetByCategory: Record<string, number> = {};
    let currency = fallbackCurrency;

    for (const budget of budgets) {
        const budgetStartMs = new Date(budget.startingDate).getTime();
        const budgetEndMs = new Date(budget.endDate).getTime();
        const budgetDurationMs = budgetEndMs - budgetStartMs;
        if (!budgetDurationMs || budgetDurationMs <= 0) continue;

        const overlapStartMs = Math.max(budgetStartMs, periodStartMs);
        const overlapEndMs = Math.min(budgetEndMs, periodEndMs);
        const overlapMs = overlapEndMs - overlapStartMs;
        if (overlapMs <= 0) continue;

        const fraction = overlapMs / budgetDurationMs;
        if (budget.currency) currency = budget.currency;

        categories.forEach(({ key }) => {
            const categoryAmount = (budget as unknown as Record<string, number | undefined>)[key] || 0;
            if (!categoryAmount) return;
            budgetByCategory[key] = (budgetByCategory[key] || 0) + categoryAmount * fraction;
        });
    }

    const result: Record<string, BudgetVsActualCategoryData> = {};

    categories.forEach(({ key }) => {
        const budgetAmount = budgetByCategory[key] || 0;
        const spent = expensesByCategory[key]?.amount || 0;
        const transactionsCount = expensesByCategory[key]?.transactionsCount || 0;
        if (!budgetAmount && !spent) return;
        result[key] = {
            budget: budgetAmount,
            spent,
            transactionsCount,
            budgetPercent: budgetAmount === 0 ? 0 : (spent / budgetAmount) * 100,
            currency: expensesByCategory[key]?.currency || currency,
        };
    });

    return result as Record<categoryKey, BudgetVsActualCategoryData>;
}
