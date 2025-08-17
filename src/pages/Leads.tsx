import { useEffect, useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, LeadDTO, LeadScoreDTO, LeadWeights } from "@/lib/api";
import { io as socketIO } from "socket.io-client";

function useLeads() {
  return useQuery({
    queryKey: ["leads"],
    queryFn: () => api.listLeads(),
  });
}

function useLeadScore(leadId: string) {
  return useQuery({
    queryKey: ["lead-score", leadId],
    queryFn: () => api.getLeadScore(leadId),
  });
}

export default function Leads() {
  const qc = useQueryClient();
  const { data: leads, isLoading, error } = useLeads();

  // Filters
  const [status, setStatus] = useState<string>("");
  const [owner, setOwner] = useState<string>("");
  const [bandFilter, setBandFilter] = useState<string>("");

  // Weights JSON (optional)
  const [weightsText, setWeightsText] = useState<string>("");
  const [weights, setWeights] = useState<LeadWeights | undefined>(undefined);
  const [weightsParseErr, setWeightsParseErr] = useState<string>("");
  useEffect(() => {
    if (!weightsText.trim()) { setWeights(undefined); setWeightsParseErr(""); return; }
    try {
      const obj = JSON.parse(weightsText);
      setWeights(obj as LeadWeights);
      setWeightsParseErr("");
    } catch (e) {
      setWeights(undefined);
      setWeightsParseErr("Invalid JSON");
    }
  }, [weightsText]);

  // Batch recompute
  // Batch progress UI
  const [batchInfo, setBatchInfo] = useState<{ batchId: string; processed: number; total: number } | null>(null);

  const batch = useMutation({
    mutationFn: () => api.batchScoreLeads({ status: status || undefined, owner_id: owner || undefined, weights }),
    onSuccess: (res) => {
      const id = (res as any)?.batchId;
      if (id) setBatchInfo({ batchId: id, processed: 0, total: 0 });
    }
  });

  const scoreLead = useMutation({
    mutationFn: (id: string) => api.scoreLead(id, weights),
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: ["lead-score", id] });
    },
  });

  // Websocket: listen for score updates and refresh that lead's score
  const socket = useMemo(() => {
    try {
      const host = window.location.hostname;
      const port = 3001; // server port
      return socketIO(`http://${host}:${port}`, { transports: ["websocket"], withCredentials: true });
    } catch {
      return null;
    }
  }, []);
  useEffect(() => {
    if (!socket) return;
    const handler = (evt: { leadId: string }) => {
      qc.invalidateQueries({ queryKey: ["lead-score", evt.leadId] });
    };
    socket.on("lead.score.updated", handler);

    // Batch events
    const onBatchStarted = (evt: { batchId: string; total: number }) => {
      setBatchInfo({ batchId: evt.batchId, processed: 0, total: evt.total });
    };
    const onBatchProgress = (evt: { batchId: string; processed: number; total: number }) => {
      setBatchInfo((prev) => prev && prev.batchId === evt.batchId ? { ...evt } : prev);
      if (evt.processed >= evt.total) {
        // auto-clear after short delay
        setTimeout(() => setBatchInfo(null), 1500);
      }
    };
    socket.on("lead.score.batch.started", onBatchStarted);
    socket.on("lead.score.progress", onBatchProgress);
    return () => {
      socket.off("lead.score.updated", handler);
      socket.off("lead.score.batch.started", onBatchStarted);
      socket.off("lead.score.progress", onBatchProgress);
      socket.close();
    };
  }, [socket, qc]);

  const filtered = (leads || []).filter((l) => {
    const statusOk = !status || l.status === status;
    const ownerOk = !owner || l.owner_id === owner;
    if (!bandFilter) return statusOk && ownerOk;
    return statusOk && ownerOk; // band is derived from score; we filter client-side per row
  });

  if (isLoading) return <div className="p-6">Loading leads…</div>;
  if (error) return <div className="p-6 text-red-600">Failed to load leads</div>;

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Leads</h1>
        <div className="flex items-center gap-2">
          <select className="border rounded px-2 py-1 text-sm" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All status</option>
            <option value="new">New</option>
            <option value="open">Open</option>
            <option value="qualified">Qualified</option>
            <option value="unqualified">Unqualified</option>
          </select>
          <input className="border rounded px-2 py-1 text-sm" placeholder="Owner ID" value={owner} onChange={(e) => setOwner(e.target.value)} />
          <select className="border rounded px-2 py-1 text-sm" value={bandFilter} onChange={(e) => setBandFilter(e.target.value)}>
            <option value="">Band: any</option>
            <option value="hot">Hot</option>
            <option value="warm">Warm</option>
            <option value="cold">Cold</option>
          </select>
          <button onClick={() => batch.mutate()} className="px-3 py-1 rounded bg-indigo-600 text-white text-xs hover:opacity-90 disabled:opacity-50" disabled={batch.isPending}>
            {batch.isPending ? "Recomputing…" : "Recompute Batch"}
          </button>
        </div>
      </div>

      {/* Weights controls */}
      <div className="grid md:grid-cols-3 gap-3">
        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-gray-600 mb-1">Weights JSON (optional)</label>
          <textarea
            className="w-full border rounded p-2 text-xs font-mono h-24"
            placeholder='{"status":{"qualified":30},"interactions":{"max":25}}'
            value={weightsText}
            onChange={(e) => setWeightsText(e.target.value)}
          />
          {weightsParseErr && <div className="text-[11px] text-red-600 mt-1">{weightsParseErr}</div>}
          {!weightsParseErr && weights && <div className="text-[11px] text-emerald-700 mt-1">Weights valid</div>}
        </div>
        <div className="flex flex-col gap-2">
          <button
            onClick={async () => {
              try {
                const res = await api.suggestWeights({ goal: "maximize enterprise meetings" });
                setWeightsText(JSON.stringify(res.weights, null, 2));
              } catch (e) {
                alert("AI suggestion failed");
              }
            }}
            className="px-3 py-1 rounded border text-xs"
          >
            Suggest Weights (AI)
          </button>
          <button onClick={() => setWeightsText("")} className="px-3 py-1 rounded border text-xs">Clear Weights</button>
          {batchInfo && (
            <div className="mt-2">
              <div className="text-[11px] text-gray-600">Batch {batchInfo.batchId.slice(0, 8)} progress</div>
              <div className="w-full h-2 bg-gray-200 rounded overflow-hidden">
                <div className="h-2 bg-indigo-600" style={{ width: batchInfo.total > 0 ? `${Math.min(100, Math.round((batchInfo.processed / batchInfo.total) * 100))}%` : '0%' }} />
              </div>
              <div className="text-[11px] text-gray-600 mt-1">{batchInfo.processed} / {batchInfo.total || '…'}</div>
            </div>
          )}
        </div>
      </div>

      <CreateLeadForm onCreated={() => qc.invalidateQueries({ queryKey: ["leads"] })} />

      <div className="overflow-auto border rounded">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Company</th>
              <th className="p-3">Source</th>
              <th className="p-3">Status</th>
              <th className="p-3">Score</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((l: LeadDTO) => (
              <LeadRow key={l.id} lead={l} onScore={() => scoreLead.mutate(l.id)} onUpdated={() => qc.invalidateQueries({ queryKey: ["leads"] })} bandFilter={bandFilter} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function LeadRow({ lead, onScore, onUpdated, bandFilter }: { lead: LeadDTO; onScore: () => void; onUpdated: () => void; bandFilter: string }) {
  const { data: score } = useLeadScore(lead.id);
  const name = [lead.first_name, lead.last_name].filter(Boolean).join(" ") || lead.email || "—";
  if (bandFilter && score && score.band !== bandFilter) return null;
  return (
    <tr className="border-t">
      <td className="p-3">{name}</td>
      <td className="p-3">{lead.company || "—"}</td>
      <td className="p-3">{lead.source || "—"}</td>
      <td className="p-3">{lead.status}</td>
      <td className="p-3">
        {score ? <ScoreBadge s={score} /> : <span className="text-gray-400">n/a</span>}
      </td>
      <td className="p-3">
        <div className="flex items-center gap-2">
          <button onClick={onScore} className="px-3 py-1 rounded bg-black text-white text-xs hover:opacity-90">Score</button>
          <EditLead lead={lead} onSaved={onUpdated} />
        </div>
      </td>
    </tr>
  );
}

function ScoreBadge({ s }: { s: LeadScoreDTO }) {
  const color = s.band === "hot" ? "bg-red-100 text-red-700" : s.band === "warm" ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-700";
  return (
    <span title={s.explain || ""} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded ${color}`}>
      <strong>{s.score}</strong>
      <span className="uppercase text-[10px] tracking-wide">{s.band}</span>
    </span>
  );
}

function CreateLeadForm({ onCreated }: { onCreated: () => void }) {
  const [form, setForm] = useState<Partial<LeadDTO>>({ status: "new" } as any);
  const create = useMutation({
    mutationFn: (payload: Partial<LeadDTO>) => api.createLead(payload),
    onSuccess: () => onCreated(),
  });
  return (
    <form
      className="grid grid-cols-2 md:grid-cols-4 gap-2 p-3 border rounded"
      onSubmit={(e) => { e.preventDefault(); create.mutate(form); }}
    >
      <input className="border rounded px-2 py-1 text-sm" placeholder="First name" value={form.first_name || ""} onChange={(e) => setForm({ ...form, first_name: e.target.value })} />
      <input className="border rounded px-2 py-1 text-sm" placeholder="Last name" value={form.last_name || ""} onChange={(e) => setForm({ ...form, last_name: e.target.value })} />
      <input className="border rounded px-2 py-1 text-sm" placeholder="Email" value={form.email || ""} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <input className="border rounded px-2 py-1 text-sm" placeholder="Company" value={form.company || ""} onChange={(e) => setForm({ ...form, company: e.target.value })} />
      <input className="border rounded px-2 py-1 text-sm" placeholder="Source" value={form.source || ""} onChange={(e) => setForm({ ...form, source: e.target.value })} />
      <select className="border rounded px-2 py-1 text-sm" value={form.company_size || ""} onChange={(e) => setForm({ ...form, company_size: e.target.value })}>
        <option value="">Company size</option>
        <option value="smb">SMB</option>
        <option value="mid-market">Mid-market</option>
        <option value="enterprise">Enterprise</option>
      </select>
      <select className="border rounded px-2 py-1 text-sm" value={form.status || "new"} onChange={(e) => setForm({ ...form, status: e.target.value as any })}>
        <option value="new">New</option>
        <option value="open">Open</option>
        <option value="qualified">Qualified</option>
        <option value="unqualified">Unqualified</option>
      </select>
      <button type="submit" className="px-3 py-1 rounded bg-emerald-600 text-white text-xs hover:opacity-90 disabled:opacity-50" disabled={create.isPending}>
        {create.isPending ? "Creating…" : "Create lead"}
      </button>
    </form>
  );
}

function EditLead({ lead, onSaved }: { lead: LeadDTO; onSaved: () => void }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Partial<LeadDTO>>({ ...lead });
  const save = useMutation({
    mutationFn: (payload: Partial<LeadDTO>) => api.updateLead(lead.id, payload),
    onSuccess: () => { onSaved(); setOpen(false); },
  });
  if (!open) return <button onClick={() => setOpen(true)} className="px-3 py-1 rounded border text-xs">Edit</button>;
  return (
    <div className="p-3 border rounded bg-white shadow">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        <input className="border rounded px-2 py-1 text-sm" placeholder="First name" value={form.first_name || ""} onChange={(e) => setForm({ ...form, first_name: e.target.value })} />
        <input className="border rounded px-2 py-1 text-sm" placeholder="Last name" value={form.last_name || ""} onChange={(e) => setForm({ ...form, last_name: e.target.value })} />
        <input className="border rounded px-2 py-1 text-sm" placeholder="Email" value={form.email || ""} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input className="border rounded px-2 py-1 text-sm" placeholder="Company" value={form.company || ""} onChange={(e) => setForm({ ...form, company: e.target.value })} />
        <input className="border rounded px-2 py-1 text-sm" placeholder="Source" value={form.source || ""} onChange={(e) => setForm({ ...form, source: e.target.value })} />
        <select className="border rounded px-2 py-1 text-sm" value={form.company_size || ""} onChange={(e) => setForm({ ...form, company_size: e.target.value })}>
          <option value="">Company size</option>
          <option value="smb">SMB</option>
          <option value="mid-market">Mid-market</option>
          <option value="enterprise">Enterprise</option>
        </select>
        <select className="border rounded px-2 py-1 text-sm" value={form.status || "new"} onChange={(e) => setForm({ ...form, status: e.target.value as any })}>
          <option value="new">New</option>
          <option value="open">Open</option>
          <option value="qualified">Qualified</option>
          <option value="unqualified">Unqualified</option>
        </select>
      </div>
      <div className="flex items-center gap-2 mt-2">
        <button onClick={() => save.mutate(form)} className="px-3 py-1 rounded bg-blue-600 text-white text-xs disabled:opacity-50" disabled={save.isPending}>{save.isPending ? "Saving…" : "Save"}</button>
        <button onClick={() => setOpen(false)} className="px-3 py-1 rounded border text-xs">Cancel</button>
      </div>
    </div>
  );
}
