import * as React from "react"
import { useFormContext } from "react-hook-form"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

const FormContext = React.createContext<{
  errors: Record<string, any>
}>({ errors: {} })

export function FormProvider({ children, errors }: { children: React.ReactNode; errors: Record<string, any> }) {
  return (
    <FormContext.Provider value={{ errors }}>
      {children}
    </FormContext.Provider>
  )
}

export function useFormField() {
  const { errors } = React.useContext(FormContext)
  return { errors }
}

const Form = React.forwardRef<
  HTMLFormElement,
  React.FormHTMLAttributes<HTMLFormElement>
>(({ className, ...props }, ref) => (
  <form ref={ref} className={cn("space-y-4", className)} {...props} />
))
Form.displayName = "Form"

const FormField = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { name: string }
>(({ className, name, children, ...props }, ref) => {
  const { errors } = useFormField()
  const error = errors[name]
  
  return (
    <div ref={ref} className={cn("space-y-2", className)} {...props}>
      {React.Children.map(children, child => {
        if (React.isValidElement(child)) {
          return React.cloneElement(child as any, { error: error?.message })
        }
        return child
      })}
    </div>
  )
})
FormField.displayName = "FormField"

const FormLabel = React.forwardRef<
  React.ElementRef<typeof Label>,
  React.ComponentPropsWithoutRef<typeof Label>
>(({ className, ...props }, ref) => (
  <Label ref={ref} className={className} {...props} />
))
FormLabel.displayName = "FormLabel"

const FormInput = React.forwardRef<
  React.ElementRef<typeof Input>,
  React.ComponentPropsWithoutRef<typeof Input> & { error?: string }
>(({ className, error, ...props }, ref) => (
  <div className="space-y-1">
    <Input
      ref={ref}
      className={cn(error && "border-destructive", className)}
      {...props}
    />
    {error && (
      <p className="text-sm text-destructive">{error}</p>
    )}
  </div>
))
FormInput.displayName = "FormInput"

export { Form, FormField, FormLabel, FormInput }

