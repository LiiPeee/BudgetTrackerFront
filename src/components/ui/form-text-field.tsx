import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import type { HTMLAttributes } from "react";
import type { Control, FieldPath, FieldValues } from "react-hook-form";

type FormTextFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  placeholder?: string;
  type?: string;
  step?: string;
  min?: string;
  /** Teclado do celular. Campos numéricos já escolhem o certo pelo `step`. */
  inputMode?: HTMLAttributes<HTMLInputElement>["inputMode"];
  autoComplete?: string;
  /** Extra side effect to run on blur (e.g. CEP lookup) — runs after RHF's own onBlur. */
  onBlur?: () => void;
};

export function FormTextField<T extends FieldValues>(props: FormTextFieldProps<T>) {
  const { control, name, label, placeholder, type, step, min, autoComplete, onBlur } = props;
  // Inteiro (step 1) abre só dígitos; os demais números precisam da vírgula.
  const inputMode = props.inputMode ?? (type === "number" ? (step === "1" ? "numeric" : "decimal") : undefined);

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input
              type={type}
              step={step}
              min={min}
              inputMode={inputMode}
              autoComplete={autoComplete}
              placeholder={placeholder}
              {...field}
              onBlur={
                onBlur
                  ? () => {
                      field.onBlur();
                      onBlur();
                    }
                  : field.onBlur
              }
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
