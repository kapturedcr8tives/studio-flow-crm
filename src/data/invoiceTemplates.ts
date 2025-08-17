import { InvoiceTemplate } from "@/types/invoiceTemplates";

export const invoiceTemplates: InvoiceTemplate[] = [
  {
    templateId: "invoice-minimalist-1",
    type: "invoice",
    name: "Minimalist",
    description: "A clean black & white template with clear sections.",
    previewImage: "/templates/invoice-minimalist.png",
    layout: {
      sections: [
        {
          name: "header",
          html:
            "<div style='padding:20px; border-bottom:2px solid {{primaryColor}}; display:flex; justify-content:space-between; align-items:center;'><img src='{{logoUrl}}' style='height:50px;' /><h1 style='font-family:{{headingFont}};margin:0;'>Invoice #{{invoiceNumber}}</h1></div>",
        },
        {
          name: "client-info",
          html: "<div style='margin-top:20px;'><b>Bill To:</b><p>{{clientName}}<br/>{{clientAddress}}</p></div>",
        },
        {
          name: "items",
          html:
            "<table style='width:100%; margin-top:20px; border-collapse:collapse;'><tr style='background:#f9f9f9;'><th>Description</th><th>Qty</th><th>Rate</th><th>Total</th></tr>{{#each items}}<tr><td>{{description}}</td><td>{{qty}}</td><td>{{rate}}</td><td>{{total}}</td></tr>{{/each}}</table>",
        },
        {
          name: "totals",
          html:
            "<div style='margin-top:20px; text-align:right;'><p>Subtotal: {{subtotal}}</p><p>Tax: {{tax}}</p><h3>Total: {{grandTotal}}</h3></div>",
        },
        {
          name: "footer",
          html: "<p style='margin-top:40px; font-size:12px; color:#777;'>{{footerNote}}</p>",
        },
      ],
    },
    defaultBranding: {
      primaryColor: "#000000",
      fonts: { heading: "Inter", body: "Roboto" },
    },
  },
  {
    templateId: "invoice-modern-1",
    type: "invoice",
    name: "Modern Bold",
    description: "A modern invoice with bold headers and accent colors.",
    previewImage: "/templates/invoice-modern.png",
    layout: {
      sections: [
        {
          name: "header",
          html:
            "<div style='padding:20px; background:{{primaryColor}}; color:#fff; display:flex; justify-content:space-between; align-items:center;'><div><h2 style='margin:0;font-family:{{headingFont}};'>Invoice</h2><p style='margin:0;'>#{{invoiceNumber}}</p></div><img src='{{logoUrl}}' style='height:50px;' /></div>",
        },
        {
          name: "client-info",
          html: "<div style='margin:20px 0;'><b>Bill To:</b><p>{{clientName}}<br/>{{clientAddress}}</p></div>",
        },
        {
          name: "items",
          html:
            "<table style='width:100%; border-collapse:collapse;'><tr style='background:{{secondaryColor}}; color:#fff;'><th>Description</th><th>Qty</th><th>Rate</th><th>Total</th></tr>{{#each items}}<tr><td>{{description}}</td><td>{{qty}}</td><td>{{rate}}</td><td>{{total}}</td></tr>{{/each}}</table>",
        },
        {
          name: "totals",
          html:
            "<div style='margin-top:20px; text-align:right;'><p>Subtotal: {{subtotal}}</p><p>Tax: {{tax}}</p><h2 style='color:{{primaryColor}};'>Total: {{grandTotal}}</h2></div>",
        },
        {
          name: "footer",
          html: "<p style='margin-top:40px; font-size:12px; text-align:center;'>{{footerNote}}</p>",
        },
      ],
    },
    defaultBranding: {
      primaryColor: "#007BFF",
      secondaryColor: "#222222",
      fonts: { heading: "Poppins", body: "Open Sans" },
    },
  },
  {
    templateId: "invoice-creative-1",
    type: "invoice",
    name: "Creative Wave",
    description: "Playful invoice with wave-shaped header and footer.",
    previewImage: "/templates/invoice-creative.png",
    layout: {
      sections: [
        {
          name: "header",
          html:
            "<div style='background:{{primaryColor}}; color:#fff; padding:40px 20px; border-radius:0 0 50% 50% / 10%;'><img src='{{logoUrl}}' style='height:60px;' /><h1 style='margin:0;font-family:{{headingFont}};'>Invoice</h1><p>#{{invoiceNumber}}</p></div>",
        },
        {
          name: "client-info",
          html: "<div style='margin:20px;'><b>Bill To:</b><p>{{clientName}}<br/>{{clientAddress}}</p></div>",
        },
        {
          name: "items",
          html:
            "<table style='width:100%; margin:20px; border-collapse:collapse;'><tr style='background:#f1f1f1;'><th>Description</th><th>Qty</th><th>Rate</th><th>Total</th></tr>{{#each items}}<tr><td>{{description}}</td><td>{{qty}}</td><td>{{rate}}</td><td>{{total}}</td></tr>{{/each}}</table>",
        },
        {
          name: "totals",
          html:
            "<div style='margin:20px; text-align:right;'><p>Subtotal: {{subtotal}}</p><p>Tax: {{tax}}</p><h2 style='color:{{primaryColor}};'>Total: {{grandTotal}}</h2></div>",
        },
        {
          name: "footer",
          html: "<div style='background:{{primaryColor}}; color:#fff; padding:20px; border-radius:50% 50% 0 0 / 10%; text-align:center;'>{{footerNote}}</div>",
        },
      ],
    },
    defaultBranding: {
      primaryColor: "#F9A431",
      secondaryColor: "#333333",
      fonts: { heading: "Montserrat", body: "Lato" },
    },
  },
];

export default invoiceTemplates;
