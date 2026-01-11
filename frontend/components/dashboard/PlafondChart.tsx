'use client';

import { TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface PlafondChartProps {
  annual_total: number;
  used: number;
  pending: number;
  available: number;
  className?: string;
}

export function PlafondChart({
  annual_total,
  used,
  pending,
  available,
  className
}: PlafondChartProps) {
  const usedPercentage = (used / annual_total) * 100;
  const pendingPercentage = (pending / annual_total) * 100;
  const availablePercentage = (available / annual_total) * 100;

  // Calculate stroke dash array for circular progress
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  
  const usedDash = (usedPercentage / 100) * circumference;
  const pendingDash = (pendingPercentage / 100) * circumference;
  const availableDash = (availablePercentage / 100) * circumference;

  // Determine status color
  const getStatusColor = () => {
    if (usedPercentage >= 90) return 'text-red-600';
    if (usedPercentage >= 75) return 'text-orange-600';
    return 'text-green-600';
  };

  const getStatusMessage = () => {
    if (usedPercentage >= 90) return 'Limite presque atteinte';
    if (usedPercentage >= 75) return 'Attention à votre consommation';
    return 'Consommation normale';
  };

  return (
    <div className={cn("space-y-6", className)}>
      {/* Circular Chart */}
      <div className="relative flex items-center justify-center">
        <svg className="transform -rotate-90" width="200" height="200">
          {/* Background circle */}
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="20"
          />
          
          {/* Used amount (red) */}
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke="#ef4444"
            strokeWidth="20"
            strokeDasharray={`${usedDash} ${circumference}`}
            strokeLinecap="round"
            className="transition-all duration-500"
          />
          
          {/* Pending amount (orange) - starts after used */}
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke="#f97316"
            strokeWidth="20"
            strokeDasharray={`${pendingDash} ${circumference}`}
            strokeDashoffset={-usedDash}
            strokeLinecap="round"
            className="transition-all duration-500"
            opacity="0.7"
          />
        </svg>

        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Utilisé</p>
          <p className={cn("text-3xl font-black", getStatusColor())}>
            {usedPercentage.toFixed(0)}%
          </p>
          <p className="text-xs text-slate-400 mt-1">
            {used.toFixed(0)} / {annual_total.toFixed(0)} TND
          </p>
        </div>
      </div>

      {/* Legend */}
      <div className="space-y-3">
        <div className="flex items-center justify-between p-3 rounded-lg bg-red-50 border border-red-100">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-red-500" />
            <span className="text-sm font-medium text-red-900">Utilisé</span>
          </div>
          <span className="text-sm font-bold text-red-900">{used.toFixed(3)} TND</span>
        </div>

        <div className="flex items-center justify-between p-3 rounded-lg bg-orange-50 border border-orange-100">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-orange-500 opacity-70" />
            <span className="text-sm font-medium text-orange-900">En attente</span>
          </div>
          <span className="text-sm font-bold text-orange-900">{pending.toFixed(3)} TND</span>
        </div>

        <div className="flex items-center justify-between p-3 rounded-lg bg-green-50 border border-green-100">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-green-500" />
            <span className="text-sm font-medium text-green-900">Disponible</span>
          </div>
          <span className="text-sm font-bold text-green-900">{available.toFixed(3)} TND</span>
        </div>
      </div>

      {/* Status Message */}
      <div className={cn(
        "flex items-center gap-2 p-3 rounded-lg border",
        usedPercentage >= 90 
          ? "bg-red-50 border-red-200 text-red-800"
          : usedPercentage >= 75
          ? "bg-orange-50 border-orange-200 text-orange-800"
          : "bg-green-50 border-green-200 text-green-800"
      )}>
        <AlertCircle className="h-4 w-4 shrink-0" />
        <p className="text-xs font-medium">{getStatusMessage()}</p>
      </div>

      {/* Monthly Projection (if available) */}
      <div className="pt-4 border-t border-slate-100">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-500">Projection annuelle</span>
          <div className="flex items-center gap-1">
            {usedPercentage > 50 ? (
              <>
                <TrendingUp className="h-3 w-3 text-orange-500" />
                <span className="font-medium text-orange-600">
                  ~{((used / (new Date().getMonth() + 1)) * 12).toFixed(0)} TND
                </span>
              </>
            ) : (
              <>
                <TrendingDown className="h-3 w-3 text-green-500" />
                <span className="font-medium text-green-600">
                  ~{((used / (new Date().getMonth() + 1)) * 12).toFixed(0)} TND
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
