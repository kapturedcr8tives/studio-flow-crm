import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export type CurrencyTaxSettings = {
  currencyCode: string;
  currencySymbol: string;
  taxRate: number; // 0.16 => 16%
};

export function CurrencyTaxForm({ value, onChange }: {
  value: CurrencyTaxSettings;
  onChange: (next: CurrencyTaxSettings) => void;
}) {
  const set = (k: keyof CurrencyTaxSettings, v: string) => {
    const next: CurrencyTaxSettings = { ...value };
    if (k === "taxRate") {
      next.taxRate = Number(v);
    } else if (k === "currencyCode") {
      next.currencyCode = v;
    } else if (k === "currencySymbol") {
      next.currencySymbol = v;
    }
    onChange(next);
  };
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="currencyCode">Currency Code</Label>
          <Input id="currencyCode" value={value.currencyCode} onChange={(e) => set("currencyCode", e.target.value)} placeholder="USD" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="currencySymbol">Currency Symbol</Label>
          <Input id="currencySymbol" value={value.currencySymbol} onChange={(e) => set("currencySymbol", e.target.value)} placeholder="$ / € / KES" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="taxRate">Tax Rate</Label>
          <Input id="taxRate" type="number" step="0.01" min="0" max="1" value={value.taxRate} onChange={(e) => set("taxRate", e.target.value)} placeholder="0.16" />
        </div>
      </div>
    </div>
  );
}
