import * as React from 'react';
import { cn } from '../lib/utils';

const Slider = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement> & {
    min?: number;
    max?: number;
    step?: number;
    value?: number;
    onValueChange?: (value: number) => void;
  }
>(({ className, min = 0, max = 100, step = 1, value, onValueChange, ...props }, ref) => {
  return (
    <input
      ref={ref}
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onValueChange?.(Number(e.target.value))}
      className={cn(
        'w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer',
        className
      )}
      {...props}
    />
  );
});
Slider.displayName = 'Slider';

export { Slider };
