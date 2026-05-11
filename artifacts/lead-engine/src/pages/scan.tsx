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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Radar, Info, Loader2, History, Copy, Phone, Map } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { ScanResult } from "@workspace/api-client-react";
import { SearchableSelect } from "@/components/ui/searchable-select";

const COUNTRIES = [
  { label: "Afghanistan", value: "Afghanistan" },
  { label: "Albania", value: "Albania" },
  { label: "Algeria", value: "Algeria" },
  { label: "Andorra", value: "Andorra" },
  { label: "Angola", value: "Angola" },
  { label: "Argentina", value: "Argentina" },
  { label: "Armenia", value: "Armenia" },
  { label: "Australia", value: "Australia" },
  { label: "Austria", value: "Austria" },
  { label: "Azerbaijan", value: "Azerbaijan" },
  { label: "Bahamas", value: "Bahamas" },
  { label: "Bahrain", value: "Bahrain" },
  { label: "Bangladesh", value: "Bangladesh" },
  { label: "Barbados", value: "Barbados" },
  { label: "Belarus", value: "Belarus" },
  { label: "Belgium", value: "Belgium" },
  { label: "Belize", value: "Belize" },
  { label: "Benin", value: "Benin" },
  { label: "Bhutan", value: "Bhutan" },
  { label: "Bolivia", value: "Bolivia" },
  { label: "Bosnia and Herzegovina", value: "Bosnia and Herzegovina" },
  { label: "Botswana", value: "Botswana" },
  { label: "Brazil", value: "Brazil" },
  { label: "Brunei", value: "Brunei" },
  { label: "Bulgaria", value: "Bulgaria" },
  { label: "Burkina Faso", value: "Burkina Faso" },
  { label: "Burundi", value: "Burundi" },
  { label: "Cabo Verde", value: "Cabo Verde" },
  { label: "Cambodia", value: "Cambodia" },
  { label: "Cameroon", value: "Cameroon" },
  { label: "Canada", value: "Canada" },
  { label: "Central African Republic", value: "Central African Republic" },
  { label: "Chad", value: "Chad" },
  { label: "Chile", value: "Chile" },
  { label: "China", value: "China" },
  { label: "Colombia", value: "Colombia" },
  { label: "Comoros", value: "Comoros" },
  { label: "Congo", value: "Congo" },
  { label: "Costa Rica", value: "Costa Rica" },
  { label: "Croatia", value: "Croatia" },
  { label: "Cuba", value: "Cuba" },
  { label: "Cyprus", value: "Cyprus" },
  { label: "Czech Republic", value: "Czech Republic" },
  { label: "Denmark", value: "Denmark" },
  { label: "Djibouti", value: "Djibouti" },
  { label: "Dominica", value: "Dominica" },
  { label: "Dominican Republic", value: "Dominican Republic" },
  { label: "Ecuador", value: "Ecuador" },
  { label: "Egypt", value: "Egypt" },
  { label: "El Salvador", value: "El Salvador" },
  { label: "Equatorial Guinea", value: "Equatorial Guinea" },
  { label: "Eritrea", value: "Eritrea" },
  { label: "Estonia", value: "Estonia" },
  { label: "Eswatini", value: "Eswatini" },
  { label: "Ethiopia", value: "Ethiopia" },
  { label: "Fiji", value: "Fiji" },
  { label: "Finland", value: "Finland" },
  { label: "France", value: "France" },
  { label: "Gabon", value: "Gabon" },
  { label: "Gambia", value: "Gambia" },
  { label: "Georgia", value: "Georgia" },
  { label: "Germany", value: "Germany" },
  { label: "Ghana", value: "Ghana" },
  { label: "Greece", value: "Greece" },
  { label: "Grenada", value: "Grenada" },
  { label: "Guatemala", value: "Guatemala" },
  { label: "Guinea", value: "Guinea" },
  { label: "Guinea-Bissau", value: "Guinea-Bissau" },
  { label: "Guyana", value: "Guyana" },
  { label: "Haiti", value: "Haiti" },
  { label: "Honduras", value: "Honduras" },
  { label: "Hungary", value: "Hungary" },
  { label: "Iceland", value: "Iceland" },
  { label: "India", value: "India" },
  { label: "Indonesia", value: "Indonesia" },
  { label: "Iran", value: "Iran" },
  { label: "Iraq", value: "Iraq" },
  { label: "Ireland", value: "Ireland" },
  { label: "Israel", value: "Israel" },
  { label: "Italy", value: "Italy" },
  { label: "Jamaica", value: "Jamaica" },
  { label: "Japan", value: "Japan" },
  { label: "Jordan", value: "Jordan" },
  { label: "Kazakhstan", value: "Kazakhstan" },
  { label: "Kenya", value: "Kenya" },
  { label: "Kiribati", value: "Kiribati" },
  { label: "Kuwait", value: "Kuwait" },
  { label: "Kyrgyzstan", value: "Kyrgyzstan" },
  { label: "Laos", value: "Laos" },
  { label: "Latvia", value: "Latvia" },
  { label: "Lebanon", value: "Lebanon" },
  { label: "Lesotho", value: "Lesotho" },
  { label: "Liberia", value: "Liberia" },
  { label: "Libya", value: "Libya" },
  { label: "Liechtenstein", value: "Liechtenstein" },
  { label: "Lithuania", value: "Lithuania" },
  { label: "Luxembourg", value: "Luxembourg" },
  { label: "Madagascar", value: "Madagascar" },
  { label: "Malawi", value: "Malawi" },
  { label: "Malaysia", value: "Malaysia" },
  { label: "Maldives", value: "Maldives" },
  { label: "Mali", value: "Mali" },
  { label: "Malta", value: "Malta" },
  { label: "Marshall Islands", value: "Marshall Islands" },
  { label: "Mauritania", value: "Mauritania" },
  { label: "Mauritius", value: "Mauritius" },
  { label: "Mexico", value: "Mexico" },
  { label: "Micronesia", value: "Micronesia" },
  { label: "Moldova", value: "Moldova" },
  { label: "Monaco", value: "Monaco" },
  { label: "Mongolia", value: "Mongolia" },
  { label: "Montenegro", value: "Montenegro" },
  { label: "Morocco", value: "Morocco" },
  { label: "Mozambique", value: "Mozambique" },
  { label: "Myanmar", value: "Myanmar" },
  { label: "Namibia", value: "Namibia" },
  { label: "Nauru", value: "Nauru" },
  { label: "Nepal", value: "Nepal" },
  { label: "Netherlands", value: "Netherlands" },
  { label: "New Zealand", value: "New Zealand" },
  { label: "Nicaragua", value: "Nicaragua" },
  { label: "Niger", value: "Niger" },
  { label: "Nigeria", value: "Nigeria" },
  { label: "North Korea", value: "North Korea" },
  { label: "North Macedonia", value: "North Macedonia" },
  { label: "Norway", value: "Norway" },
  { label: "Oman", value: "Oman" },
  { label: "Pakistan", value: "Pakistan" },
  { label: "Palau", value: "Palau" },
  { label: "Panama", value: "Panama" },
  { label: "Papua New Guinea", value: "Papua New Guinea" },
  { label: "Paraguay", value: "Paraguay" },
  { label: "Peru", value: "Peru" },
  { label: "Philippines", value: "Philippines" },
  { label: "Poland", value: "Poland" },
  { label: "Portugal", value: "Portugal" },
  { label: "Qatar", value: "Qatar" },
  { label: "Romania", value: "Romania" },
  { label: "Russia", value: "Russia" },
  { label: "Rwanda", value: "Rwanda" },
  { label: "Saint Kitts and Nevis", value: "Saint Kitts and Nevis" },
  { label: "Saint Lucia", value: "Saint Lucia" },
  { label: "Samoa", value: "Samoa" },
  { label: "San Marino", value: "San Marino" },
  { label: "Sao Tome and Principe", value: "Sao Tome and Principe" },
  { label: "Saudi Arabia", value: "Saudi Arabia" },
  { label: "Senegal", value: "Senegal" },
  { label: "Serbia", value: "Serbia" },
  { label: "Seychelles", value: "Seychelles" },
  { label: "Sierra Leone", value: "Sierra Leone" },
  { label: "Singapore", value: "Singapore" },
  { label: "Slovakia", value: "Slovakia" },
  { label: "Slovenia", value: "Slovenia" },
  { label: "Solomon Islands", value: "Solomon Islands" },
  { label: "Somalia", value: "Somalia" },
  { label: "South Africa", value: "South Africa" },
  { label: "South Korea", value: "South Korea" },
  { label: "South Sudan", value: "South Sudan" },
  { label: "Spain", value: "Spain" },
  { label: "Sri Lanka", value: "Sri Lanka" },
  { label: "Sudan", value: "Sudan" },
  { label: "Suriname", value: "Suriname" },
  { label: "Sweden", value: "Sweden" },
  { label: "Switzerland", value: "Switzerland" },
  { label: "Syria", value: "Syria" },
  { label: "Taiwan", value: "Taiwan" },
  { label: "Tajikistan", value: "Tajikistan" },
  { label: "Tanzania", value: "Tanzania" },
  { label: "Thailand", value: "Thailand" },
  { label: "Timor-Leste", value: "Timor-Leste" },
  { label: "Togo", value: "Togo" },
  { label: "Tonga", value: "Tonga" },
  { label: "Trinidad and Tobago", value: "Trinidad and Tobago" },
  { label: "Tunisia", value: "Tunisia" },
  { label: "Turkey", value: "Turkey" },
  { label: "Turkmenistan", value: "Turkmenistan" },
  { label: "Tuvalu", value: "Tuvalu" },
  { label: "Uganda", value: "Uganda" },
  { label: "Ukraine", value: "Ukraine" },
  { label: "United Arab Emirates", value: "United Arab Emirates" },
  { label: "United Kingdom", value: "United Kingdom" },
  { label: "United States", value: "United States" },
  { label: "Uruguay", value: "Uruguay" },
  { label: "Uzbekistan", value: "Uzbekistan" },
  { label: "Vanuatu", value: "Vanuatu" },
  { label: "Venezuela", value: "Venezuela" },
  { label: "Vietnam", value: "Vietnam" },
  { label: "Yemen", value: "Yemen" },
  { label: "Zambia", value: "Zambia" },
  { label: "Zimbabwe", value: "Zimbabwe" },
];

