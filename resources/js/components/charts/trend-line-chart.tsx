import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { ChartCard } from '@/components/ui/chart-card';

interface TrendLineChartProps {
  data: {
    date: string;
    sell: number;
    purchase: number;
  }[];
  title: string;
  description?: string;
}

export function TrendLineChart({ data, title, description }: TrendLineChartProps) {
  // Simple function to display the date (Y-m format)
  const formatDate = (dateStr: string) => dateStr;

  return (
    <ChartCard title={title} description={description}>
      <div className="h-[300px] w-full p-4">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{
              top: 5,
              right: 30,
              left: 20,
              bottom: 5,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="date" 
              tickFormatter={formatDate}
            />
            <YAxis />
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--card)',
                borderColor: 'var(--border)',
                borderRadius: '0.5rem',
              }}
              formatter={(value: number, name: string) => [
                `${value.toLocaleString()} L`,
                name.includes('purchase') ? 'Purchased (L)' : 'Sold (L)'
              ]}
              labelFormatter={formatDate}
            />
            <Legend />
            <Line type="monotone" dataKey="sell" name="Sold (L)" stroke="var(--chart-1)" activeDot={{ r: 8 }} />
            <Line type="monotone" dataKey="purchase" name="Purchased (L)" stroke="var(--chart-2)" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}