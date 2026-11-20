import * as React from "react";
import { cn } from "@/lib/utils";
import { Check, Minus } from "lucide-react";

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  indeterminate?: boolean;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, indeterminate, checked, ...props }, ref) => {
    const innerRef = React.useRef<HTMLInputElement>(null);

    React.useImperativeHandle(ref, () => innerRef.current as HTMLInputElement);

    React.useEffect(() => {
      if (innerRef.current) {
        innerRef.current.indeterminate = Boolean(indeterminate);
      }
    }, [indeterminate]);

    return (
      <div className="relative inline-flex items-center justify-center">
        <input
          type="checkbox"
          ref={innerRef}
          checked={checked}
          className={cn(
            "peer h-4 w-4 shrink-0 appearance-none rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer checked:bg-purple-600 checked:border-purple-600 dark:checked:bg-purple-600 dark:checked:border-purple-600",
            indeterminate &&
              "bg-purple-600 border-purple-600 dark:bg-purple-600 dark:border-purple-600",
            className,
          )}
          {...props}
        />
        {indeterminate ? (
          <Minus className="pointer-events-none absolute h-3 w-3 text-white stroke-[3]" />
        ) : checked ? (
          <Check className="pointer-events-none absolute h-3 w-3 text-white stroke-[3]" />
        ) : null}
      </div>
    );
  },
);

Checkbox.displayName = "Checkbox";