const CITIES: Record<string, { label: string; value: string }[]> = {
  "Nigeria": [
    { label: "Lagos", value: "Lagos" },
    { label: "Abuja", value: "Abuja" },
    { label: "Port Harcourt", value: "Port Harcourt" },
    { label: "Ibadan", value: "Ibadan" },
    { label: "Kano", value: "Kano" },
    { label: "Benin City", value: "Benin City" },
    { label: "Aba", value: "Aba" },
    { label: "Jos", value: "Jos" },
    { label: "Ilorin", value: "Ilorin" },
    { label: "Kaduna", value: "Kaduna" },
    { label: "Enugu", value: "Enugu" },
    { label: "Uyo", value: "Uyo" },
    { label: "Calabar", value: "Calabar" },
    { label: "Warri", value: "Warri" },
    { label: "Onitsha", value: "Onitsha" },
    { label: "Akure", value: "Akure" },
    { label: "Abeokuta", value: "Abeokuta" },
    { label: "Bauchi", value: "Bauchi" },
    { label: "Owerri", value: "Owerri" },
  ],
  "United States": [
    { label: "New York", value: "New York" },
    { label: "Los Angeles", value: "Los Angeles" },
    { label: "Chicago", value: "Chicago" },
    { label: "Houston", value: "Houston" },
    { label: "Phoenix", value: "Phoenix" },
    { label: "Philadelphia", value: "Philadelphia" },
    { label: "San Antonio", value: "San Antonio" },
    { label: "San Diego", value: "San Diego" },
    { label: "Dallas", value: "Dallas" },
    { label: "San Jose", value: "San Jose" },
    { label: "Austin", value: "Austin" },
    { label: "Jacksonville", value: "Jacksonville" },
    { label: "Fort Worth", value: "Fort Worth" },
    { label: "Columbus", value: "Columbus" },
    { label: "Charlotte", value: "Charlotte" },
    { label: "San Francisco", value: "San Francisco" },
    { label: "Indianapolis", value: "Indianapolis" },
    { label: "Seattle", value: "Seattle" },
    { label: "Denver", value: "Denver" },
    { label: "Washington D.C.", value: "Washington D.C." },
    { label: "Boston", value: "Boston" },
    { label: "Atlanta", value: "Atlanta" },
    { label: "Miami", value: "Miami" },
  ],
  "United Kingdom": [
    { label: "London", value: "London" },
    { label: "Birmingham", value: "Birmingham" },
    { label: "Manchester", value: "Manchester" },
    { label: "Glasgow", value: "Glasgow" },
    { label: "Liverpool", value: "Liverpool" },
    { label: "Bristol", value: "Bristol" },
    { label: "Edinburgh", value: "Edinburgh" },
    { label: "Leeds", value: "Leeds" },
    { label: "Sheffield", value: "Sheffield" },
    { label: "Leicester", value: "Leicester" },
    { label: "Coventry", value: "Coventry" },
    { label: "Belfast", value: "Belfast" },
    { label: "Cardiff", value: "Cardiff" },
    { label: "Nottingham", value: "Nottingham" },
    { label: "Newcastle", value: "Newcastle" },
  ],
  "Canada": [
    { label: "Toronto", value: "Toronto" },
    { label: "Montreal", value: "Montreal" },
    { label: "Vancouver", value: "Vancouver" },
    { label: "Calgary", value: "Calgary" },
    { label: "Edmonton", value: "Edmonton" },
    { label: "Ottawa", value: "Ottawa" },
    { label: "Winnipeg", value: "Winnipeg" },
    { label: "Quebec City", value: "Quebec City" },
    { label: "Hamilton", value: "Hamilton" },
    { label: "Kitchener", value: "Kitchener" },
  ],
  "India": [
    { label: "Mumbai", value: "Mumbai" },
    { label: "Delhi", value: "Delhi" },
    { label: "Bangalore", value: "Bangalore" },
    { label: "Hyderabad", value: "Hyderabad" },
    { label: "Ahmedabad", value: "Ahmedabad" },
    { label: "Chennai", value: "Chennai" },
    { label: "Kolkata", value: "Kolkata" },
    { label: "Surat", value: "Surat" },
    { label: "Pune", value: "Pune" },
    { label: "Jaipur", value: "Jaipur" },
  ],
  "Australia": [
    { label: "Sydney", value: "Sydney" },
    { label: "Melbourne", value: "Melbourne" },
    { label: "Brisbane", value: "Brisbane" },
    { label: "Perth", value: "Perth" },
    { label: "Adelaide", value: "Adelaide" },
    { label: "Gold Coast", value: "Gold Coast" },
    { label: "Canberra", value: "Canberra" },
  ],
  "Germany": [
    { label: "Berlin", value: "Berlin" },
    { label: "Hamburg", value: "Hamburg" },
    { label: "Munich", value: "Munich" },
    { label: "Cologne", value: "Cologne" },
    { label: "Frankfurt", value: "Frankfurt" },
    { label: "Stuttgart", value: "Stuttgart" },
    { label: "Düsseldorf", value: "Düsseldorf" },
    { label: "Dortmund", value: "Dortmund" },
  ],
  "France": [
    { label: "Paris", value: "Paris" },
    { label: "Marseille", value: "Marseille" },
    { label: "Lyon", value: "Lyon" },
    { label: "Toulouse", value: "Toulouse" },
    { label: "Nice", value: "Nice" },
    { label: "Nantes", value: "Nantes" },
    { label: "Strasbourg", value: "Strasbourg" },
  ],
  "South Africa": [
    { label: "Johannesburg", value: "Johannesburg" },
    { label: "Cape Town", value: "Cape Town" },
    { label: "Durban", value: "Durban" },
    { label: "Pretoria", value: "Pretoria" },
    { label: "Port Elizabeth", value: "Port Elizabeth" },
  ],
  "United Arab Emirates": [
    { label: "Dubai", value: "Dubai" },
    { label: "Abu Dhabi", value: "Abu Dhabi" },
    { label: "Sharjah", value: "Sharjah" },
    { label: "Al Ain", value: "Al Ain" },
  ],
};

