import { LucideIcon } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface MetricCardProps {
  title: string
  value: number | string
  description?: string
  icon: LucideIcon
  iconColor?: string
  trend?: string
  className?: string
}

export function MetricCard({
  title,
  value,
  description,
  icon: Icon,
  iconColor = 'text-primary',
  trend,
  className,
}: MetricCardProps) {
  return (
    <Card className={cn('relative overflow-hidden border-border/80 shadow-xs hover:border-border transition-all', className)}>
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            {title}
          </p>
          <div className={cn('flex h-8 w-8 items-center justify-center rounded-lg bg-muted/60', iconColor)}>
            <Icon className="h-4 w-4" />
          </div>
        </div>

        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-2xl font-bold tracking-tight">{value}</span>
          {trend && (
            <span className="text-xs text-muted-foreground font-medium">
              {trend}
            </span>
          )}
        </div>

        {description && (
          <p className="mt-1 text-xs text-muted-foreground truncate">{description}</p>
        )}
      </CardContent>
    </Card>
  )
}

