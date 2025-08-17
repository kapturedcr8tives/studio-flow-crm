import { BrandingProfile, InvoiceTemplate } from "@/types/invoiceTemplates";
import { Invoice, InvoiceItem } from "@/types";

export type RenderContext = {
  branding: BrandingProfile;
  currencySymbol: string;
  taxRate: number; // 0.16 => 16%
};

function escapeHtml(str: string) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function renderEach(template: string, items: Array<Record<string, string | number>>) {
  const eachRegex = /\{\{#each\s+(\w+)\}\}([\s\S]*?)\{\{\/each\}\}/g;
  return template.replace(eachRegex, (_match: string, varName: string, inner: string) => {
    const data = (varName === "items" ? items : []) || [];
    return data
      .map((row) =>
        inner.replace(/\{\{(\w+)\}\}/g, (_match2: string, key: string) => escapeHtml(String(row[key] ?? "")))
      )
      .join("");
  });
}

function numberFormat(n: number, symbol: string) {
  return `${symbol}${(n || 0).toFixed(2)}`;
}

export function renderInvoiceHtml(tpl: InvoiceTemplate, invoice: Invoice, ctx: RenderContext) {
  const subtotal = (invoice.items || []).reduce((s: number, it: InvoiceItem) => s + (it.amount || 0), 0);
  const tax = invoice.tax ?? Math.round(subtotal * ctx.taxRate * 100) / 100;
  const grandTotal = subtotal + tax;

  const baseVars: Record<string, string> = {
    primaryColor: ctx.branding.primaryColor || tpl.defaultBranding?.primaryColor || "#111827",
    secondaryColor: ctx.branding.secondaryColor || tpl.defaultBranding?.secondaryColor || "#374151",
    headingFont: ctx.branding.headingFont || tpl.defaultBranding?.fonts?.heading || "Inter",
    bodyFont: ctx.branding.bodyFont || tpl.defaultBranding?.fonts?.body || "Inter",
    logoUrl: ctx.branding.logoUrl || "",
    footerNote: ctx.branding.footerNote || "",

    invoiceNumber: invoice.invoiceNumber,
    clientName: invoice.client,
    clientAddress: "",
    subtotal: numberFormat(subtotal, ctx.currencySymbol),
    tax: numberFormat(tax, ctx.currencySymbol),
    grandTotal: numberFormat(grandTotal, ctx.currencySymbol),
  };

  const items = (invoice.items || []).map((it) => ({
    description: it.description,
    qty: it.quantity,
    rate: numberFormat(it.rate, ctx.currencySymbol),
    total: numberFormat(it.amount, ctx.currencySymbol),
  }));

  const sectionHtml = tpl.layout.sections
    .map((section) => {
      let html = section.html;
      html = renderEach(html, items);
      html = html.replace(/\{\{(\w+)\}\}/g, (_match: string, key: string) => escapeHtml(baseVars[key] ?? ""));
      return html;
    })
    .join("\n");

  const fullHtml = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>${escapeHtml(invoice.invoiceNumber)}</title>
<style>
  body { font-family: ${baseVars.bodyFont}, ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica Neue, Arial; color:#0f172a; }
  .container { max-width: 800px; margin: 24px auto; padding: 16px; }
  table { width: 100%; border-collapse: collapse; }
  th, td { padding: 8px; border: 1px solid #e5e7eb; }
</style>
</head>
<body>
  <div class="container">
    ${sectionHtml}
  </div>
</body>
</html>`;

  return fullHtml;
}
