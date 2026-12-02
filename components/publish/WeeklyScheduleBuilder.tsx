"use client";

import React from "react";
import { Clock, Copy, Plus, Trash2 } from "lucide-react";
import { CustomSelect, CustomSelectOption } from "@/components/ui/custom-select";
import {
  TStayTimeRange,
  TStayWeeklySchedule,
  WEEK_DAYS,
  WeekDay,
} from "@/redux/features/stay/stayApi";

/** Formats a 24-hour "HH:mm" string (e.g. "14:00") into 12-hour display (e.g. "02:00 PM"). */
export function format24hTo12h(time24: string): string {
  const parts = time24.trim().split(":");
  if (parts.length !== 2) return time24;
  const hourNum = Number(parts[0]);
  const minuteNum = Number(parts[1]);
  if (Number.isNaN(hourNum) || Number.isNaN(minuteNum)) return time24;

  const period = hourNum >= 12 ? "PM" : "AM";
  const displayHour = hourNum % 12 === 0 ? 12 : hourNum % 12;
  const hh = String(displayHour).padStart(2, "0");
  const mm = String(minuteNum).padStart(2, "0");
  return `${hh}:${mm} ${period}`;
}

/** Half-hour time options across a 24-hour day stored as "HH:mm" for the backend API. */
export const STAY_TIME_OPTIONS: CustomSelectOption[] = Array.from(
  { length: 48 },
  (_, index) => {
    const hour = Math.floor(index / 2);
    const minute = index % 2 === 0 ? "00" : "30";
    const value = `${String(hour).padStart(2, "0")}:${minute}`;
    return {
      value,
      label: format24hTo12h(value),
    };
  }
);

const DAY_LABELS: Record<WeekDay, { en: string; bn: string }> = {
  MONDAY: { en: "Monday", bn: "সোমবার" },
  TUESDAY: { en: "Tuesday", bn: "মঙ্গলবার" },
  WEDNESDAY: { en: "Wednesday", bn: "বুধবার" },
  THURSDAY: { en: "Thursday", bn: "বৃহস্পতিবার" },
  FRIDAY: { en: "Friday", bn: "শুক্রবার" },
  SATURDAY: { en: "Saturday", bn: "শনিবার" },
  SUNDAY: { en: "Sunday", bn: "রবিবার" },
};

const DEFAULT_SLOT: TStayTimeRange = {
  startTime: "08:00",
  endTime: "22:00",
};

/** Builds a clean 7-day default operating schedule (Mon-Sun open 08:00-22:00). */
export function createDefaultOperatingSchedule(): TStayWeeklySchedule[] {
  return WEEK_DAYS.map((day) => ({
    day,
    isOpen: true,
    timeSlots: [{ ...DEFAULT_SLOT }],
  }));
}

interface WeeklyScheduleBuilderProps {
  schedule: TStayWeeklySchedule[];
  onChange: (schedule: TStayWeeklySchedule[]) => void;
  isBn?: boolean;
}

