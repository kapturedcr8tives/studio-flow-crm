import { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { ClientForm, type ClientFormValues } from "@/components/clients/ClientForm";
import { useData } from "@/lib/use-data";
import { 
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Calendar,
  DollarSign,
  FolderKanban,
  Clock,
  Edit,
  Trash2,
  MessageCircle
} from "lucide-react";

const ClientDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState("projects");
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const { clients, projects, invoices, updateClient, deleteClient } = useData();

  const client = clients.find(c => c.id === id);
  const clientProjects = projects.filter(p => p.clientId === id);
  const clientInvoices = invoices.filter(i => i.clientId === id);

  const handleEditSubmit = (values: ClientFormValues) => {
    if (!client) return;
    updateClient(client.id, values);
    setEditOpen(false);
  };

  // URL <-> Tab sync
  useEffect(() => {
    // Expected paths: /clients/:id, /clients/:id/projects, /clients/:id/invoices, /clients/:id/activity
    const parts = location.pathname.split("/").filter(Boolean);
    const last = parts[parts.length - 1];
    const possible = ["projects", "invoices", "activity"] as const;
    if (id && last === id) {
      // Redirect base detail route to default tab
      navigate(`/clients/${id}/projects`, { replace: true });
      return;
    }
    if (possible.includes(last as any)) {
      setActiveTab(last);
    }
  }, [location.pathname, id, navigate]);

  const onTabChange = (val: string) => {
    setActiveTab(val);
    if (id) navigate(`/clients/${id}/${val}`);
  };

  if (!client) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-2">Client not found</h2>
            <p className="text-muted-foreground mb-4">The client you're looking for doesn't exist.</p>
            <Button onClick={() => navigate("/clients")}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Clients
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="status-active">Active</Badge>;
      case "new":
        return <Badge className="status-pending">New</Badge>;
      case "overdue":
        return <Badge className="status-overdue">Overdue</Badge>;
      default:
        return <Badge className="status-neutral">Inactive</Badge>;
    }
  };

  const initials = client.name
    .split(" ")
    .map(n => n[0])
    .join("")
    .toUpperCase();
  const avgProjectValue = clientProjects.length > 0 ? client.totalRevenue / clientProjects.length : 0;

  return (
    <Layout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => navigate("/clients")}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-display">{client.name}</h1>
              <p className="text-body text-muted-foreground">{client.company}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline">
              <MessageCircle className="mr-2 h-4 w-4" />
              Message
            </Button>
            <Button onClick={() => setEditOpen(true)}>
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </Button>
            <Button variant="destructive" onClick={() => setDeleteOpen(true)}>
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </Button>
          </div>
        </div>

        {/* Client Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Client Info */}
          <Card className="bg-card border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center justify-between">
                Contact Information
                {getStatusBadge(client.status)}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-4">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={client.avatar} alt={client.name} />
                  <AvatarFallback className="bg-primary text-primary-foreground text-lg font-semibold">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-semibold text-foreground">{client.name}</h3>
                  <p className="text-muted-foreground">{client.company}</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center space-x-3 text-sm">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span className="text-foreground">{client.email}</span>
                </div>
                {client.phone && (
                  <div className="flex items-center space-x-3 text-sm">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span className="text-foreground">{client.phone}</span>
                  </div>
                )}
                {client.address && (
                  <div className="flex items-center space-x-3 text-sm">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span className="text-foreground">{client.address}</span>
                  </div>
                )}
                <div className="flex items-center space-x-3 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-foreground">Client since {client.createdAt}</span>
                </div>
                <div className="flex items-center space-x-3 text-sm">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="text-foreground">Last contact: {client.lastContact}</span>
                </div>
              </div>

              {client.tags.length > 0 && (
                <div className="pt-4 border-t border-border">
                  <p className="text-sm font-medium text-foreground mb-2">Tags</p>
                  <div className="flex flex-wrap gap-1">
                    {client.tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-card border-border">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Projects</p>
                    <p className="text-2xl font-bold">{client.projectsCount}</p>
                  </div>
                  <FolderKanban className="h-8 w-8 text-chart-2" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-card border-border">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Revenue</p>
                    <p className="text-2xl font-bold">${client.totalRevenue.toLocaleString()}</p>
                  </div>
                  <DollarSign className="h-8 w-8 text-primary" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-card border-border">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Avg Project Value</p>
                    <p className="text-2xl font-bold">${Math.round(avgProjectValue).toLocaleString()}</p>
                  </div>
                  <DollarSign className="h-8 w-8 text-chart-1" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Client Notes */}
        {client.notes && (
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-base">Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{client.notes}</p>
            </CardContent>
          </Card>
        )}

        {/* Tabs Content */}
        <Tabs value={activeTab} onValueChange={onTabChange}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="projects">Projects ({clientProjects.length})</TabsTrigger>
            <TabsTrigger value="invoices">Invoices ({clientInvoices.length})</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
          </TabsList>

          <TabsContent value="projects" className="space-y-4">
            {clientProjects.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {clientProjects.map((project) => (
                  <ProjectCard 
                    key={project.id} 
                    project={project}
                    onClick={() => navigate(`/projects/${project.id}`)}
                  />
                ))}
              </div>
            ) : (
              <Card className="bg-card border-border">
                <CardContent className="p-12 text-center">
                  <FolderKanban className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No projects yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Create your first project for {client.name}
                  </p>
                  <Button>Create Project</Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="invoices" className="space-y-4">
            {clientInvoices.length > 0 ? (
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="text-base">Invoice History</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {clientInvoices.map((invoice) => (
                      <div key={invoice.id} className="flex items-center justify-between p-3 rounded-lg border border-border">
                        <div>
                          <p className="font-medium">{invoice.invoiceNumber}</p>
                          <p className="text-sm text-muted-foreground">
                            {invoice.project || "General Invoice"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Created: {invoice.createdAt} • Due: {invoice.dueDate}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">${invoice.amount.toLocaleString()}</p>
                          <Badge className={
                            invoice.status === "paid" ? "status-active" :
                            invoice.status === "sent" ? "status-pending" :
                            invoice.status === "overdue" ? "status-overdue" :
                            "status-neutral"
                          }>
                            {invoice.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="bg-card border-border">
                <CardContent className="p-12 text-center">
                  <DollarSign className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No invoices yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Create your first invoice for {client.name}
                  </p>
                  <Button>Create Invoice</Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="activity" className="space-y-4">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-base">Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-start space-x-3 p-3 rounded-lg bg-muted/50">
                    <div className="h-2 w-2 rounded-full bg-chart-2 mt-2"></div>
                    <div>
                      <p className="text-sm font-medium">Project milestone completed</p>
                      <p className="text-xs text-muted-foreground">Mobile App Redesign • 2 days ago</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3 p-3 rounded-lg bg-muted/50">
                    <div className="h-2 w-2 rounded-full bg-chart-1 mt-2"></div>
                    <div>
                      <p className="text-sm font-medium">Invoice sent</p>
                      <p className="text-xs text-muted-foreground">INV-2024-045 • 1 week ago</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3 p-3 rounded-lg bg-muted/50">
                    <div className="h-2 w-2 rounded-full bg-chart-3 mt-2"></div>
                    <div>
                      <p className="text-sm font-medium">Client message received</p>
                      <p className="text-xs text-muted-foreground">"Loving the progress so far!" • 2 weeks ago</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Edit Client Dialog */}
        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Client</DialogTitle>
            </DialogHeader>
            <ClientForm
              defaultValues={{
                name: client.name,
                email: client.email,
                company: client.company,
                phone: client.phone,
                address: client.address,
                status: client.status,
                notes: client.notes,
              }}
              onSubmit={handleEditSubmit}
            />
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
                  if (!client) return;
                  deleteClient(client.id);
                  setDeleteOpen(false);
                  navigate("/clients");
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

export default ClientDetail;