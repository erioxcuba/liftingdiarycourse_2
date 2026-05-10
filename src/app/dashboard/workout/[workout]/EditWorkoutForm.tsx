"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { format, parse } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { updateWorkoutAction } from "./actions";
import type { Exercise } from "@/db/schema";

interface Props {
  workoutId: number;
  defaultName: string;
  defaultDate: string;
  defaultExerciseIds: number[];
  exercises: Exercise[];
}

export function EditWorkoutForm({
  workoutId,
  defaultName,
  defaultDate,
  defaultExerciseIds,
  exercises,
}: Props) {
  const [name, setName] = useState(defaultName);
  const [date, setDate] = useState(defaultDate);
  const [selectedIds, setSelectedIds] = useState<number[]>(defaultExerciseIds);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const selectedDate = parse(date, "yyyy-MM-dd", new Date());

  function handleDaySelect(day: Date | undefined) {
    if (!day) return;
    setDate(format(day, "yyyy-MM-dd"));
    setCalendarOpen(false);
  }

  function toggleExercise(id: number) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const { date: savedDate } = await updateWorkoutAction({
        workoutId,
        name,
        date,
        exerciseIds: selectedIds,
      });
      router.push(`/dashboard?date=${savedDate}`);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="name">Workout name</Label>
        <Input
          id="name"
          placeholder="e.g. Push Day"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Date</Label>
        <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" className="w-full justify-start font-normal">
              <CalendarIcon className="mr-2 h-4 w-4" />
              {format(selectedDate, "do MMM yyyy")}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={handleDaySelect}
            />
          </PopoverContent>
        </Popover>
      </div>

      <div className="flex flex-col gap-2">
        <Label>Exercises</Label>
        <div className="flex flex-col gap-2">
          {exercises.map((ex) => {
            const checked = selectedIds.includes(ex.id);
            return (
              <Card
                key={ex.id}
                onClick={() => toggleExercise(ex.id)}
                className={`cursor-pointer transition-colors ${
                  checked ? "border-primary bg-primary/5" : ""
                }`}
              >
                <CardContent className="px-4 py-3 flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleExercise(ex.id)}
                    className="h-4 w-4 accent-primary"
                  />
                  <span className="text-sm">{ex.name}</span>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      <Button type="submit" disabled={isPending}>
        {isPending ? "Saving…" : "Save Changes"}
      </Button>
    </form>
  );
}
