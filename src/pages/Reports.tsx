import React, { useMemo, useState } from "react";
import type { RevenueReportPoint, PipelineReportPoint } from "@/types";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import RevenueChart from "@/components/reports/RevenueChart";
import PipelineChart from "@/components/reports/PipelineChart";
import UtilizationChart from "@/components/reports/UtilizationChart";

const Reports: React.FC = () => {
  const [from, setFrom] = useState("2024-08");
  const [to, setTo] = useState("2025-01");
  const [search, setSearch] = useState("");

  const revenueData = useMemo<RevenueReportPoint[]>(
    () => [
      { date: "2024-08", revenue: 3200, invoices: 6, paid: 2800 },
      { date: "2024-09", revenue: 4100, invoices: 7, paid: 3900 },
      { date: "2024-10", revenue: 3800, invoices: 5, paid: 3000 },
      { date: "2024-11", revenue: 4600, invoices: 8, paid: 4200 },
      { date: "2024-12", revenue: 5200, invoices: 9, paid: 4700 },
      { date: "2025-01", revenue: 6100, invoices: 10, paid: 1200 },
    ],
    []
  );

  const pipelineData = useMemo<PipelineReportPoint[]>(
    () => [
      { stage: "brief", count: 6 },
      { stage: "draft", count: 9 },
      { stage: "review", count: 4 },
      { stage: "approval", count: 3 },
      { stage: "done", count: 12 },
    ],
    []
  );

  const utilizationData = useMemo(() => {
    return [
      { date: "2024-08", utilization: 62 },
      { date: "2024-09", utilization: 68 },
      { date: "2024-10", utilization: 71 },
      { date: "2024-11", utilization: 75 },
      { date: "2024-12", utilization: 82 },
      { date: "2025-01", utilization: 66 },
    ];
  }, []);

  const filteredRevenue = useMemo(() => {
    return revenueData.filter((p) => p.date >= from && p.date <= to);
  }, [revenueData, from, to]);

  const filteredPipeline = useMemo(() => {
    if (!search.trim()) return pipelineData;
    const q = search.toLowerCase();
    return pipelineData.filter((p) => p.stage.toLowerCase().includes(q));
  }, [pipelineData, search]);

  function exportRevenueCsv() {
    const headers = ["date", "revenue", "invoices", "paid"];
    const rows = filteredRevenue.map((r) => [r.date, r.revenue, r.invoices ?? "", r.paid ?? ""]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `revenue_${from}_to_${to}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="p-6 space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Reports</h1>
        <p className="text-muted-foreground mt-1">Revenue trends and project pipeline overview.</p>
      </div>

      <Card>
        <CardContent className="py-4">
          <div className="flex flex-col sm:flex-row gap-3 sm:items-end sm:justify-between">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2">
                <label className="text-sm text-muted-foreground">From</label>
                <Input type="month" value={from} onChange={(e) => setFrom(e.target.value)} className="w-[160px]" />
              </div>
              <div className="flex items-center gap-2">
                <label className="text-sm text-muted-foreground">To</label>
                <Input type="month" value={to} onChange={(e) => setTo(e.target.value)} className="w-[160px]" />
              </div>
              <Button variant="secondary" onClick={() => { /* hook up API later */ }}>Apply</Button>
            </div>
            <div className="flex items-center gap-2">
              <Input placeholder="Filter pipeline stage..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-[220px]" />
              <Button variant="outline" onClick={() => setSearch("")}>Reset</Button>
              <Button onClick={exportRevenueCsv}>Export Revenue CSV</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <RevenueChart data={filteredRevenue} />
        </div>
        <div>
          <PipelineChart data={filteredPipeline} />
        </div>
      </div>

      <div>
        <UtilizationChart data={utilizationData} />
      </div>
    </div>
  );
};

export default Reports;
