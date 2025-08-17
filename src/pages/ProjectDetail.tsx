import { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { 
  ArrowLeft,
  DollarSign,
  Clock,
  Edit,
  Upload,
  CheckCircle,
  AlertCircle,
  FileText,
  MessageSquare,
  Trash2
} from "lucide-react";
import { useData } from "@/lib/use-data";
import { ContractUploadDialog } from "@/components/projects/ContractUploadDialog";
import { ProjectForm, type ProjectFormValues } from "@/components/projects/ProjectForm";

const ProjectDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState("overview");
  const { projects, clients, contracts, updateProject, deleteProject } = useData();
  const [openContract, setOpenContract] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const project = projects.find(p => p.id === id);
  const client = project ? clients.find(c => c.id === project.clientId) : null;
  const projectContracts = project ? contracts.filter(c => c.projectId === project.id) : [];

  // URL <-> Tab sync
  useEffect(() => {
    // Expected: /projects/:id, /projects/:id/overview, files, timeline, notes, contracts
    const parts = location.pathname.split("/").filter(Boolean);
    const last = parts[parts.length - 1];
    const possible = ["overview", "files", "timeline", "notes", "contracts"] as const;
    if (id && last === id) {
      navigate(`/projects/${id}/overview`, { replace: true });
      return;
    }
    if (possible.includes(last as any)) {
      setActiveTab(last);
    }
  }, [location.pathname, id, navigate]);

  const onTabChange = (val: string) => {
    setActiveTab(val);
    if (id) navigate(`/projects/${id}/${val}`);
  };

  if (!project) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-2">Project not found</h2>
            <p className="text-muted-foreground mb-4">The project you're looking for doesn't exist.</p>
            <Button onClick={() => navigate("/projects")}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Projects
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "brief":
        return <Badge className="status-neutral">Brief</Badge>;
      case "draft":
        return <Badge className="status-active">Draft</Badge>;
      case "revision":
        return <Badge className="status-pending">Revision</Badge>;
      case "approval":
        return <Badge className="status-pending">Approval</Badge>;
      case "done":
        return <Badge className="status-active">Done</Badge>;
      default:
        return <Badge className="status-neutral">Unknown</Badge>;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "text-destructive";
      case "medium":
        return "text-chart-1";
      default:
        return "text-chart-3";
    }
  };

  const daysUntilDeadline = Math.ceil((new Date(project.deadline).getTime() - new Date().getTime()) / (1000 * 3600 * 24));

  return (
    <Layout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => navigate("/projects")}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-display">{project.name}</h1>
              <p className="text-body text-muted-foreground">{project.client}</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline">
              <MessageSquare className="mr-2 h-4 w-4" />
              Message Client
            </Button>
            <Button onClick={() => setEditOpen(true)}>
              <Edit className="mr-2 h-4 w-4" />
              Edit Project
            </Button>
            <Button variant="destructive" onClick={() => setDeleteOpen(true)}>
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </Button>
          </div>
        </div>

        {/* Project Overview Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-muted-foreground">Status</p>
                {getStatusBadge(project.status)}
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Progress</span>
                  <span className="font-medium">{project.progress}%</span>
                </div>
                <Progress value={project.progress} className="h-2" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Budget</p>
                  <p className="text-2xl font-bold">${project.budget.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">
                    Spent: ${project.spent.toLocaleString()}
                  </p>
                </div>
                <DollarSign className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Deadline</p>
                  <p className="text-lg font-bold">{project.deadline}</p>
                  <p className={`text-xs ${daysUntilDeadline < 7 ? 'text-destructive' : 'text-muted-foreground'}`}>
                    {daysUntilDeadline > 0 ? `${daysUntilDeadline} days left` : `${Math.abs(daysUntilDeadline)} days overdue`}
                  </p>
                </div>
                <Clock className={`h-8 w-8 ${daysUntilDeadline < 7 ? 'text-destructive' : 'text-chart-1'}`} />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Priority</p>
                  <p className={`text-lg font-bold capitalize ${getPriorityColor(project.priority)}`}>
                    {project.priority}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Team: {project.teamMembers.join(", ")}
                  </p>
                </div>
                <AlertCircle className={`h-8 w-8 ${getPriorityColor(project.priority)}`} />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Project Details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-base">Project Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium text-foreground mb-1">Client</p>
                <div className="flex items-center space-x-2">
                  <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">
                    {client?.name.split(" ").map(n => n[0]).join("").toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{client?.name}</p>
                    <p className="text-xs text-muted-foreground">{client?.company}</p>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-foreground mb-1">Description</p>
                <p className="text-sm text-muted-foreground">
                  {project.description || "No description provided"}
                </p>
              </div>

              <div>
                <p className="text-sm font-medium text-foreground mb-1">Timeline</p>
                <div className="space-y-1 text-sm text-muted-foreground">
                  <div className="flex justify-between">
                    <span>Start Date:</span>
                    <span>{project.startDate}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Deadline:</span>
                    <span>{project.deadline}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Duration:</span>
                    <span>
                      {Math.ceil((new Date(project.deadline).getTime() - new Date(project.startDate).getTime()) / (1000 * 3600 * 24))} days
                    </span>
                  </div>
                </div>
              </div>

              {project.tags.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-foreground mb-2">Tags</p>
                  <div className="flex flex-wrap gap-1">
                    {project.tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="lg:col-span-2">
            <Tabs value={activeTab} onValueChange={onTabChange}>
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="files">Files</TabsTrigger>
                <TabsTrigger value="timeline">Timeline</TabsTrigger>
                <TabsTrigger value="notes">Notes</TabsTrigger>
                <TabsTrigger value="contracts">Contracts</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-4">
                <Card className="bg-card border-border">
                  <CardHeader>
                    <CardTitle className="text-base">Project Milestones</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center space-x-3">
                      <CheckCircle className="h-5 w-5 text-chart-2" />
                      <div>
                        <p className="text-sm font-medium">Project Brief Approved</p>
                        <p className="text-xs text-muted-foreground">Completed 2 weeks ago</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <CheckCircle className="h-5 w-5 text-chart-2" />
                      <div>
                        <p className="text-sm font-medium">Wireframes Delivered</p>
                        <p className="text-xs text-muted-foreground">Completed 1 week ago</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="h-5 w-5 rounded-full border-2 border-chart-1 bg-chart-1/10"></div>
                      <div>
                        <p className="text-sm font-medium">Design Concepts</p>
                        <p className="text-xs text-muted-foreground">In Progress</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="h-5 w-5 rounded-full border-2 border-muted"></div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Final Delivery</p>
                        <p className="text-xs text-muted-foreground">Pending</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="files" className="space-y-4">
                <Card className="bg-card border-border">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-base">Project Files</CardTitle>
                    <Button size="sm">
                      <Upload className="mr-2 h-4 w-4" />
                      Upload
                    </Button>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-12">
                      <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">No files uploaded</h3>
                      <p className="text-muted-foreground mb-4">
                        Upload project files, assets, and deliverables
                      </p>
                      <Button>
                        <Upload className="mr-2 h-4 w-4" />
                        Upload Files
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="contracts" className="space-y-4">
                <Card className="bg-card border-border">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-base">Contracts</CardTitle>
                    <Button size="sm" onClick={() => setOpenContract(true)}>
                      <Upload className="mr-2 h-4 w-4" />
                      Upload Contract
                    </Button>
                  </CardHeader>
                  <CardContent>
                    {projectContracts.length === 0 ? (
                      <div className="text-center py-10">
                        <FileText className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                        <p className="text-sm text-muted-foreground">No contracts uploaded yet</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {projectContracts.map((c) => (
                          <div key={c.id} className="flex items-center justify-between p-3 border rounded-md">
                            <div>
                              <p className="font-medium">{c.title}</p>
                              <p className="text-xs text-muted-foreground">Uploaded {new Date(c.uploadedAt).toLocaleString()} • {c.fileType}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge className={c.status === "signed" ? "status-active" : c.status === "expired" ? "status-overdue" : "status-pending"}>{c.status}</Badge>
                              <a href={c.url} download target="_blank" rel="noreferrer">
                                <Button variant="outline" size="sm">Download PDF</Button>
                              </a>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
                <ContractUploadDialog projectId={project.id} open={openContract} onOpenChange={setOpenContract} />
              </TabsContent>

              <TabsContent value="timeline" className="space-y-4">
                <Card className="bg-card border-border">
                  <CardHeader>
                    <CardTitle className="text-base">Project Timeline</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="border-l-2 border-chart-2 pl-4 pb-4">
                      <div className="relative">
                        <div className="absolute -left-6 top-0 h-3 w-3 rounded-full bg-chart-2 border-2 border-background"></div>
                        <p className="text-sm font-medium">Project started</p>
                        <p className="text-xs text-muted-foreground">{project.startDate}</p>
                      </div>
                    </div>
                    <div className="border-l-2 border-chart-1 pl-4 pb-4">
                      <div className="relative">
                        <div className="absolute -left-6 top-0 h-3 w-3 rounded-full bg-chart-1 border-2 border-background"></div>
                        <p className="text-sm font-medium">Design phase in progress</p>
                        <p className="text-xs text-muted-foreground">Current milestone</p>
                      </div>
                    </div>
                    <div className="border-l-2 border-muted pl-4">
                      <div className="relative">
                        <div className="absolute -left-6 top-0 h-3 w-3 rounded-full bg-muted border-2 border-background"></div>
                        <p className="text-sm font-medium text-muted-foreground">Project deadline</p>
                        <p className="text-xs text-muted-foreground">{project.deadline}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="notes" className="space-y-4">
                <Card className="bg-card border-border">
                  <CardHeader>
                    <CardTitle className="text-base">Project Notes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-12">
                      <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">No notes yet</h3>
                      <p className="text-muted-foreground mb-4">
                        Add notes, feedback, and important information about this project
                      </p>
                      <Button>Add Note</Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
      {/* Edit Project Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Edit Project</DialogTitle>
          </DialogHeader>
          <ProjectForm
            defaultValues={{
              name: project.name,
              clientId: project.clientId,
              status: project.status,
              budget: project.budget,
              spent: project.spent,
              deadline: project.deadline,
              startDate: project.startDate,
              progress: project.progress,
              priority: project.priority,
              description: project.description,
            }}
            onSubmit={(values: ProjectFormValues) => {
              updateProject(project.id, {
                name: values.name,
                description: values.description ?? project.description,
                clientId: values.clientId,
                client: clients.find((c) => c.id === values.clientId)?.name ?? project.client,
                status: values.status,
                budget: values.budget,
                spent: values.spent ?? project.spent,
                deadline: values.deadline,
                startDate: values.startDate,
                progress: values.progress ?? project.progress,
                priority: values.priority ?? project.priority,
              });
              setEditOpen(false);
            }}
          />
        </DialogContent>
      </Dialog>

      {/* Delete Project Confirmation */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete project?</AlertDialogTitle>
          </AlertDialogHeader>
          <p className="text-sm text-muted-foreground">This will unlink invoices and decrement the client's project count.</p>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                deleteProject(project.id);
                setDeleteOpen(false);
                navigate("/projects");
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

export default ProjectDetail;