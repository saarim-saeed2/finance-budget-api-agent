import { BarChart, Card, Flex, Text, Title } from "@tremor/react";
import { categories } from "expensasaurus/shared/constants/categories";
import { ROUTES } from "expensasaurus/shared/constants/routes";
import { useAuthStore } from "expensasaurus/shared/stores/useAuthStore";
import { BudgetVsActualCategoryData } from "expensasaurus/shared/utils/calculation";
import { formatCurrency } from "expensasaurus/shared/utils/currency";
import Link from "next/link";
import { shallow } from "zustand/shallow";

interface Props {
  budgetVsActualByCategory: Record<string, BudgetVsActualCategoryData>;
}

const BudgetVsActualCategory = (props: Props) => {
  const { budgetVsActualByCategory } = props;
  const { userInfo } = useAuthStore((store) => ({ userInfo: store.userInfo }), shallow);

  const valueFormatter = (number: number) => formatCurrency(userInfo?.prefs?.currency, number);

  const chartData = categories
    .map(
      ({ category, key }): { category: string; Budget: number; Spent: number } | null => {
        const value = budgetVsActualByCategory[key];
        if (!value) return null;
        return {
          category,
          Budget: Math.round(value.budget),
          Spent: Math.round(value.spent),
        };
      }
    )
    .filter((item): item is { category: string; Budget: number; Spent: number } => Boolean(item));

  return (
    <Card className="box-shadow-card">
      <Flex justifyContent="between" alignItems="center">
        <Title>Budget vs Actual</Title>
        <Link href={ROUTES.BUDGETS} shallow>
          <Text className="text-blue-600 dark:text-blue-400 hover:underline">
            Manage budgets
          </Text>
        </Link>
      </Flex>
      {chartData.length === 0 ? (
        <Text className="mt-6 text-slate-500 dark:text-slate-400">
          No budgets overlap this period yet. Create a budget to see how your spending compares.
        </Text>
      ) : (
        <BarChart
          className="mt-6 h-72"
          data={chartData}
          index="category"
          categories={["Budget", "Spent"]}
          colors={["blue", "rose"]}
          valueFormatter={valueFormatter}
          yAxisWidth={80}
          showAnimation={false}
        />
      )}
    </Card>
  );
};

export default BudgetVsActualCategory;

export const BudgetVsActualCategoryLoading = () => {
  return (
    <div className="relative w-full overflow-hidden rounded-2xl bg-white/10 p-6 shadow-xl shadow-black/5 dark:bg-slate-900/70 before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_2s_infinite] before:border-t before:border-slate-100 before:bg-gradient-to-r before:from-transparent before:via-slate-50/50 before:to-transparent dark:before:border-white/10 dark:before:via-slate-300/10">
      <div className="h-[28px] w-[180px] rounded-full bg-slate-500/20 dark:bg-slate-700/70">&nbsp;</div>
      <div className="mt-6 h-64 w-full rounded-xl bg-slate-500/10 dark:bg-slate-700/50">&nbsp;</div>
    </div>
  );
};
