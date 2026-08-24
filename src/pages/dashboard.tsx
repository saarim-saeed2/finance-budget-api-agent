import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/solid";
import { SearchSelect, SearchSelectItem, Title } from "@tremor/react";
import BudgetVsActualCategory, {
  BudgetVsActualCategoryLoading,
} from "expensasaurus/components/dashboard/BudgetVsActualCategory";
import CategoriesPieChart, {
  CategoriesPieChartLoading,
} from "expensasaurus/components/dashboard/categorypiechart";
import LineChartTabs, {
  LineChartTabsLoading,
} from "expensasaurus/components/dashboard/linechart";
import DashboardStatistics, {
  DashboardStatisticsLoading,
} from "expensasaurus/components/dashboard/stats";
import Layout from "expensasaurus/components/layout/Layout";
import useDashboard from "expensasaurus/hooks/useDashboard";
import { PeriodType, usePeriodRange } from "expensasaurus/hooks/usePeriodDates";
import clsx from "clsx";
import { months } from "expensasaurus/shared/constants/constants";
import { useGlobalStore } from "expensasaurus/shared/stores/useGlobalStore";
import Head from "next/head";

const periodTypeOptions: { label: string; value: PeriodType }[] = [
  { label: "Weekly", value: "weekly" },
  { label: "Fortnightly", value: "fortnightly" },
  { label: "Monthly", value: "monthly" },
];

const periodTypeTitle: { [key in PeriodType]: string } = {
  weekly: "Weekly",
  fortnightly: "Fortnightly",
  monthly: "Monthly",
};

const dashboard = () => {
  const {
    setActiveMonth,
    activeMonth,
    periodType,
    setPeriodType,
    periodOffset,
    setPeriodOffset,
  } = useGlobalStore();

  const onMonthChange = (val: string) => {
    setActiveMonth(val);
  };

  const {
    endOfEarlierMonth,
    endOfTheMonth,
    startOfEarlierMonth,
    startOfTheMonth,
    label,
  } = usePeriodRange(periodType, periodOffset, activeMonth);

  const {
    statistics,
    incomeThisMonth,
    expenseThisMonth,
    expensesAndPercentByCategoryThisMonth,
    incomesAndPercentByCategoryThisMonth,
    budgetVsActualByCategory,
    isLoading,
  } = useDashboard({
    endOfEarlierMonth,
    endOfTheMonth,
    startOfEarlierMonth,
    startOfTheMonth,
  });

  // const isLoading = true;
  return (
    <Layout>
      <Head>
        <title>Expensasaurus - {periodTypeTitle[periodType]} Performance Dashboard</title>
      </Head>
      <main className="max-w-[1200px] w-full mx-auto pt-10 px-4">
        <div className="flex flex-col gap-4 mb-10 sm:flex-row sm:items-center sm:justify-between">
          <Title className="font-normal text-left">
            {periodTypeTitle[periodType]} Performance Dashboard
          </Title>

          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
            <div className="inline-flex rounded-full border border-slate-200 p-0.5 dark:border-white/10">
              {periodTypeOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setPeriodType(option.value)}
                  className={clsx(
                    "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                    periodType === option.value
                      ? "bg-blue-600 text-white"
                      : "text-slate-600 dark:text-slate-300"
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>

            {periodType === "monthly" ? (
              <SearchSelect value={activeMonth} onValueChange={onMonthChange}>
                {months.map((month, index) => (
                  <SearchSelectItem key={index} value={month}>
                    {month}
                  </SearchSelectItem>
                ))}
              </SearchSelect>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous period"
                  onClick={() => setPeriodOffset(periodOffset - 1)}
                  className="rounded-full border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5"
                >
                  <ChevronLeftIcon className="h-4 w-4" />
                </button>
                <span className="min-w-[160px] text-center text-sm font-medium text-slate-700 dark:text-slate-200">
                  {label}
                </span>
                <button
                  type="button"
                  aria-label="Next period"
                  onClick={() => setPeriodOffset(periodOffset + 1)}
                  className="rounded-full border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5"
                >
                  <ChevronRightIcon className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
        {isLoading ? (
          <DashboardStatisticsLoading />
        ) : (
          <DashboardStatistics stats={statistics} />
        )}

        <div className="flex flex-col md:flex-row justify-between gap-4 mt-8">
          <div className="w-full md:w-[66%]">
            {isLoading ? (
              <>
                <LineChartTabsLoading />
              </>
            ) : (
              <LineChartTabs />
            )}
          </div>
          <div className="w-full md:w-[32%]">
            {isLoading ? (
              <CategoriesPieChartLoading />
            ) : (
              <CategoriesPieChart
                incomeThisMonth={incomeThisMonth}
                expensesAndPercentByCategoryThisMonth={
                  expensesAndPercentByCategoryThisMonth
                }
                incomesAndPercentByCategoryThisMonth={
                  incomesAndPercentByCategoryThisMonth
                }
                expenseThisMonth={expenseThisMonth}
              />
            )}
          </div>
        </div>

        <div className="mt-4">
          {isLoading ? (
            <BudgetVsActualCategoryLoading />
          ) : (
            <BudgetVsActualCategory
              budgetVsActualByCategory={budgetVsActualByCategory}
            />
          )}
        </div>
      </main>
    </Layout>
  );
};

export default dashboard;
