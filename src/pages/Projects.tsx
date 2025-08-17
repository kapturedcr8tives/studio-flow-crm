import { useEffect, useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { ProjectCard } from "@/components/projects/ProjectCard";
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
import { Tabs } from "@/components/ui/tabs";
import { 
  Search, 
  Plus, 
  Grid3X3,
  Columns3,
  FolderKanban,
  DollarSign,
  Clock,
  TrendingUp
} from "lucide-react";
import { Project } from "@/types";
import { useNavigate, useLocation } from "react-router-dom";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { ProjectForm, type ProjectFormValues } from "@/components/projects/ProjectForm";
import { useData } from "@/lib/use-data";
import { toast } from "@/hooks/use-toast";

const Projects = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { projects, addProject, clients, updateProject, deleteProject } = useData();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [clientFilter, setClientFilter] = useState("all");
  const [viewMode, setViewMode] = useState<"kanban" | "grid">("kanban");
  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const filteredProjects = projects.filter(project => {
    const matchesSearch = project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         project.client.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || project.status === statusFilter;
    const matchesClient = clientFilter === "all" || project.client === clientFilter;
    return matchesSearch && matchesStatus && matchesClient;
  });

  const uniqueClients = Array.from(new Set(projects.map(p => p.client)));
  
  const projectsByStatus = {
    brief: filteredProjects.filter(p => p.status === "brief"),
    draft: filteredProjects.filter(p => p.status === "draft"),
    revision: filteredProjects.filter(p => p.status === "revision"),
    approval: filteredProjects.filter(p => p.status === "approval"),
    done: filteredProjects.filter(p => p.status === "done"),
  };

  const totalValue = projects.reduce((sum, project) => sum + project.budget, 0);
  const activeProjects = projects.filter(project => project.status !== "done").length;
  const avgProgress = projects.length ? projects.reduce((sum, project) => sum + project.progress, 0) / projects.length : 0;

  const handleProjectClick = (project: Project) => {
    navigate(`/projects/${project.id}`);
  };

  const handleCreate = (values: ProjectFormValues) => {
    const clientName = clients.find((c) => c.id === values.clientId)?.name ?? "";
    addProject({
      name: values.name,
      description: values.description ?? "",
      clientId: values.clientId,
      client: clientName,
      status: values.status,
      budget: values.budget,
      spent: values.spent ?? 0,
      deadline: values.deadline,
      startDate: values.startDate,
      progress: values.progress ?? 0,
      priority: values.priority,
      tags: [],
      teamMembers: [],
    });
    setOpen(false);
    toast({
      title: "Project created",
      description: `${values.name} has been added.`,
    });
  };

  const openEdit = (project: Project) => {
    setSelectedProject(project);
    setEditOpen(true);
  };

  const openDelete = (project: Project) => {
    setSelectedProject(project);
    setDeleteOpen(true);
  };

  const handleEdit = (values: ProjectFormValues) => {
    if (!selectedProject) return;
    const clientName = clients.find((c) => c.id === values.clientId)?.name ?? selectedProject.client;
    updateProject(selectedProject.id, {
      name: values.name,
      description: values.description ?? "",
      clientId: values.clientId,
      client: clientName,
      status: values.status,
      budget: values.budget,
      spent: values.spent ?? selectedProject.spent,
      deadline: values.deadline,
      startDate: values.startDate,
      progress: values.progress ?? selectedProject.progress,
      priority: values.priority,
    });
    setEditOpen(false);
    setSelectedProject(null);
    toast({
      title: "Project updated",
      description: `${values.name} has been updated.`,
    });
  };

  // Drag & Drop handlers for Kanban status changes
  const onDragStart = (e: React.DragEvent<HTMLDivElement>, projectId: string) => {
    e.dataTransfer.setData("text/plain", projectId);
  };

  const onDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>, status: Project["status"]) => {
    e.preventDefault();
    const projectId = e.dataTransfer.getData("text/plain");
    if (projectId) {
      updateProject(projectId, { status });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "brief": return "bg-chart-3";
      case "draft": return "bg-chart-2";
      case "revision": return "bg-chart-1";
      case "approval": return "bg-primary";
      case "done": return "bg-chart-2";
      default: return "bg-muted";
    }
  };

  // Open create dialog when navigated with ?new=1 and then clean URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get("new") === "1" && !open) {
      setOpen(true);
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
            <h1 className="text-display">Projects</h1>
            <p className="text-body text-muted-foreground mt-1">
              Track and manage your design projects
            </p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            {!open && (
              <Button className="bg-primary text-primary-foreground" onClick={() => setOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                New Project
              </Button>
            )}
            <DialogContent className="max-w-xl">
              <DialogHeader>
                <DialogTitle>New Project</DialogTitle>
              </DialogHeader>
              <ProjectForm onSubmit={handleCreate} />
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Active Projects</p>
                  <p className="text-2xl font-bold">{activeProjects}</p>
                </div>
                <FolderKanban className="h-8 w-8 text-chart-2" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Value</p>
                  <p className="text-2xl font-bold">${totalValue.toLocaleString()}</p>
                </div>
                <DollarSign className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Avg Progress</p>
                  <p className="text-2xl font-bold">{Math.round(avgProgress)}%</p>
                </div>
                <TrendingUp className="h-8 w-8 text-chart-1" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Due This Week</p>
                  <p className="text-2xl font-bold">3</p>
                </div>
                <Clock className="h-8 w-8 text-destructive" />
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
                placeholder="Search projects..."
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
                <SelectItem value="brief">Brief</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="revision">Revision</SelectItem>
                <SelectItem value="approval">Approval</SelectItem>
                <SelectItem value="done">Done</SelectItem>
              </SelectContent>
            </Select>
            <Select value={clientFilter} onValueChange={setClientFilter}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Client" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Clients</SelectItem>
                {uniqueClients.map(client => (
                  <SelectItem key={client} value={client}>{client}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={viewMode === "kanban" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("kanban")}
            >
              <Columns3 className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "grid" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("grid")}
            >
              <Grid3X3 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* View Toggle */}
        <Tabs value={viewMode} onValueChange={(value) => setViewMode(value as "kanban" | "grid")}>
          {viewMode === "kanban" ? (
            <div className="space-y-4">
              {/* Pipeline Stats */}
              <div className="grid grid-cols-5 gap-4 mb-6">
                {Object.entries(projectsByStatus).map(([status, projects]) => (
                  <div key={status} className="text-center">
                    <div className={`h-2 w-full rounded-full ${getStatusColor(status)} mb-2`}></div>
                    <div className="text-xl font-bold">{projects.length}</div>
                    <div className="text-sm text-muted-foreground capitalize">{status}</div>
                  </div>
                ))}
              </div>

              {/* Kanban Board */}
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 overflow-x-auto">
                {Object.entries(projectsByStatus).map(([status, projects]) => (
                  <Card
                    key={status}
                    className="bg-card border-border min-h-[500px]"
                    onDragOver={onDragOver}
                    onDrop={(e) => onDrop(e, status as Project["status"])}
                  >
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-medium flex items-center justify-between">
                        <span className="capitalize">{status}</span>
                        <Badge variant="secondary" className="text-xs">
                          {projects.length}
                        </Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {projects.map((project) => (
                        <div
                          key={project.id}
                          draggable
                          onDragStart={(e) => onDragStart(e, project.id)}
                        >
                          <ProjectCard
                            project={project}
                            onClick={() => handleProjectClick(project)}
                            onEdit={() => openEdit(project)}
                            onDelete={() => openDelete(project)}
                          />
                        </div>
                      ))}
                      {projects.length === 0 && (
                        <div className="text-center py-8 text-muted-foreground">
                          <FolderKanban className="h-8 w-8 mx-auto mb-2 opacity-50" />
                          <p className="text-sm">No projects</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjects.map((project) => (
                <ProjectCard 
                  key={project.id} 
                  project={project}
                  onClick={() => handleProjectClick(project)}
                  onEdit={() => openEdit(project)}
                  onDelete={() => openDelete(project)}
                />
              ))}
            </div>
          )}
        </Tabs>

        {/* Pipeline Summary */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-base">Pipeline Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total Active Projects</p>
                <p className="text-2xl font-bold">{activeProjects}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total Project Value</p>
                <p className="text-2xl font-bold">${totalValue.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Average Progress</p>
                <p className="text-2xl font-bold">{Math.round(avgProgress)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Edit Project Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Edit Project</DialogTitle>
          </DialogHeader>
          {selectedProject && (
            <ProjectForm
              defaultValues={{
                name: selectedProject.name,
                clientId: (clients.find(c => c.name === selectedProject.client)?.id) || "",
                status: selectedProject.status,
                budget: selectedProject.budget,
                spent: selectedProject.spent ?? 0,
                deadline: selectedProject.deadline,
                startDate: selectedProject.startDate ?? "",
                progress: selectedProject.progress,
                priority: selectedProject.priority ?? "medium",
                description: selectedProject.description ?? "",
              }}
              onSubmit={handleEdit}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Project Confirmation */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete project?</AlertDialogTitle>
          </AlertDialogHeader>
          <p className="text-sm text-muted-foreground">This action cannot be undone.</p>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (!selectedProject) return;
                deleteProject(selectedProject.id);
                setDeleteOpen(false);
                setSelectedProject(null);
                toast({
                  title: "Project deleted",
                  description: "The project has been removed.",
                });
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Layout>
  );
};

export default Projects;