export const WeeklyScheduleBuilder: React.FC<WeeklyScheduleBuilderProps> = ({
  schedule,
  onChange,
  isBn = false,
}) => {
  const handleToggleDay = (day: WeekDay) => {
    onChange(
      schedule.map((entry) => {
        if (entry.day !== day) return entry;
        const nextOpen = !entry.isOpen;
        return {
          ...entry,
          isOpen: nextOpen,
          timeSlots:
            nextOpen && entry.timeSlots.length === 0
              ? [{ ...DEFAULT_SLOT }]
              : entry.timeSlots,
        };
      })
    );
  };

  const handleUpdateSlot = (
    day: WeekDay,
    slotIndex: number,
    field: keyof TStayTimeRange,
    value: string
  ) => {
    onChange(
      schedule.map((entry) => {
        if (entry.day !== day) return entry;
        return {
          ...entry,
          timeSlots: entry.timeSlots.map((slot, idx) =>
            idx === slotIndex ? { ...slot, [field]: value } : slot
          ),
        };
      })
    );
  };

  const handleAddSlot = (day: WeekDay) => {
    onChange(
      schedule.map((entry) =>
        entry.day === day
          ? {
              ...entry,
              isOpen: true,
              timeSlots: [
                ...entry.timeSlots,
                { startTime: "09:00", endTime: "18:00" },
              ],
            }
          : entry
      )
    );
  };

  const handleRemoveSlot = (day: WeekDay, slotIndex: number) => {
    onChange(
      schedule.map((entry) => {
        if (entry.day !== day) return entry;
        const nextSlots = entry.timeSlots.filter((_, idx) => idx !== slotIndex);
        return {
          ...entry,
          isOpen: nextSlots.length > 0 ? entry.isOpen : false,
          timeSlots: nextSlots,
        };
      })
    );
  };

  const handleApplyMondayToAll = () => {
    const monday = schedule.find((d) => d.day === "MONDAY");
    if (!monday) return;
    onChange(
      schedule.map((entry) => ({
        ...entry,
        isOpen: monday.isOpen,
        timeSlots: monday.timeSlots.map((slot) => ({ ...slot })),
      }))
    );
  };

  return (
    <div className="space-y-3 pt-2 border-t border-border/60">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
            <Clock className="h-3.5 w-3.5 text-accent" />
            {isBn
              ? "সাপ্তাহিক পরিচালনা ও রিসেপশন সময়সূচি"
              : "Operating & Reception Schedule"}
          </label>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            {isBn
              ? "সপ্তাহের প্রতিটি দিনের খোলা/বন্ধ অবস্থা এবং ফ্রন্ট ডেস্কের সময় নির্ধারণ করুন।"
              : "Set open days and front-desk / check-in operating windows for each day."}
          </p>
        </div>
        <button
          type="button"
          onClick={handleApplyMondayToAll}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface-secondary/40 dark:bg-surface px-3 py-1.5 text-[11px] font-bold text-foreground transition-colors hover:border-accent/60 cursor-pointer"
        >
          <Copy className="h-3 w-3 text-accent" />
          {isBn ? "সোমবারের সময় সব দিনে দিন" : "Copy Monday to all days"}
        </button>
      </div>

      <div className="divide-y divide-border/70 rounded-2xl border border-border bg-surface-secondary/20 dark:bg-surface/40">
        {schedule.map((entry) => {
          const dayLabel = isBn
            ? DAY_LABELS[entry.day].bn
            : DAY_LABELS[entry.day].en;

          return (
            <div
              key={entry.day}
              className="flex flex-col gap-2.5 p-3 sm:flex-row sm:items-start sm:justify-between"
            >
              {/* Day toggle */}
              <div className="flex min-w-[138px] items-center justify-between gap-3 pt-1.5 sm:justify-start">
                <button
                  type="button"
                  role="switch"
                  aria-checked={entry.isOpen}
                  aria-label={`Toggle ${dayLabel}`}
                  onClick={() => handleToggleDay(entry.day)}
                  className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                    entry.isOpen
                      ? "bg-accent"
                      : "bg-gray-300 dark:bg-slate-700"
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                      entry.isOpen ? "translate-x-4" : "translate-x-1"
                    }`}
                  />
                </button>
                <span
                  className={`text-xs font-bold ${
                    entry.isOpen
                      ? "text-foreground"
                      : "text-muted-foreground line-through"
                  }`}
                >
                  {dayLabel}
                </span>
              </div>

              {/* Time slots */}
              <div className="flex-1">
                {!entry.isOpen ? (
                  <div className="py-1.5 text-xs font-semibold text-muted-foreground">
                    {isBn ? "বন্ধ / অনুপলব্ধ" : "Closed / Unavailable"}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {entry.timeSlots.map((slot, slotIdx) => (
                      <div
                        key={`${entry.day}-slot-${slotIdx}`}
                        className="flex flex-wrap items-center gap-2"
                      >
                        <div className="w-[132px]">
                          <CustomSelect
                            compact
                            searchable
                            ariaLabel={`${dayLabel} start time`}
                            value={slot.startTime}
                            onChange={(val) =>
                              handleUpdateSlot(entry.day, slotIdx, "startTime", val)
                            }
                            options={STAY_TIME_OPTIONS}
                          />
                        </div>
                        <span className="text-[11px] font-bold text-muted-foreground">
                          {isBn ? "থেকে" : "to"}
                        </span>
                        <div className="w-[132px]">
                          <CustomSelect
                            compact
                            searchable
                            ariaLabel={`${dayLabel} end time`}
                            value={slot.endTime}
                            onChange={(val) =>
                              handleUpdateSlot(entry.day, slotIdx, "endTime", val)
                            }
                            options={STAY_TIME_OPTIONS}
                          />
                        </div>

                        {entry.timeSlots.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveSlot(entry.day, slotIdx)}
                            aria-label="Remove time slot"
                            className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}

                        {slotIdx === entry.timeSlots.length - 1 && (
                          <button
                            type="button"
                            onClick={() => handleAddSlot(entry.day)}
                            className="inline-flex items-center gap-1 rounded-lg border border-dashed border-border px-2.5 py-1.5 text-[11px] font-bold text-muted-foreground transition-colors hover:border-accent hover:text-foreground cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                            {isBn ? "সময় যোগ" : "Add slot"}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
