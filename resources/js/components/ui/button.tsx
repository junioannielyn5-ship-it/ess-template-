import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import * as React from "react"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-[color,box-shadow] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90",
        destructive:
          "bg-destructive text-white shadow-xs hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40",
        outline:
          "border border-input bg-background shadow-xs hover:bg-accent hover:text-accent-foreground",
        secondary:
          "bg-secondary text-secondary-foreground shadow-xs hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
        gradient:
          "bg-gradient-to-r from-primary to-secondary text-primary-foreground shadow-lg hover:shadow-xl hover:scale-105 transform transition-all duration-200",
        gradientAccent:
          "bg-gradient-to-r from-primary via-secondary to-accent text-primary-foreground shadow-lg hover:shadow-xl hover:scale-105 transform transition-all duration-200",
        gradientSuccess:
          "bg-gradient-to-r from-success to-primary text-white shadow-lg hover:shadow-xl hover:scale-105 transform transition-all duration-200",
        gradientWarning:
          "bg-gradient-to-r from-warning to-accent text-primary-foreground shadow-lg hover:shadow-xl hover:scale-105 transform transition-all duration-200",
        gradientDanger:
          "bg-gradient-to-r from-destructive to-warning text-white shadow-lg hover:shadow-xl hover:scale-105 transform transition-all duration-200",
        gradientAnimated:
          "bg-gradient-to-r from-primary via-secondary to-accent text-primary-foreground shadow-lg hover:shadow-xl hover:scale-105 transform transition-all duration-200 bg-size-200 bg-pos-0 hover:bg-pos-100",
        gradientGlow:
          "bg-gradient-to-r from-primary to-secondary text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/40 hover:scale-105 transform transition-all duration-200",
        gradientNeon:
          "bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-lg shadow-primary/50 hover:shadow-xl hover:shadow-primary/75 hover:scale-105 transform transition-all duration-200 ring-2 ring-primary/20 hover:ring-primary/40",
        rainbow:
          "bg-gradient-to-r from-red-500 via-yellow-500 via-green-500 via-blue-500 via-indigo-500 to-purple-500 text-white shadow-lg hover:shadow-xl hover:scale-105 transform transition-all duration-200 hover:brightness-110",
        rainbowAnimated:
          "bg-gradient-to-r from-red-500 via-yellow-500 via-green-500 via-blue-500 via-indigo-500 to-purple-500 text-white shadow-lg hover:shadow-xl hover:scale-105 transform transition-all duration-200 hover:brightness-110 bg-size-200 bg-pos-0 hover:bg-pos-100",
        rainbowSubtle:
          "bg-gradient-to-r from-red-400/80 via-yellow-400/80 via-green-400/80 via-blue-400/80 via-indigo-400/80 to-purple-400/80 text-gray-900 shadow-lg hover:shadow-xl hover:scale-105 transform transition-all duration-200 hover:brightness-110",
        corporateBlue:
          "bg-blue-600 text-white shadow-md hover:bg-blue-700 hover:shadow-lg transform hover:scale-105 transition-all duration-200 border border-blue-500",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        sm: "h-8 rounded-md px-3 has-[>svg]:px-2.5",
        lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
        icon: "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
