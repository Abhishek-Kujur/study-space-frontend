'use client';

import * as React from 'react';
import { format } from 'date-fns';
import { Calendar as CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

const dateFieldClassName =
  'flex h-10 w-full items-center justify-start gap-2 whitespace-nowrap rounded-lg border border-input px-3 text-left text-sm font-normal';

function DateFieldValue({ date, placeholder }: { date?: Date; placeholder: string }) {
  return (
    <>
      <CalendarIcon aria-hidden="true" className="h-4 w-4 shrink-0 text-muted-foreground" />
      <span className={cn(!date && 'text-muted-foreground')}>
        {date ? format(date, 'MMM d, yyyy') : placeholder}
      </span>
    </>
  );
}

export function ReadOnlyDate({ date, labelledBy }: { date?: Date; labelledBy: string }) {
  return (
    <output aria-labelledby={labelledBy} className={cn(dateFieldClassName, 'bg-muted/40')}>
      <DateFieldValue date={date} placeholder="—" />
    </output>
  );
}

interface DatePickerProps extends Pick<React.ComponentProps<typeof Calendar>, 'modifiers' | 'modifiersClassNames' | 'footer'> {
  date: Date | undefined;
  setDate: (date: Date | undefined) => void;
  label?: string;
  disabled?: (date: Date) => boolean;
  minDate?: Date;
}

export function DatePicker({
  date,
  setDate,
  label = 'Pick a date',
  disabled,
  minDate,
  modifiers,
  modifiersClassNames,
  footer,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            className={cn(dateFieldClassName, 'bg-background')}
          >
            <DateFieldValue date={date} placeholder={label} />
          </Button>
        }
      />
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          modifiers={modifiers}
          modifiersClassNames={modifiersClassNames}
          footer={footer}
          selected={date}
          onSelect={(selected) => {
            setDate(selected);
            setOpen(false);
          }}
          disabled={(d) => {
            if (minDate && d < minDate) return true;
            if (disabled && disabled(d)) return true;
            return false;
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
