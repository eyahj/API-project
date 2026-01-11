import * as React from "react"
import { cn } from "@/lib/utils/cn"

interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  as?: React.ElementType
}

const Container = React.forwardRef<HTMLDivElement, ContainerProps>(
  ({ className, as: Component = "div", ...props }, ref) => {
    return (
      <Component
        ref={ref}
        className={cn("container mx-auto", className)}
        {...props}
      />
    )
  }
)
Container.displayName = "Container"

export default Container
