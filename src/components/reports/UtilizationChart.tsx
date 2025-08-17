import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Line, LineChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer, Legend } from "recharts";

export interface UtilizationPoint {
  date: string; // YYYY-MM
  utilization: number; // 0-100
}

export interface UtilizationChartProps {
  data: UtilizationPoint[];
}

const config = {
  utilization: {
    label: "Utilization %",
    theme: {
      light: "hsl(var(--chart-4))",
      dark: "hsl(var(--chart-4))",
    },
  },
} as const;

export function UtilizationChart({ data }: UtilizationChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Team Utilization</CardTitle>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="h-[280px]">
          <ResponsiveContainer>
            <LineChart data={data} margin={{ left: 8, right: 8, top: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} domain={[0, 100]} />
              <Line type="monotone" dataKey="utilization" stroke="var(--color-utilization)" strokeWidth={2} dot={false} />
              <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
              <Legend />
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

export default UtilizationChart;
