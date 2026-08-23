import { currentMonthIndex } from 'expensasaurus/hooks/useDates';
import { PeriodType } from 'expensasaurus/hooks/usePeriodDates';
import { create } from 'zustand';
import { monthNames } from '../constants/constants';

type useGlobalStoreType = {
    activeMonth: string;
    setActiveMonth: (month: string) => void;
    periodType: PeriodType;
    setPeriodType: (periodType: PeriodType) => void;
    periodOffset: number;
    setPeriodOffset: (periodOffset: number) => void;
}

const useGlobalStore = create<useGlobalStoreType>((set, get) => ({
    activeMonth: monthNames[currentMonthIndex],
    setActiveMonth: (month) => set({ activeMonth: month }),
    periodType: 'monthly',
    setPeriodType: (periodType) => set({ periodType, periodOffset: 0 }),
    periodOffset: 0,
    setPeriodOffset: (periodOffset) => set({ periodOffset }),
}))

export { useGlobalStore };


