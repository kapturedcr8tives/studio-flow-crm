import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { PipelineReportPoint } from "@/types";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Legend, ResponsiveContainer } from "recharts";

export interface PipelineChartProps {
  data: PipelineReportPoint[];
}

const config = {
  count: {
    label: "Count",
    theme: {
      light: "hsl(var(--chart-3))",
      dark: "hsl(var(--chart-3))",
    },
  },
} as const;

export function PipelineChart({ data }: PipelineChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Project Pipeline</CardTitle>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="h-[280px]">
          <ResponsiveContainer>
            <BarChart data={data} margin={{ left: 8, right: 8, top: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="stage" tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} />
              <Bar dataKey="count" fill="var(--color-count)" radius={[4,4,0,0]} />
              <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
              <Legend />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

export default PipelineChart;
