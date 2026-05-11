import { useState } from "react";
import { AppLayout } from "@/components/layout/app-layout";
import { useListScans, useGetScan, getGetScanQueryKey, useClearScans, getListLeadsQueryKey, getGetStatsQueryKey, getGetPipelineQueryKey } from "@workspace/api-client-react";
import { format } from "date-fns";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useDemoMode } from "@/hooks/use-demo-mode";
import { Eye, Search, History, Calendar, MapPin, Tag, Copy, Check, Phone, Map, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function Scans() {
  const { showDemo } = useDemoMode();
  const { toast } = useToast();
  const { data: scans, isLoading } = useListScans({ excludeDemo: !showDemo });
  const [selectedScanId, setSelectedScanId] = useState<number | null>(null);

  const { data: scanDetail, isLoading: isLoadingDetail } = useGetScan(
    selectedScanId as number,
    { query: { enabled: !!selectedScanId, queryKey: getGetScanQueryKey(selectedScanId as number) } }
  );

  const clearData = useClearScans();
  const queryClient = useQueryClient();

  const handleClear = () => {
    clearData.mutate(undefined, {
      onSuccess: () => {
        toast({ title: "History cleared", description: "All scan data and leads have been deleted." });
        queryClient.invalidateQueries({ queryKey: [["listScans"]] });
        queryClient.invalidateQueries({ queryKey: getListLeadsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetPipelineQueryKey() });
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to clear history", variant: "destructive" });
      }
    });
  };

  return (
    <AppLayout title="Scan History">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Discovery History</h2>
            <p className="text-muted-foreground">
              Review and manage your past business discovery scans.
            </p>
          </div>
          
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" className="text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/20">
                <Trash2 className="mr-2 h-4 w-4" /> Clear All History
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="border-border/40 bg-card/90 backdrop-blur-xl">
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete all scan history, leads, and associated messages.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleClear} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Delete Everything
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        <Card className="border-border/40 bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <History className="h-5 w-5 text-primary" />
              Past Scans
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-2">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>City</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Source</TableHead>
                    <TableHead className="text-right">Results</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {scans?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No scan history found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    scans?.map((scan) => (
                      <TableRow key={scan.id} className="group hover:bg-muted/30 transition-colors">
                        <TableCell className="font-medium">
                          {format(new Date(scan.createdAt), "MMM d, yyyy HH:mm")}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                            {scan.city}
                            {scan.country && <span className="text-muted-foreground">, {scan.country}</span>}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5">
                            <Tag className="h-3.5 w-3.5 text-muted-foreground" />
                            {scan.category || "Any"}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="capitalize text-[10px] h-5 px-1.5 bg-primary/10 text-primary border-primary/20">
                            {scan.source.replace("_", " ")}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex flex-col items-end">
                            <span className="font-semibold text-primary">{scan.savedCount}</span>
                            <span className="text-[10px] text-muted-foreground">found {scan.foundCount}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedScanId(scan.id)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            View Leads
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={!!selectedScanId} onOpenChange={(open) => !open && setSelectedScanId(null)}>
        <DialogContent className="max-w-4xl max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Search className="h-5 w-5 text-primary" />
              Leads from {scanDetail?.city} ({scanDetail?.category || "General"})
            </DialogTitle>
          </DialogHeader>
          
          <div className="flex-1 overflow-y-auto mt-4">
            {isLoadingDetail ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Business Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Address</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Coordinates</TableHead>
                    <TableHead className="text-right">Score</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {scanDetail?.leads.map((lead) => (
                    <TableRow key={lead.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          {lead.name}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-4 w-4"
                            onClick={() => {
                              navigator.clipboard.writeText(lead.name);
                              toast({ description: "Business name copied!" });
                            }}
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">{lead.category}</TableCell>
                      <TableCell className="max-w-[200px] truncate text-xs">{lead.address}</TableCell>
                      <TableCell className="text-xs">
                        {lead.phone ? (
                          <div className="flex items-center gap-1 group/copy">
                            <span>{lead.phone}</span>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-4 w-4 opacity-0 group-hover/copy:opacity-100 transition-opacity"
                              onClick={() => {
                                navigator.clipboard.writeText(lead.phone!);
                                toast({ description: "Phone number copied!" });
                              }}
                            >
                              <Copy className="h-2.5 w-2.5" />
                            </Button>
                          </div>
                        ) : (
                          "—"
                        )}
                      </TableCell>
                      <TableCell className="text-xs">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-1.5 group/copy">
                            <span className="text-[10px] text-muted-foreground w-6">Lat:</span>
                            <span>{lead.latitude?.toFixed(4) ?? "—"}</span>
                            {lead.latitude && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-4 w-4 opacity-0 group-hover/copy:opacity-100 transition-opacity"
                                onClick={() => {
                                  navigator.clipboard.writeText(String(lead.latitude));
                                  toast({ description: "Latitude copied!" });
                                }}
                              >
                                <Copy className="h-2.5 w-2.5" />
                              </Button>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 group/copy">
                            <span className="text-[10px] text-muted-foreground w-6">Lng:</span>
                            <span>{lead.longitude?.toFixed(4) ?? "—"}</span>
                            {lead.longitude && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-4 w-4 opacity-0 group-hover/copy:opacity-100 transition-opacity"
                                onClick={() => {
                                  navigator.clipboard.writeText(String(lead.longitude));
                                  toast({ description: "Longitude copied!" });
                                }}
                              >
                                <Copy className="h-2.5 w-2.5" />
                              </Button>
                            )}
                          </div>
                          {lead.mapUrl && (
                            <a
                              href={lead.mapUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-1 inline-flex items-center gap-1 text-[10px] text-primary hover:underline"
                            >
                              <Map className="h-2.5 w-2.5" /> View on Map
                            </a>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant={lead.score > 70 ? "default" : "secondary"}>
                          {lead.score}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
