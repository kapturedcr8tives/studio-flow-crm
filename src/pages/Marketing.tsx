import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Check, Shield, Wallet, Smartphone, FileText, Users, LineChart, CreditCard } from "lucide-react";

export default function Marketing() {
  const title = "Manage Your Clients, Projects, and Invoices in One Place";
  const description =
    "StudioFlow helps designers and creatives manage clients, projects, invoicing and payments with branded documents and real-time pipelines.";
  const canonical = typeof window !== "undefined" ? window.location.origin + "/" : "https://example.com/";
  const ogImage = 
    typeof window !== "undefined" ? `${window.location.origin}/placeholder.svg` : "https://example.com/og.png";

  const faq = [
    {
      q: "Is my data secure?",
      a: "Yes. We use industry-standard encryption in transit and at rest. Role-based access controls keep your data safe.",
    },
    {
      q: "Which payments are supported?",
      a: "We support Stripe globally and Mpesa in supported regions, with automated reconciliation in your invoices.",
    },
    {
      q: "Does it work on mobile?",
      a: "Absolutely. The entire experience is responsive and optimized for all screen sizes.",
    },
    {
      q: "Can I customize invoices and contracts?",
      a: "Yes. Add your branding, logos, colors, and reusable templates for a consistent client experience.",
    },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "StudioFlow",
    url: canonical,
    logo: ogImage,
    sameAs: [canonical],
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Minimal header */}
      <header className="border-b">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-14 flex items-center justify-between">
          <Link to="/" className="font-semibold">StudioFlow</Link>
          <nav className="flex items-center gap-3 text-sm">
            <Link to="#features" className="text-muted-foreground hover:underline">Features</Link>
            <Link to="#pricing" className="text-muted-foreground hover:underline">Pricing</Link>
            <Button asChild size="sm"><Link to="/login">Sign in</Link></Button>
          </nav>
        </div>
      </header>
      <Helmet>
        <title>{title} | StudioFlow</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={canonical} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={canonical} />
        <meta property="og:image" content={ogImage} />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-16 md:py-24">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <div>
              <h1 className="text-4xl md:text-5xl font-semibold tracking-tight">
                Manage Your Clients, Projects, and Invoices in One Place.
              </h1>
              <p className="mt-4 text-lg text-muted-foreground max-w-prose">
                Spend less time on admin and more on design. StudioFlow gives you branded invoices and contracts, 
                multi-client management, integrated payments, and a clear project pipeline.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <Link to="/register">Get Started Free</Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link to="#demo">See Demo</Link>
                </Button>
              </div>
              <div className="mt-6 flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-2"><Shield className="h-4 w-4" /> Secure</div>
                <div className="flex items-center gap-2"><Wallet className="h-4 w-4" /> Mpesa & Stripe</div>
                <div className="flex items-center gap-2"><Smartphone className="h-4 w-4" /> Mobile-friendly</div>
              </div>
            </div>
            <div className="relative">
              <div className="aspect-video rounded-xl border bg-muted grid place-items-center">
                <img src="/placeholder.svg" alt="Dashboard preview" className="h-20 opacity-60" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-12 md:py-16 bg-muted/20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <FeatureCard icon={FileText} title="Branded Invoices & Contracts" desc="Send polished, on-brand docs with your logo, colors, and templates." />
            <FeatureCard icon={Users} title="Multi-Client Management" desc="Organize clients, contacts, and work in one place." />
            <FeatureCard icon={CreditCard} title="Mpesa & Stripe Payments" desc="Get paid faster with integrated payments and tracking." />
            <FeatureCard icon={LineChart} title="Project Pipelines" desc="Track progress, status, and budgets across projects." />
            <FeatureCard icon={Smartphone} title="Mobile-friendly" desc="Work from anywhere with a responsive, touch-ready UI." />
            <FeatureCard icon={Shield} title="Secure by default" desc="Best practices for auth and data protection." />
          </div>
        </div>
      </section>

      {/* Demo */}
      <section id="demo" className="py-12 md:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid lg:grid-cols-2 gap-6 items-center">
            <div className="aspect-video rounded-xl border bg-background grid place-items-center">
              <img src="/placeholder.svg" alt="Interactive demo preview" className="h-20 opacity-60" />
            </div>
            <div>
              <h2 className="text-2xl font-semibold">See how it works</h2>
              <p className="mt-2 text-muted-foreground">
                Explore a guided preview of client onboarding, project creation, invoice generation, and payment collection.
              </p>
              <ul className="mt-4 space-y-2 text-sm">
                <li className="flex items-center gap-2"><Check className="h-4 w-4" /> Create a client and project</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4" /> Generate a branded invoice</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4" /> Collect payment via Stripe or Mpesa</li>
              </ul>
              <div className="mt-6">
                <Button asChild>
                  <Link to="/register">Start Free</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-12 md:py-16 bg-muted/20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-2xl font-semibold">Trusted by creative teams</h2>
          <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1,2,3].map((i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <p className="text-sm">“StudioFlow streamlined our proposals and invoicing. Clients pay faster and we look more professional.”</p>
                  <p className="mt-3 text-xs text-muted-foreground">— Happy Designer</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-12 md:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-2xl font-semibold">Pricing</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <PricingCard name="Starter" price="$0" features={["Up to 3 clients","2 projects","Basic invoices"]} cta="Get Started" href="/register" />
            <PricingCard name="Pro" price="$19/mo" features={["Unlimited clients","Unlimited projects","Branded invoices & contracts","Payments"]} cta="Start Free" href="/register" highlighted />
            <PricingCard name="Enterprise" price="Custom" features={["Advanced permissions","SLA & support","Custom integrations"]} cta="Book a Demo" href="#contact" />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-12 md:py-16 bg-muted/20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-2xl font-semibold">Frequently asked questions</h2>
          <div className="mt-6 grid md:grid-cols-2 gap-6">
            {faq.map((f) => (
              <Card key={f.q}>
                <CardContent className="p-6">
                  <div className="font-medium">{f.q}</div>
                  <p className="mt-2 text-sm text-muted-foreground">{f.a}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 border-t">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap gap-4 text-sm">
            <Link className="text-muted-foreground hover:underline" to="/about">About</Link>
            <Link className="text-muted-foreground hover:underline" to="/blog">Blog</Link>
            <Link className="text-muted-foreground hover:underline" to="/docs">Docs</Link>
            <Link className="text-muted-foreground hover:underline" to="/support">Support</Link>
          </div>
          <div className="mt-4 text-xs text-muted-foreground">© {new Date().getFullYear()} StudioFlow</div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, desc }: { icon: any; title: string; desc: string }) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <div className="p-2 rounded-md bg-muted text-muted-foreground">
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <div className="font-medium">{title}</div>
            <p className="text-sm text-muted-foreground mt-1">{desc}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function PricingCard({ name, price, features, cta, href, highlighted }: { name: string; price: string; features: string[]; cta: string; href: string; highlighted?: boolean }) {
  return (
    <Card className={highlighted ? "border-primary" : undefined}>
      <CardContent className="p-6">
        <div className="flex items-baseline justify-between">
          <div className="font-medium">{name}</div>
          <div className="text-2xl font-semibold">{price}</div>
        </div>
        <ul className="mt-4 space-y-2 text-sm">
          {features.map((f) => (
            <li key={f} className="flex items-center gap-2"><Check className="h-4 w-4" /> {f}</li>
          ))}
        </ul>
        <div className="mt-6">
          <Button asChild className={highlighted ? "" : undefined}>
            <Link to={href}>{cta}</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
