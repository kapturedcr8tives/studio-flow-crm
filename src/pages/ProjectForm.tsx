import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useData } from "@/lib/use-data";

export default function ProjectForm() {
  const nav = useNavigate();
  const { addProject, clients } = useData();
  const [name, setName] = useState("");
  const [clientId, setClientId] = useState("");
  const [deadline, setDeadline] = useState("");
  const [deliverables, setDeliverables] = useState("");

  const onSave = () => {
    const chosenClientId = clientId || clients[0]?.id || "";
    addProject({
      name: name || "Untitled Project",
      description: deliverables,
      clientId: chosenClientId,
      client: clients.find(c => c.id === chosenClientId)?.name || "",
      status: "draft",
      budget: 0,
      spent: 0,
      deadline: deadline || new Date().toISOString().slice(0,10),
      startDate: new Date().toISOString().slice(0,10),
      progress: 0,
      priority: "medium",
      tags: [],
      teamMembers: [],
    });
    // Navigate back to list after save
    nav("/projects");
  };

  return (
    <Layout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-display">Project</h1>
            <p className="text-body text-muted-foreground mt-1">Create or edit a project</p>
          </div>
          <Button variant="outline" onClick={() => nav("/projects")}>Back to Projects</Button>
        </div>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>Project Details</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="project-name" className="text-sm text-muted-foreground">Project Name</label>
              <input id="project-name" className="w-full border rounded px-3 py-2 bg-background" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <label htmlFor="project-client" className="text-sm text-muted-foreground">Client</label>
              <select id="project-client" className="w-full border rounded px-3 py-2 bg-background" value={clientId} onChange={(e) => setClientId(e.target.value)}>
                <option value="">Select client</option>
                {clients.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="project-deadline" className="text-sm text-muted-foreground">Deadline</label>
              <input id="project-deadline" type="date" className="w-full border rounded px-3 py-2 bg-background" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="project-deliverables" className="text-sm text-muted-foreground">Deliverables</label>
              <textarea id="project-deliverables" className="w-full border rounded px-3 py-2 bg-background" rows={4} value={deliverables} onChange={(e) => setDeliverables(e.target.value)} />
            </div>
            <div className="md:col-span-2 flex gap-2">
              <Button onClick={onSave}>Save</Button>
              <Button variant="outline" onClick={() => nav(-1)}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
