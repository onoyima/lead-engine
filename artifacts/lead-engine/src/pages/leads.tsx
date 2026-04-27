import { useState } from "react";
import { AppLayout } from "@/components/layout/app-layout";
import { useListLeads, getListLeadsQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Download, Plus, Radar, Globe, Phone, ArrowUpDown } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useDemoMode } from "@/hooks/use-demo-mode";

export default function Leads() {
  const [search, setSearch] = useState("");
  const [stage, setStage] = useState<string>("all");
  const [noWebsite, setNoWebsite] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"name" | "score" | "rating" | "website" | "createdAt">("score");
  const [order, setOrder] = useState<"asc" | "desc">("desc");

  const { showDemo } = useDemoMode();
  const { data: leads, isLoading } = useListLeads({
    search: search || undefined,
    stage: stage !== "all" ? stage : undefined,
    noWebsite: noWebsite === "true" ? true : noWebsite === "false" ? false : undefined,
    excludeDemo: !showDemo,
    sortBy,
    order,
  });

  const exportCsv = () => {
    if (!leads) return;
    const headers = ["Name", "Category", "City", "Rating", "Reviews", "Website", "Score", "Stage"];
    const rows = leads.map(l => [
      `"${l.name}"`, 
      `"${l.category || ""}"`, 
      `"${l.city || ""}"`, 
      l.rating || "", 
      l.reviews || "", 
      l.website || "NONE", 
      l.score, 
      l.stage
    ]);
    const csv = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leads-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <AppLayout title="Leads">
      <div className="space-y-4">
        {/* Actions & Filters */}
        <div className="flex flex-col md:flex-row justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2 flex-1">
            <div className="relative w-full max-w-sm">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search leads..."
                className="pl-8"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Select value={stage} onValueChange={setStage}>
              <SelectTrigger className="w-[130px]">
                <SelectValue placeholder="Stage" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Stages</SelectItem>
                <SelectItem value="new">New</SelectItem>
                <SelectItem value="contacted">Contacted</SelectItem>
                <SelectItem value="replied">Replied</SelectItem>
                <SelectItem value="interested">Interested</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
                <SelectItem value="lost">Lost</SelectItem>
              </SelectContent>
            </Select>
            <Select value={noWebsite} onValueChange={setNoWebsite}>
              <SelectTrigger className="w-[130px]">
                <SelectValue placeholder="Website Filter" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any Website</SelectItem>
                <SelectItem value="true">No Website</SelectItem>
                <SelectItem value="false">Has Website</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex items-center gap-1 bg-muted/50 p-1 rounded-md">
              <Select value={sortBy} onValueChange={(v: any) => setSortBy(v)}>
                <SelectTrigger className="w-[120px] h-8 text-xs border-none bg-transparent focus:ring-0">
                  <SelectValue placeholder="Sort By" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="score">Score</SelectItem>
                  <SelectItem value="website">Website</SelectItem>
                  <SelectItem value="name">Name</SelectItem>
                  <SelectItem value="rating">Rating</SelectItem>
                  <SelectItem value="createdAt">Date Added</SelectItem>
                </SelectContent>
              </Select>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => setOrder(order === "asc" ? "desc" : "asc")}
              >
                <ArrowUpDown className="h-3 w-3" />
              </Button>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={exportCsv} disabled={!leads || leads.length === 0}>
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
            <Link href="/scan">
              <Button>
                <Radar className="h-4 w-4 mr-2" />
                New Scan
              </Button>
            </Link>
          </div>
        </div>

        {/* Table */}
        <div className="border rounded-md bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Business</TableHead>
                <TableHead>City</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Website</TableHead>
                <TableHead className="text-right">Score</TableHead>
                <TableHead>Stage</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-12 ml-auto" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                  </TableRow>
                ))
              ) : leads?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">
                    No leads found matching your criteria.
                  </TableCell>
                </TableRow>
              ) : (
                leads?.map((lead) => (
                  <TableRow key={lead.id} className="cursor-pointer hover:bg-muted/50 group">
                    <TableCell>
                      <Link href={`/leads/${lead.id}`} className="block">
                        <div className="font-medium text-foreground group-hover:text-primary transition-colors">
                          {lead.name}
                        </div>
                        <div className="text-xs text-muted-foreground">{lead.category}</div>
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/leads/${lead.id}`} className="block">{lead.city}</Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/leads/${lead.id}`} className="block">
                        {lead.rating ? (
                          <span className="flex items-center gap-1">
                            {lead.rating} <span className="text-xs text-muted-foreground">({lead.reviews})</span>
                          </span>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/leads/${lead.id}`} className="block">
                        {lead.phone ? (
                          <div className="flex items-center text-muted-foreground text-xs">
                            <Phone className="h-3 w-3 mr-1" /> {lead.phone}
                          </div>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/leads/${lead.id}`} className="block">
                        {lead.website ? (
                          <div className="flex items-center text-muted-foreground">
                            <Globe className="h-3 w-3 mr-1" /> Yes
                          </div>
                        ) : (
                          <Badge variant="destructive" className="bg-destructive/20 text-destructive hover:bg-destructive/30 border-none">
                            No Website
                          </Badge>
                        )}
                      </Link>
                    </TableCell>
                    <TableCell className="text-right">
                      <Link href={`/leads/${lead.id}`} className="block">
                        <span className="font-bold text-primary">{lead.score}</span>
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/leads/${lead.id}`} className="block">
                        <Badge variant="outline" className="capitalize">{lead.stage}</Badge>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </AppLayout>
  );
}
