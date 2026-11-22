import { forwardRef } from "react";
import { TextField, type TextFieldProps } from "./textfield";

export type InputProps = TextFieldProps;

/**
 * Input Component (Alias to TextField for backwards compatibility)
 */
export const Input = forwardRef<HTMLInputElement, InputProps>((props, ref) => {
  return <TextField ref={ref} {...props} />;
});

Input.displayName = "Input";
