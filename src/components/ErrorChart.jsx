import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

/**
 * @typedef {Object} ErrorChartProps
 * @property {Array<{date: string, count: number}>} data - The error data to display
 */

/**
 * @param {ErrorChartProps} props
 */
export function ErrorChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
        <XAxis 
          dataKey="date" 
          className="text-xs text-muted-foreground"
        />
        <YAxis 
          className="text-xs text-muted-foreground"
        />
        <Tooltip 
          contentStyle={{
            backgroundColor: 'hsl(var(--card))',
            border: '1px solid hsl(var(--border))',
            borderRadius: '8px',
          }}
        />
        <Line 
          type="monotone" 
          dataKey="count" 
          stroke="hsl(var(--destructive))" 
          strokeWidth={2}
          dot={{ fill: 'hsl(var(--destructive))' }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
