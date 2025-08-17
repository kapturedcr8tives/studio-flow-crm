import { createContext } from "react";
import { Client, Project, Invoice, Asset, Contract } from "@/types";

export interface DataContextValue {
  clients: Client[];
  projects: Project[];
  invoices: Invoice[];
  assets: Asset[];
  contracts: Contract[];
  addClient: (
    c: Omit<Client, "id" | "projectsCount" | "totalRevenue" | "createdAt" | "lastContact"> &
      Partial<Pick<Client, "tags">>
  ) => Client;
  addProject: (p: Omit<Project, "id" | "createdAt" | "updatedAt" | "files" | "spent" | "progress"> & Partial<Pick<Project, "spent" | "progress">>) => Project;
  addInvoice: (i: Omit<Invoice, "id" | "invoiceNumber" | "createdAt"> & Partial<Pick<Invoice, "invoiceNumber">>) => Invoice;
  addContract: (c: Omit<Contract, "id" | "uploadedAt">) => Contract;
  addAsset: (a: Omit<Asset, "id" | "uploadedAt">) => Asset;
  updateClient: (id: string, updates: Partial<Omit<Client, "id" | "projectsCount" | "totalRevenue" | "createdAt">>) => Client | undefined;
  deleteClient: (id: string) => void;
  updateProject: (id: string, updates: Partial<Omit<Project, "id" | "createdAt">>) => Project | undefined;
  deleteProject: (id: string) => void;
  updateInvoice: (id: string, updates: Partial<Omit<Invoice, "id" | "createdAt" | "invoiceNumber">>) => Invoice | undefined;
  deleteInvoice: (id: string) => void;
  updateContract: (id: string, updates: Partial<Omit<Contract, "id" | "uploadedAt">>) => Contract | undefined;
  deleteContract: (id: string) => void;
  updateAsset: (id: string, updates: Partial<Omit<Asset, "id" | "uploadedAt">>) => Asset | undefined;
  deleteAsset: (id: string) => void;
}

export const DataContext = createContext<DataContextValue | null>(null);
