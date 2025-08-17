import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Building2, DollarSign, FolderKanban, Phone, Mail } from "lucide-react";

interface Client {
  id: string;
  name: string;
  email: string;
  company: string;
  phone?: string;
  avatar?: string;
  projectsCount: number;
  totalRevenue: number;
  status: "active" | "new" | "overdue" | "inactive";
  tags: string[];
}

interface ClientCardProps {
  client: Client;
  onClick?: () => void;
}

export function ClientCard({ client, onClick }: ClientCardProps) {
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

  return (
    <Card 
      className="card-interactive hover:border-primary/20 cursor-pointer" 
      onClick={onClick}
    >
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <Avatar className="h-12 w-12">
              <AvatarImage src={client.avatar} alt={client.name} />
              <AvatarFallback className="bg-primary text-primary-foreground font-medium">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="text-base font-semibold text-foreground">{client.name}</h3>
              <p className="text-sm text-muted-foreground flex items-center">
                <Building2 className="mr-1 h-3 w-3" />
                {client.company}
              </p>
            </div>
          </div>
          {getStatusBadge(client.status)}
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex items-center text-sm text-muted-foreground">
            <Mail className="mr-2 h-3 w-3" />
            {client.email}
          </div>
          {client.phone && (
            <div className="flex items-center text-sm text-muted-foreground">
              <Phone className="mr-2 h-3 w-3" />
              {client.phone}
            </div>
          )}
        </div>

        <div className="flex justify-between items-center text-sm mb-4">
          <div className="flex items-center text-muted-foreground">
            <FolderKanban className="mr-1 h-3 w-3" />
            {client.projectsCount} projects
          </div>
          <div className="flex items-center font-semibold text-foreground">
            <DollarSign className="mr-1 h-3 w-3" />
            {client.totalRevenue.toLocaleString()}
          </div>
        </div>

        {client.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {client.tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
            {client.tags.length > 3 && (
              <Badge variant="secondary" className="text-xs">
                +{client.tags.length - 3}
              </Badge>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}