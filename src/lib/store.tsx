import React, { useCallback, useMemo, useState } from "react";
import { Client, Project, Invoice, Asset, Contract } from "@/types";
import { DataContext, type DataContextValue } from "./data-context";
import { mockClients, mockProjects, mockInvoices, mockAssets } from "@/data/mockData";

// DataContext and type are now defined in lib/data-context.ts

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [clients, setClients] = useState<Client[]>(mockClients);
  const [projects, setProjects] = useState<Project[]>(mockProjects);
  const [invoices, setInvoices] = useState<Invoice[]>(mockInvoices);
  const [assets, setAssets] = useState<Asset[]>(mockAssets);
  const [contracts, setContracts] = useState<Contract[]>([]);

  const addClient: DataContextValue["addClient"] = useCallback((data) => {
    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString().slice(0, 10);
    const newClient: Client = {
      id,
      name: data.name,
      email: data.email,
      company: data.company,
      phone: data.phone,
      address: data.address,
      avatar: undefined,
      projectsCount: 0,
      totalRevenue: 0,
      status: data.status,
      tags: [],
      createdAt,
      lastContact: "just now",
      notes: data.notes,
    };
    setClients((prev) => [newClient, ...prev]);
    return newClient;
  }, []);

  const addProject: DataContextValue["addProject"] = useCallback((data) => {
    const id = crypto.randomUUID();
    const now = new Date().toISOString().slice(0, 10);
    const client = clients.find((c) => c.id === data.clientId);
    const newProject: Project = {
      id,
      name: data.name,
      description: data.description ?? "",
      clientId: data.clientId,
      client: client?.name || data.client,
      status: data.status,
      budget: data.budget,
      spent: data.spent ?? 0,
      deadline: data.deadline,
      startDate: data.startDate,
      progress: data.progress ?? 0,
      priority: data.priority,
      tags: data.tags ?? [],
      teamMembers: data.teamMembers ?? [],
      files: [],
      createdAt: now,
      updatedAt: now,
    };
    setProjects((prev) => [newProject, ...prev]);
    // increment client's projectsCount
    setClients((prev) => prev.map((c) => (c.id === newProject.clientId ? { ...c, projectsCount: c.projectsCount + 1 } : c)));
    return newProject;
  }, [clients]);

  const updateProject: DataContextValue["updateProject"] = useCallback((id, updates) => {
    let next: Project | undefined;
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        next = { ...p, ...updates, updatedAt: new Date().toISOString().slice(0, 10) };
        return next;
      })
    );
    return next;
  }, []);

  const deleteProject: DataContextValue["deleteProject"] = useCallback((id) => {
    const prj = projects.find((p) => p.id === id);
    setProjects((prev) => prev.filter((p) => p.id !== id));
    // decrement client's projectsCount
    if (prj) {
      setClients((prev) => prev.map((c) => (c.id === prj.clientId ? { ...c, projectsCount: Math.max(0, c.projectsCount - 1) } : c)));
    }
    // remove invoices linked to project (soft cleanup in memory)
    setInvoices((prev) => prev.map((i) => (i.projectId === id ? { ...i, projectId: undefined, project: undefined } : i)));
  }, [projects]);

  const addInvoice: DataContextValue["addInvoice"] = useCallback((data) => {
    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString().slice(0, 10);
    const invoiceNumber = data.invoiceNumber ?? `INV-${new Date().getFullYear()}-${String(invoices.length + 1).padStart(3, "0")}`;
    const client = clients.find((c) => c.id === data.clientId);
    const project = data.projectId ? projects.find((p) => p.id === data.projectId) : undefined;
    const newInvoice: Invoice = {
      id,
      invoiceNumber,
      clientId: data.clientId,
      client: client?.name || data.client,
      projectId: data.projectId,
      project: project?.name || data.project,
      amount: data.amount,
      tax: data.tax,
      status: data.status,
      createdAt,
      dueDate: data.dueDate,
      paidDate: data.paidDate,
      items: data.items ?? [],
      notes: data.notes,
    };
    setInvoices((prev) => [newInvoice, ...prev]);
    // update client totalRevenue if paid
    if (newInvoice.status === "paid") {
      setClients((prev) => prev.map((c) => (c.id === newInvoice.clientId ? { ...c, totalRevenue: c.totalRevenue + newInvoice.amount } : c)));
    }
    return newInvoice;
  }, [clients, invoices.length, projects]);

  const updateInvoice: DataContextValue["updateInvoice"] = useCallback((id, updates) => {
    let next: Invoice | undefined;
    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.id !== id) return inv;
        const before = inv;
        const after: Invoice = { ...before, ...updates } as Invoice;
        next = after;
        return after;
      })
    );
    return next;
  }, []);

  const deleteInvoice: DataContextValue["deleteInvoice"] = useCallback((id) => {
    setInvoices((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const addContract: DataContextValue["addContract"] = useCallback((data) => {
    const id = crypto.randomUUID();
    const uploadedAt = new Date().toISOString();
    const newContract: Contract = {
      id,
      projectId: data.projectId,
      title: data.title,
      url: data.url,
      fileType: data.fileType,
      uploadedAt,
      effectiveDate: data.effectiveDate,
      status: data.status,
      uploadedBy: data.uploadedBy,
    };
    setContracts((prev) => [newContract, ...prev]);
    return newContract;
  }, []);

  const updateContract: DataContextValue["updateContract"] = useCallback((id, updates) => {
    let next: Contract | undefined;
    setContracts((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        next = { ...c, ...updates };
        return next;
      })
    );
    return next;
  }, []);

  const deleteContract: DataContextValue["deleteContract"] = useCallback((id) => {
    setContracts((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const addAsset: DataContextValue["addAsset"] = useCallback((data) => {
    const id = crypto.randomUUID();
    const uploadedAt = new Date().toISOString();
    const newAsset: Asset = {
      id,
      filename: data.filename,
      fileType: data.fileType,
      fileSize: data.fileSize,
      url: data.url,
      thumbnail: data.thumbnail,
      projectId: data.projectId,
      clientId: data.clientId,
      tags: data.tags ?? [],
      uploadedBy: data.uploadedBy,
      uploadedAt,
      folder: data.folder ?? "root",
    };
    setAssets((prev) => [newAsset, ...prev]);
    return newAsset;
  }, []);

  const updateAsset: DataContextValue["updateAsset"] = useCallback((id, updates) => {
    let next: Asset | undefined;
    setAssets((prev) =>
      prev.map((a) => {
        if (a.id !== id) return a;
        next = { ...a, ...updates } as Asset;
        return next as Asset;
      })
    );
    return next;
  }, []);

  const deleteAsset: DataContextValue["deleteAsset"] = useCallback((id) => {
    setAssets((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const updateClient: DataContextValue["updateClient"] = useCallback((id, updates) => {
    let next: Client | undefined;
    setClients((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        next = { ...c, ...updates } as Client;
        return next;
      })
    );
    // if name changed, sync on projects and invoices display fields
    const changedName = updates.name;
    if (changedName) {
      setProjects((prev) => prev.map((p) => (p.clientId === id ? { ...p, client: changedName } : p)));
      setInvoices((prev) => prev.map((i) => (i.clientId === id ? { ...i, client: changedName } : i)));
    }
    return next;
  }, []);

  const deleteClient: DataContextValue["deleteClient"] = useCallback((id) => {
    setClients((prev) => prev.filter((c) => c.id !== id));
    // orphan projects & invoices for this client (keep records but clear linkage)
    setProjects((prev) => prev.map((p) => (p.clientId === id ? { ...p, clientId: "", client: "Deleted Client" } : p)));
    setInvoices((prev) => prev.map((i) => (i.clientId === id ? { ...i, clientId: "", client: "Deleted Client" } : i)));
  }, []);

  const value = useMemo<DataContextValue>(
    () => ({
      clients,
      projects,
      invoices,
      assets,
      contracts,
      addClient,
      addProject,
      addInvoice,
      addContract,
      addAsset,
      updateClient,
      deleteClient,
      updateProject,
      deleteProject,
      updateInvoice,
      deleteInvoice,
      updateContract,
      deleteContract,
      updateAsset,
      deleteAsset,
    }),
    [
      clients,
      projects,
      invoices,
      assets,
      contracts,
      addClient,
      addProject,
      addInvoice,
      addContract,
      addAsset,
      updateClient,
      deleteClient,
      updateProject,
      deleteProject,
      updateInvoice,
      deleteInvoice,
      updateContract,
      deleteContract,
      updateAsset,
      deleteAsset,
    ]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

