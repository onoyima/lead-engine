import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import {
  useScanCity,
  getListLeadsQueryKey,
  getGetStatsQueryKey,
  getGetPipelineQueryKey,
} from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/app-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Radar, Info, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { ScanResult } from "@workspace/api-client-react";

export default function Scan() {
  const [city, setCity] = useState("Lagos");
  const [country, setCountry] = useState("Nigeria");
  const [category, setCategory] = useState("");
  const [count, setCount] = useState(20);
  const [result, setResult] = useState<ScanResult | null>(null);
  const scan = useScanCity();
  const qc = useQueryClient();
  const { toast } = useToast();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    scan.mutate(
      {
        data: {
          city,
          country: country || undefined,
          category: category || undefined,
          count,
        },
      },
      {
        onSuccess: (data) => {
          setResult(data);
          toast({
            title: "Scan complete",
            description: `${data.saved} new lead${data.saved === 1 ? "" : "s"} saved (${data.skipped} duplicates skipped).`,
          });
          qc.invalidateQueries({ queryKey: getListLeadsQueryKey() });
          qc.invalidateQueries({ queryKey: getGetStatsQueryKey() });
          qc.invalidateQueries({ queryKey: getGetPipelineQueryKey() });
        },
      },
    );
  };

  return (
    <AppLayout title="Run scan">
      <div className="grid gap-6 lg:grid-cols-[1fr,1.4fr]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Radar className="h-5 w-5 text-primary" /> New city scan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={submit}>
              <div className="space-y-1">
                <Label htmlFor="city">City</Label>
                <Input id="city" value={city} onChange={(e) => setCity(e.target.value)} required />
              </div>
              <div className="space-y-1">
                <Label htmlFor="country">Country (optional)</Label>
                <Input id="country" value={country} onChange={(e) => setCountry(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="category">Category (optional)</Label>
                <Input id="category" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="restaurant, salon, gym..." />
              </div>
              <div className="space-y-1">
                <Label htmlFor="count">How many leads</Label>
                <Input
                  id="count"
                  type="number"
                  min={1}
                  max={60}
                  value={count}
                  onChange={(e) => setCount(Number(e.target.value))}
                />
              </div>
              <Button type="submit" disabled={scan.isPending} className="w-full">
                {scan.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Scanning...
                  </>
                ) : (
                  <>
                    <Radar className="h-4 w-4 mr-2" /> Run scan
                  </>
                )}
              </Button>
            </form>
            <Alert className="mt-4">
              <Info className="h-4 w-4" />
              <AlertTitle>Where do leads come from?</AlertTitle>
              <AlertDescription className="text-xs">
                If GOOGLE_PLACES_API_KEY is set on the server, the real Google Places API is used.
                Otherwise realistic demo leads are generated so the system stays fully usable.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Last scan results</CardTitle>
          </CardHeader>
          <CardContent>
            {!result && (
              <p className="text-sm text-muted-foreground">
                Run a scan to see fresh, scored leads here.
              </p>
            )}
            {result && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <Badge variant="outline">Source: {result.source}</Badge>
                  <span>scanned <strong>{result.scanned}</strong></span>
                  <span>· saved <strong>{result.saved}</strong></span>
                  <span>· skipped <strong>{result.skipped}</strong></span>
                </div>
                <div className="space-y-2 max-h-[480px] overflow-y-auto">
                  {result.leads.map((lead) => (
                    <Link key={lead.id} href={`/leads/${lead.id}`}>
                      <div className="border rounded-md p-3 hover:border-primary/50 transition-colors cursor-pointer">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-medium">{lead.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {lead.category ?? "—"} · {lead.city ?? "—"}
                            </p>
                            <div className="flex items-center gap-2 mt-1 text-xs">
                              {lead.rating && (
                                <span>{lead.rating} ★ ({lead.reviews})</span>
                              )}
                              {!lead.website && (
                                <Badge className="bg-destructive/20 text-destructive border-none">
                                  no site
                                </Badge>
                              )}
                            </div>
                          </div>
                          <span className="text-lg font-bold text-primary">{lead.score}</span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
