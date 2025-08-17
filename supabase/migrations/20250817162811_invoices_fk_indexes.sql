-- Add foreign keys and indexes to invoices
ALTER TABLE invoices
  ADD CONSTRAINT fk_invoices_branding FOREIGN KEY (branding_profile_id) REFERENCES branding_profiles(id) ON DELETE SET NULL,
  ADD CONSTRAINT fk_invoices_template  FOREIGN KEY (template_id) REFERENCES templates(id) ON DELETE SET NULL;

-- Composite index for common queries
CREATE INDEX IF NOT EXISTS idx_invoices_due_status ON invoices(status, due_date);
