import { apiClient } from "./http";
import { Endpoints } from "./endpoints";
import type { RevenueReportPoint, PipelineReportPoint } from "@/types";

export const ReportsAPI = {
  revenue: async (params?: { from?: string; to?: string }): Promise<RevenueReportPoint[]> =>
    apiClient.get(Endpoints.reports.revenue + (params ? `?from=${params.from ?? ""}&to=${params.to ?? ""}` : ""), {
      auth: true,
    }) as Promise<RevenueReportPoint[]>,

  pipeline: async (): Promise<PipelineReportPoint[]> =>
    apiClient.get(Endpoints.reports.pipeline, { auth: true }) as Promise<PipelineReportPoint[]>,
};
