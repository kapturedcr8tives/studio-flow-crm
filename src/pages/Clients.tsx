import { useEffect, useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { ClientCard } from "@/components/clients/ClientCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Search, 
  Plus, 
  Grid3X3,
  List,
  Users as UsersIcon,
  DollarSign,
  TrendingUp,
  Pencil,
  Trash2
} from "lucide-react";
import { Client } from "@/types";
import { useNavigate, useLocation } from "react-router-dom";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { ClientForm, type ClientFormValues } from "@/components/clients/ClientForm";
import { useData } from "@/lib/use-data";
import { toast } from "@/hooks/use-toast";
import { useClients as useClientsApi } from "@/features/clients/hooks/useClients";

const Clients = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { clients, addClient, updateClient, deleteClient } = useData();
  const { create, update } = useClientsApi();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sortBy, setSortBy] = useState("name");
  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);

  const filteredClients = clients.filter(client => {
    const matchesSearch = client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         client.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         client.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || client.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const sortedClients = [...filteredClients].sort((a, b) => {
    switch (sortBy) {
      case "name":
        return a.name.localeCompare(b.name);
      case "revenue":
        return b.totalRevenue - a.totalRevenue;
      case "projects":
        return b.projectsCount - a.projectsCount;
      case "recent":
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      default:
        return 0;
    }
  });

  const totalRevenue = clients.reduce((sum, client) => sum + client.totalRevenue, 0);
  const activeClients = clients.filter(client => client.status === "active").length;
  // const totalProjects = clients.reduce((sum, client) => sum + client.projectsCount, 0);

  const handleClientClick = (client: Client) => {
    navigate(`/clients/${client.id}`);
  };

  const handleCreate = async (values: ClientFormValues) => {
    // ensure required store fields present and explicitly pass required props
    addClient({
      name: values.name,
      email: values.email,
      company: values.company,
      phone: values.phone,
      address: values.address,
      status: values.status,
      notes: values.notes,
      tags: [] as string[],
    });
    // Persist to API (ignore extra fields not in API schema)
    try {
      await create.mutateAsync({
        name: values.name,
        email: values.email,
        phone: values.phone,
        address: values.address,
      });
    } catch (e: unknown) {
      console.error('[clients] create api error', e);
      toast({ title: 'API error', description: 'Client saved locally, but API create failed.' });
    }
    setOpen(false);
    toast({
      title: "Client created",
      description: `${values.name} has been added.`,
    });
  };

  const handleEditOpen = (client: Client) => {
    setSelectedClient(client);
    setEditOpen(true);
  };

  const handleDeleteOpen = (client: Client) => {
    setSelectedClient(client);
    setDeleteOpen(true);
  };

  const handleEditSubmit = async (values: ClientFormValues) => {
    if (!selectedClient) return;
    updateClient(selectedClient.id, values);
    // Persist to API (subset of fields)
    try {
      await update.mutateAsync({
        id: selectedClient.id,
        name: values.name,
        email: values.email,
        phone: values.phone,
        address: values.address,
      });
    } catch (e: unknown) {
      console.error('[clients] update api error', e);
      toast({ title: 'API error', description: 'Client updated locally, but API update failed.' });
    }
    setEditOpen(false);
    setSelectedClient(null);
    toast({
      title: "Client updated",
      description: `${values.name} has been updated.`,
    });
  };

  // Open create dialog when navigated with ?new=1 and then clean URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get("new") === "1" && !open) {
      setOpen(true);
      // remove query param without reloading
      const url = location.pathname;
      navigate(url, { replace: true });
    }
  }, [location.search, open, navigate, location.pathname]);

  return (
    <Layout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-display">Clients</h1>
            <p className="text-body text-muted-foreground mt-1">
              Manage your client relationships and projects
            </p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            {!open && (
              <Button className="bg-primary text-primary-foreground" onClick={() => setOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Add Client
              </Button>
            )}
            <DialogContent className="max-w-xl">
              <DialogHeader>
                <DialogTitle>New Client</DialogTitle>
              </DialogHeader>
              <ClientForm onSubmit={handleCreate} submitting={create.isPending} />
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Clients</p>
                  <p className="text-2xl font-bold">{clients.length}</p>
                </div>
                <UsersIcon className="h-8 w-8 text-chart-2" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Active Clients</p>
                  <p className="text-2xl font-bold">{activeClients}</p>
                </div>
                <TrendingUp className="h-8 w-8 text-chart-1" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Revenue</p>
                  <p className="text-2xl font-bold">${totalRevenue.toLocaleString()}</p>
                </div>
                <DollarSign className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Search */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-3 flex-1">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search clients..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="new">New</SelectItem>
                <SelectItem value="overdue">Overdue</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Name</SelectItem>
                <SelectItem value="revenue">Revenue</SelectItem>
                <SelectItem value="projects">Projects</SelectItem>
                <SelectItem value="recent">Recent</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={viewMode === "grid" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("grid")}
            >
              <Grid3X3 className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("list")}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Results count */}
        <div className="flex items-center gap-2">
          <p className="text-sm text-muted-foreground">
            Showing {sortedClients.length} of {clients.length} clients
          </p>
          {statusFilter !== "all" && (
            <Badge variant="secondary" className="text-xs">
              {statusFilter}
            </Badge>
          )}
        </div>

        {/* Clients Grid/List */}
        {viewMode === "grid" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedClients.map((client) => (
              <ClientCard 
                key={client.id} 
                client={client} 
                onClick={() => handleClientClick(client)}
              />
            ))}
          </div>
        ) : (
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-base">Client List</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {sortedClients.map((client) => (
                  <div
                    key={client.id}
                    className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors cursor-pointer"
                    onClick={() => handleClientClick(client)}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="h-10 w-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-medium">
                        {client.name.split(" ").map(n => n[0]).join("").toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{client.name}</p>
                        <p className="text-sm text-muted-foreground">{client.company}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2" onClick={(e) => e.stopPropagation()}>
                      <Button variant="outline" size="sm" onClick={() => handleEditOpen(client)}>
                        <Pencil className="h-4 w-4 mr-1" /> Edit
                      </Button>
                      <Button variant="destructive" size="sm" onClick={() => handleDeleteOpen(client)}>
                        <Trash2 className="h-4 w-4 mr-1" /> Delete
                      </Button>
                      <div className="w-px h-6 bg-border mx-1" />
                      <div className="text-right ml-1">
                        <p className="text-sm font-medium">{client.projectsCount} projects</p>
                        <p className="text-sm text-muted-foreground">${client.totalRevenue.toLocaleString()}</p>
                      </div>
                      <Badge className={
                        client.status === "active" ? "status-active" :
                        client.status === "new" ? "status-pending" :
                        client.status === "overdue" ? "status-overdue" :
                        "status-neutral"
                      }>
                        {client.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {sortedClients.length === 0 && (
          <Card className="bg-card border-border">
            <CardContent className="p-12 text-center">
              <UsersIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No clients found</h3>
              <p className="text-muted-foreground mb-4">
                {searchTerm ? "Try adjusting your search terms" : "Get started by adding your first client"}
              </p>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Client
              </Button>
            </CardContent>
          </Card>
        )}
        {/* Edit Client Dialog */}
        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogContent className="max-w-xl">
            <DialogHeader>
              <DialogTitle>Edit Client</DialogTitle>
            </DialogHeader>
            {selectedClient && (
              <ClientForm
                defaultValues={{
                  name: selectedClient.name,
                  email: selectedClient.email,
                  company: selectedClient.company,
                  phone: selectedClient.phone,
                  address: selectedClient.address,
                  status: selectedClient.status,
                  notes: selectedClient.notes,
                }}
                onSubmit={handleEditSubmit}
                submitting={update.isPending}
              />
            )}
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation */}
        <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete client?</AlertDialogTitle>
            </AlertDialogHeader>
            <p className="text-sm text-muted-foreground">This will not remove existing projects or invoices, but they will be unlinked from this client.</p>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                onClick={() => {
                  if (!selectedClient) return;
                  deleteClient(selectedClient.id);
                  setDeleteOpen(false);
                  setSelectedClient(null);
                  toast({
                    title: "Client deleted",
                    description: "The client has been removed.",
                  });
                }}
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </Layout>
  );
};

export default Clients;