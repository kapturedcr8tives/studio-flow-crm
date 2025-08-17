export type TemplateSection = {
  name: string;
  html: string;
};

export type InvoiceTemplate = {
  templateId: string;
  type: "invoice";
  name: string;
  description?: string;
  previewImage?: string;
  layout: { sections: TemplateSection[] };
  defaultBranding?: {
    primaryColor?: string;
    secondaryColor?: string;
    fonts?: { heading?: string; body?: string };
  };
};

export type BrandingProfile = {
  id?: string;
  name?: string;
  logoUrl?: string;
  primaryColor?: string;
  secondaryColor?: string;
  headingFont?: string;
  bodyFont?: string;
  footerNote?: string;
};

export type CurrencyTaxSettings = {
  currencyCode: string; // e.g., USD, EUR, KES
  currencySymbol: string; // e.g., $, €, KES
  taxRate: number; // 0.16 => 16%
};