export default function Scan() {
  const [city, setCity] = useState("Lagos");
  const [country, setCountry] = useState("Nigeria");
  const [category, setCategory] = useState("");
  const [count, setCount] = useState(20);
  const [source, setSource] = useState<"google_api" | "google_scraper" | "bing_scraper" | "osm" | "demo">("google_api");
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
          source,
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
        onError: (err: any) => {
          toast({
            title: "Scan failed",
            description: err?.response?.data?.error || err.message || "An error occurred",
            variant: "destructive",
          });
        }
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
                <Label htmlFor="country">Country</Label>
                <SearchableSelect
                  options={COUNTRIES}
                  value={country}
                  onChange={(v) => {
                    setCountry(v);
                    setCity(""); // Reset city when country changes
                  }}
                  placeholder="Select country..."
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="city">City</Label>
                <SearchableSelect
                  options={CITIES[country] || []}
                  value={city}
                  onChange={setCity}
                  placeholder={country ? "Select city..." : "Select country first"}
                  emptyMessage={country ? "No city found." : "Please select a country first."}
                />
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
                  max={200}
                  value={count}
                  onChange={(e) => setCount(Number(e.target.value))}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="source">Data Source</Label>
                <Select value={source} onValueChange={(v: any) => setSource(v)}>
                  <SelectTrigger id="source">
                    <SelectValue placeholder="Select data source" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="google_api">Official Google Places API</SelectItem>
                    <SelectItem value="google_scraper">Free Google Scraper</SelectItem>
                    <SelectItem value="bing_scraper">Free Bing Maps Scraper</SelectItem>
                    <SelectItem value="osm">Free OpenStreetMap (OSM)</SelectItem>
                    <SelectItem value="demo">Generated Demo Data</SelectItem>
                  </SelectContent>
                </Select>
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
              <AlertTitle>Data Source Info</AlertTitle>
              <AlertDescription className="text-xs space-y-2 mt-2">
                <p><strong>Official Google API:</strong> Most reliable, requires GOOGLE_PLACES_API_KEY in server environment.</p>
                <p><strong>Free Google Scraper:</strong> Pulls real Google Search results without a key.</p>
                <p><strong>Free Bing Scraper:</strong> Pulls real Bing Maps results for extra coverage.</p>
                <p><strong>Free OSM:</strong> Pulls real businesses from OpenStreetMap (highly reliable). Simulates high ratings.</p>
                <p><strong>Demo Data:</strong> Uses fake businesses. Perfect for safely testing CRM features offline.</p>
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle>Last scan results</CardTitle>
            <Link href="/scans">
              <Button variant="ghost" size="sm">
                <History className="h-4 w-4 mr-2" />
                View History
              </Button>
            </Link>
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
                  {result?.leads?.map((lead) => (
                    <Link key={lead.id} href={`/leads/${lead.id}`}>
                      <div className="border rounded-md p-3 hover:border-primary/50 transition-colors cursor-pointer">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-medium">{lead.name}</p>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-4 w-4"
                                onClick={(e) => {
                                  e.preventDefault();
                                  navigator.clipboard.writeText(lead.name);
                                  toast({ description: "Business name copied!" });
                                }}
                              >
                                <Copy className="h-3 w-3" />
                              </Button>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {lead.category ?? "—"} · {lead.city ?? "—"}
                            </p>
                            <div className="flex flex-col gap-1 mt-2">
                              {lead.phone && (
                                <div className="flex items-center gap-2 text-xs text-muted-foreground group/copy">
                                  <Phone className="h-3 w-3" />
                                  <span>{lead.phone}</span>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-3 w-3 opacity-0 group-hover/copy:opacity-100"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      navigator.clipboard.writeText(lead.phone!);
                                      toast({ description: "Phone number copied!" });
                                    }}
                                  >
                                    <Copy className="h-2 w-2" />
                                  </Button>
                                </div>
                              )}
                              <div className="flex items-center gap-2 text-[10px] text-muted-foreground group/copy">
                                <span>Lat: {lead.latitude?.toFixed(4) ?? "—"}</span>
                                {lead.latitude && (
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-3 w-3 opacity-0 group-hover/copy:opacity-100"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      navigator.clipboard.writeText(String(lead.latitude));
                                      toast({ description: "Latitude copied!" });
                                    }}
                                  >
                                    <Copy className="h-2 w-2" />
                                  </Button>
                                )}
                                <span className="ml-2">Lng: {lead.longitude?.toFixed(4) ?? "—"}</span>
                                {lead.longitude && (
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-3 w-3 opacity-0 group-hover/copy:opacity-100"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      navigator.clipboard.writeText(String(lead.longitude));
                                      toast({ description: "Longitude copied!" });
                                    }}
                                  >
                                    <Copy className="h-2 w-2" />
                                  </Button>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-2 mt-1 text-xs">
                              {lead.rating && (
                                <span>{lead.rating} ★ ({lead.reviews})</span>
                              )}
                              {!lead.website && (
                                <Badge className="bg-destructive/20 text-destructive border-none">
                                  no site
                                </Badge>
                              )}
                              {lead.mapUrl && (
                                <a
                                  href={lead.mapUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <Badge variant="outline" className="flex items-center gap-1 hover:bg-primary/10 transition-colors">
                                    <Map className="h-3 w-3" /> Map
                                  </Badge>
                                </a>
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
