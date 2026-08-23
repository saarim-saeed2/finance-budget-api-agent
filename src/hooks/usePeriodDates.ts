import { format } from "date-fns";
import { useDynamicDates } from "expensasaurus/hooks/useDates";

export type PeriodType = "weekly" | "fortnightly" | "monthly";

const DAY_MS = 24 * 60 * 60 * 1000;

const atMidnight = (date: Date) =>
    new Date(date.getFullYear(), date.getMonth(), date.getDate());

const addDays = (date: Date, days: number) => {
    const result = atMidnight(date);
    result.setDate(result.getDate() + days);
    return result;
};

// Monday-aligned start of the calendar week containing `date`.
const startOfWeek = (date: Date) => {
    const d = atMidnight(date);
    const day = d.getDay();
    const diffToMonday = day === 0 ? -6 : 1 - day;
    return addDays(d, diffToMonday);
};

// Fixed Monday anchor used only to align fortnight blocks consistently across the calendar.
const FORTNIGHT_EPOCH = startOfWeek(new Date(2024, 0, 1));

const startOfFortnight = (date: Date, offsetFortnights: number) => {
    const weekStart = startOfWeek(date);
    const weeksSinceEpoch = Math.round(
        (weekStart.getTime() - FORTNIGHT_EPOCH.getTime()) / (DAY_MS * 7)
    );
    const fortnightIndex = Math.floor(weeksSinceEpoch / 2) + offsetFortnights;
    return addDays(FORTNIGHT_EPOCH, fortnightIndex * 14);
};

export type PeriodRange = {
    startOfTheMonth: string;
    endOfTheMonth: string;
    startOfEarlierMonth: string;
    endOfEarlierMonth: string;
    label: string;
};

const formatRangeLabel = (start: Date, end: Date) => {
    const endInclusive = addDays(end, -1);
    const sameYear = start.getFullYear() === endInclusive.getFullYear();
    const startLabel = format(start, sameYear ? "d MMM" : "d MMM yyyy");
    const endLabel = format(endInclusive, "d MMM yyyy");
    return `${startLabel} - ${endLabel}`;
};

export const usePeriodRange = (
    periodType: PeriodType,
    periodOffset: number,
    activeMonth: string
): PeriodRange => {
    const monthlyDates = useDynamicDates(activeMonth);

    if (periodType === "monthly") {
        return {
            ...monthlyDates,
            label: activeMonth,
        };
    }

    const today = new Date();
    const periodDays = periodType === "weekly" ? 7 : 14;

    const start =
        periodType === "weekly"
            ? addDays(startOfWeek(today), periodOffset * 7)
            : startOfFortnight(today, periodOffset);
    const end = addDays(start, periodDays);
    const prevStart = addDays(start, -periodDays);
    const prevEnd = start;

    return {
        startOfTheMonth: start.toISOString(),
        endOfTheMonth: end.toISOString(),
        startOfEarlierMonth: prevStart.toISOString(),
        endOfEarlierMonth: prevEnd.toISOString(),
        label: formatRangeLabel(start, end),
    };
};

export default usePeriodRange;
