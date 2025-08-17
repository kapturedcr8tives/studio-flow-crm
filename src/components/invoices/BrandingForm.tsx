import { BrandingProfile } from "@/types/invoiceTemplates";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function BrandingForm({ value, onChange }: {
  value: BrandingProfile;
  onChange: (next: BrandingProfile) => void;
}) {
  const set = (k: keyof BrandingProfile, v: string) => onChange({ ...value, [k]: v });
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="logoUrl">Logo URL</Label>
        <Input id="logoUrl" value={value.logoUrl || ""} onChange={(e) => set("logoUrl", e.target.value)} placeholder="https://.../logo.png" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="primaryColor">Primary Color</Label>
          <Input id="primaryColor" value={value.primaryColor || ""} onChange={(e) => set("primaryColor", e.target.value)} placeholder="#111827" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="secondaryColor">Secondary Color</Label>
          <Input id="secondaryColor" value={value.secondaryColor || ""} onChange={(e) => set("secondaryColor", e.target.value)} placeholder="#374151" />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="headingFont">Heading Font</Label>
          <Input id="headingFont" value={value.headingFont || ""} onChange={(e) => set("headingFont", e.target.value)} placeholder="Inter" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="bodyFont">Body Font</Label>
          <Input id="bodyFont" value={value.bodyFont || ""} onChange={(e) => set("bodyFont", e.target.value)} placeholder="Inter" />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="footerNote">Footer Note</Label>
        <Textarea id="footerNote" value={value.footerNote || ""} onChange={(e) => set("footerNote", e.target.value)} placeholder="Payment terms, bank details, disclaimers..." />
      </div>
    </div>
  );
}
