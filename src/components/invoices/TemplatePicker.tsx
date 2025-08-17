import { InvoiceTemplate } from "@/types/invoiceTemplates";
import { Card } from "@/components/ui/card";

export function TemplatePicker({ templates, value, onChange }: {
  templates: InvoiceTemplate[];
  value?: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {templates.map((tpl) => (
        <button
          type="button"
          key={tpl.templateId}
          onClick={() => onChange(tpl.templateId)}
          className={
            "text-left " +
            (value === tpl.templateId ? "ring-2 ring-primary rounded-lg" : "")
          }
        >
          <Card className="p-3">
            <div className="aspect-[4/3] w-full bg-muted/30 rounded flex items-center justify-center overflow-hidden">
              {tpl.previewImage ? (
                <img src={tpl.previewImage} alt={tpl.name} className="w-full h-full object-cover" />
              ) : (
                <div className="text-sm text-muted-foreground">{tpl.name}</div>
              )}
            </div>
            <div className="mt-2">
              <div className="font-medium">{tpl.name}</div>
              <div className="text-sm text-muted-foreground">{tpl.description}</div>
            </div>
          </Card>
        </button>
      ))}
    </div>
  );
}
