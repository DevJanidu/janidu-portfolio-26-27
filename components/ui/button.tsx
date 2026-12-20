import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex max-w-full items-center justify-center gap-2 whitespace-normal text-center leading-snug rounded-md text-[15px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-button hover:bg-primary-hover active:bg-primary-hover",
        outline:
          "border border-input bg-surface text-foreground hover:border-foreground/30 hover:bg-secondary active:bg-secondary",
        secondary:
          "border border-border bg-secondary text-secondary-foreground hover:bg-border/60 active:bg-border/60",
        ghost:
          "text-foreground hover:bg-secondary active:bg-secondary",
        link: "text-primary underline-offset-4 hover:underline active:underline",
      },
      size: {
        default: "min-h-[44px] px-5 py-2.5",
        sm: "h-9 rounded-md px-3.5 text-sm",
        lg: "min-h-[48px] rounded-md px-5 py-2.5 text-base font-medium",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
