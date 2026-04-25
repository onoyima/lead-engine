import { Link, useParams } from "wouter";
import {
  useGetLeadDemo,
  getGetLeadDemoQueryKey,
} from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Phone, Star, MapPin, CheckCircle2 } from "lucide-react";

export default function DemoPreview() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const { data: demo, isLoading } = useGetLeadDemo(id, {
    query: { enabled: Number.isFinite(id) && id > 0, queryKey: getGetLeadDemoQueryKey(id) },
  });

  if (isLoading || !demo) {
    return (
      <div className="min-h-screen p-8 bg-background">
        <Skeleton className="h-screen w-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-zinc-900">
      <div className="bg-background text-foreground border-b border-border px-6 py-3 flex items-center justify-between">
        <Link href={`/leads/${demo.leadId}`}>
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to lead
          </Button>
        </Link>
        <span className="text-xs text-muted-foreground">
          Auto-generated demo website preview
        </span>
      </div>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50">
        <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_30%_20%,#fb923c_0,transparent_45%),radial-gradient(circle_at_70%_60%,#f97316_0,transparent_45%)]" />
        <div className="relative max-w-6xl mx-auto px-6 py-20 md:py-28">
          <p className="uppercase tracking-[0.3em] text-orange-600 font-semibold text-xs mb-4">
            {demo.city ?? "Local business"}
          </p>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-zinc-900 max-w-3xl">
            {demo.businessName}
          </h1>
          <p className="text-lg md:text-2xl text-zinc-700 mt-4 max-w-2xl">{demo.tagline}</p>
          <p className="text-base text-zinc-600 mt-3 max-w-2xl">{demo.heroDescription}</p>

          {demo.rating && (
            <div className="flex items-center gap-2 mt-6 text-zinc-800">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`h-5 w-5 ${
                    i < Math.round(demo.rating ?? 0) ? "fill-amber-400 text-amber-400" : "text-zinc-300"
                  }`}
                />
              ))}
              <span className="text-sm font-medium">
                {demo.rating} from {demo.reviews ?? 0} Google reviews
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 mt-8">
            {demo.phone && (
              <a
                href={`tel:${demo.phone}`}
                className="inline-flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-md font-semibold shadow-lg shadow-orange-600/30 transition-colors"
              >
                <Phone className="h-4 w-4" /> Call {demo.phone}
              </a>
            )}
            <a
              href="#contact"
              className="inline-flex items-center gap-2 border border-zinc-300 hover:border-zinc-500 px-6 py-3 rounded-md font-semibold transition-colors"
            >
              Visit us
            </a>
          </div>
        </div>
      </section>

      {/* About */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <h2 className="text-2xl md:text-3xl font-bold mb-4">About {demo.businessName}</h2>
        <p className="text-zinc-700 max-w-3xl leading-relaxed">{demo.about}</p>
      </section>

      {/* Services */}
      <section className="bg-zinc-50 border-y border-zinc-100">
        <div className="max-w-6xl mx-auto px-6 py-16">
          <h2 className="text-2xl md:text-3xl font-bold mb-8">What we offer</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {demo.services.map((s) => (
              <div key={s} className="bg-white border border-zinc-200 rounded-lg p-5 hover:border-orange-400 transition-colors">
                <CheckCircle2 className="h-5 w-5 text-orange-500 mb-3" />
                <p className="font-semibold text-zinc-800">{s}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="max-w-6xl mx-auto px-6 py-16 grid gap-10 md:grid-cols-2">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold mb-4">Visit or get in touch</h2>
          {demo.address && (
            <p className="flex items-start gap-2 text-zinc-700 mb-3">
              <MapPin className="h-5 w-5 text-orange-500 mt-0.5" />
              <span>{demo.address}</span>
            </p>
          )}
          {demo.phone && (
            <p className="flex items-center gap-2 text-zinc-700 mb-3">
              <Phone className="h-5 w-5 text-orange-500" />
              <span>{demo.phone}</span>
            </p>
          )}
          <p className="text-sm text-zinc-500 mt-6">
            Open today. Walk-ins welcome. Call ahead for reservations.
          </p>
        </div>
        {demo.mapEmbedUrl && (
          <div className="aspect-video w-full overflow-hidden rounded-lg border border-zinc-200">
            <iframe
              title={`${demo.businessName} map`}
              src={demo.mapEmbedUrl}
              className="w-full h-full"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        )}
      </section>

      <footer className="bg-zinc-900 text-zinc-300">
        <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-3">
          <p className="font-semibold text-white">{demo.businessName}</p>
          <p className="text-xs text-zinc-400">
            Demo website generated by Lead Engine — ready to deploy in minutes.
          </p>
        </div>
      </footer>
    </div>
  );
}
