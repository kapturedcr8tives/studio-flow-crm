import { Layout } from "@/components/layout/Layout";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { UpcomingDeadlines } from "@/components/dashboard/UpcomingDeadlines";
import { PipelineOverview } from "@/components/dashboard/PipelineOverview";
import { ClientCard } from "@/components/clients/ClientCard";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { 
  FolderKanban, 
  Receipt, 
  DollarSign, 
  Users,
  Plus
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// Mock data
const mockClients = [
  {
    id: "1",
    name: "John Smith",
    email: "john@kwikbet.com",
    company: "KwikBet Gaming Co.",
    phone: "+254 712 345 678",
    projectsCount: 3,
    totalRevenue: 12500,
    status: "active" as const,
    tags: ["High Priority", "Gaming", "Mobile"]
  },
  {
    id: "2",
    name: "Sarah Tech",
    email: "sarah@techstart.com",
    company: "TechStart",
    projectsCount: 1,
    totalRevenue: 3200,
    status: "new" as const,
    tags: ["Startup", "Branding"]
  },
  {
    id: "3",
    name: "Mike Brown",
    email: "mike@localcafe.com",
    company: "Local Cafe",
    projectsCount: 2,
    totalRevenue: 1800,
    status: "overdue" as const,
    tags: ["Restaurant", "Print"]
  }
];

const mockProjects = [
  {
    id: "1",
    name: "Mobile App Redesign",
    client: "KwikBet Gaming",
    status: "draft" as const,
    budget: 5000,
    deadline: "Dec 25",
    progress: 80,
    priority: "high" as const
  },
  {
    id: "2",
    name: "Brand Guidelines",
    client: "TechStart",
    status: "revision" as const,
    budget: 3000,
    deadline: "Jan 15",
    progress: 60,
    priority: "medium" as const
  },
  {
    id: "3",
    name: "Logo Rebrand",
    client: "TechStart",
    status: "brief" as const,
    budget: 2000,
    deadline: "Dec 20",
    progress: 25,
    priority: "medium" as const
  }
];

const Index = () => {
  return (
    <Layout>
      <div className="space-y-6 animate-fade-in">
        {/* Welcome Section */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-display">Good morning, Sarah! ☀️</h1>
            <p className="text-body text-muted-foreground mt-1">
              Here's what's happening with your studio today
            </p>
          </div>
          <Button className="bg-primary text-primary-foreground">
            <Plus className="mr-2 h-4 w-4" />
            New Project
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Active Projects"
            value={12}
            change="+2 from last month"
            icon={FolderKanban}
            color="chart-2"
          />
          <StatsCard
            title="Pending Invoices"
            value={3}
            change="$8,450 outstanding"
            icon={Receipt}
            color="chart-1"
          />
          <StatsCard
            title="Revenue This Month"
            value="$12,500"
            change="+18% from last month"
            icon={DollarSign}
            color="chart-2"
          />
          <StatsCard
            title="Total Clients"
            value={28}
            change="+3 new this month"
            icon={Users}
            color="chart-3"
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Pipeline Overview */}
            <PipelineOverview />
            
            {/* Recent Projects */}
            <Card className="bg-card border-border">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base font-medium">Recent Projects</CardTitle>
                <Button variant="ghost" size="sm">View All</Button>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {mockProjects.slice(0, 4).map((project) => (
                    <ProjectCard key={project.id} project={project} />
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Clients */}
            <Card className="bg-card border-border">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base font-medium">Recent Clients</CardTitle>
                <Button variant="ghost" size="sm">View All</Button>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {mockClients.slice(0, 2).map((client) => (
                    <ClientCard key={client.id} client={client} />
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            <RecentActivity />
            <UpcomingDeadlines />
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Index;
