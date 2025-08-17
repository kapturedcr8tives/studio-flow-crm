import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FolderOpen, Upload, Image } from "lucide-react";
import { useData } from "@/lib/use-data";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { uploadToBucket } from "@/integrations/supabase/storage";

const Assets = () => {
  const { assets, addAsset } = useData();
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewIdx, setPreviewIdx] = useState<number | null>(null);

  const onUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setSubmitting(true);
    try {
      const { publicUrl } = await uploadToBucket("assets", file, "uploads");
      addAsset({
        filename: title || file.name,
        fileType: file.type || "application/octet-stream",
        fileSize: file.size,
        url: publicUrl,
        thumbnail: undefined,
        projectId: undefined,
        clientId: undefined,
        tags: [],
        uploadedBy: "You",
        folder: "root",
      });
      setOpen(false);
      setFile(null);
      setTitle("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-display">Assets</h1>
            <p className="text-body text-muted-foreground mt-1">
              Manage your design assets and files
            </p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <Button onClick={() => setOpen(true)}>
              <Upload className="mr-2 h-4 w-4" />
              Upload Files
            </Button>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Upload Asset</DialogTitle>
              </DialogHeader>
              <form onSubmit={onUpload} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Title</Label>
                  <Input id="title" placeholder="e.g., hero.png" value={title} onChange={(e) => setTitle(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="file">File</Label>
                  <Input id="file" type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} />
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                  <Button type="submit" disabled={!file || submitting}>{submitting ? "Uploading..." : "Upload"}</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Assets</p>
                  <p className="text-2xl font-bold">{assets.length}</p>
                </div>
                <FolderOpen className="h-8 w-8 text-chart-2" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Storage Used</p>
                  <p className="text-2xl font-bold">156MB</p>
                </div>
                <Image className="h-8 w-8 text-chart-1" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Recent Uploads</p>
                  <p className="text-2xl font-bold">{Math.min(5, assets.length)}</p>
                </div>
                <Upload className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Recent Files</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {assets.map((asset, idx) => (
                <button
                  type="button"
                  key={asset.id}
                  className="text-left p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors focus:outline-none focus:ring-2 focus:ring-ring"
                  onClick={() => { setPreviewIdx(idx); setPreviewOpen(true); }}
                >
                  <div className="aspect-square bg-muted rounded-lg mb-3 flex items-center justify-center">
                    <Image className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <p className="font-medium text-sm truncate">{asset.filename}</p>
                  <p className="text-xs text-muted-foreground">{(asset.fileSize / 1000).toFixed(0)}KB</p>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Preview Dialog */}
        <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
          <DialogContent className="sm:max-w-xl">
            <DialogHeader>
              <DialogTitle>Preview</DialogTitle>
            </DialogHeader>
            {previewIdx !== null && assets[previewIdx] && (
              <div className="space-y-3">
                <div className="w-full rounded-md overflow-hidden bg-muted">
                  {/* Attempt to render image if it's an image type */}
                  {assets[previewIdx].fileType?.startsWith("image/") ? (
                    <img
                      src={assets[previewIdx].url}
                      alt={assets[previewIdx].filename}
                      className="w-full h-auto"
                    />
                  ) : (
                    <div className="aspect-video flex items-center justify-center text-muted-foreground">
                      <Image className="h-10 w-10" />
                    </div>
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium">{assets[previewIdx].filename}</p>
                  <p className="text-xs text-muted-foreground">
                    {(assets[previewIdx].fileSize / 1000).toFixed(0)}KB · {assets[previewIdx].fileType || "file"}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button asChild variant="outline">
                    <a href={assets[previewIdx].url} target="_blank" rel="noreferrer">Open in new tab</a>
                  </Button>
                  <Button onClick={() => setPreviewOpen(false)}>Close</Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
};

export default Assets;