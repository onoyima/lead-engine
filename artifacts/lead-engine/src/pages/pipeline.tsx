import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetPipeline,
  getGetPipelineQueryKey,
  useUpdateLead,
  getGetStatsQueryKey,
  getListLeadsQueryKey,
} from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/app-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { useDemoMode } from "@/hooks/use-demo-mode";

const STAGES = ["new", "contacted", "replied", "interested", "closed", "lost"];

export default function Pipeline() {
  const { showDemo } = useDemoMode();
  const { data: pipeline, isLoading } = useGetPipeline({ excludeDemo: !showDemo });
  const updateLead = useUpdateLead();
  const qc = useQueryClient();
  const { toast } = useToast();

  const onMove = (id: number, stage: string) => {
    updateLead.mutate(
      { id, data: { stage } },
      {
        onSuccess: () => {
          toast({ title: "Stage updated", description: `Moved to ${stage}.` });
          qc.invalidateQueries({ queryKey: getGetPipelineQueryKey() });
          qc.invalidateQueries({ queryKey: getListLeadsQueryKey() });
          qc.invalidateQueries({ queryKey: getGetStatsQueryKey() });
        },
      },
    );
  };

  return (
    <AppLayout title="Pipeline">
      <div className="grid grid-flow-col auto-cols-[minmax(280px,1fr)] gap-4 overflow-x-auto pb-4">
        {isLoading
          ? STAGES.map((s) => (
              <Card key={s}>
                <CardHeader>
                  <CardTitle className="text-sm capitalize">{s}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Skeleton className="h-20 w-full" />
                  <Skeleton className="h-20 w-full" />
                </CardContent>
              </Card>
            ))
          : pipeline?.map((column) => (
              <Card key={column.stage} className="bg-card/60 border-border">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center justify-between">
                    <span className="capitalize tracking-wide">{column.label}</span>
                    <Badge variant="outline">{column.count}</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 max-h-[calc(100vh-220px)] overflow-y-auto">
                  {column.leads.length === 0 && (
                    <p className="text-xs text-muted-foreground italic">
                      No leads in this stage.
                    </p>
                  )}
                  {column.leads.map((lead) => (
                    <motion.div
                      key={lead.id}
                      layout
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="border rounded-md p-3 bg-background hover:border-primary/50 transition-colors"
                    >
                      <Link href={`/leads/${lead.id}`}>
                        <div className="cursor-pointer">
                          <p className="font-medium text-sm truncate">{lead.name}</p>
                          <p className="text-xs text-muted-foreground truncate">
                            {lead.city ?? "—"} · {lead.category ?? "—"}
                          </p>
                          <div className="flex items-center justify-between mt-2 text-xs">
                            <span className="font-bold text-primary">Score {lead.score}</span>
                            {!lead.website && (
                              <Badge className="bg-destructive/20 text-destructive border-none text-[10px]">
                                no site
                              </Badge>
                            )}
                          </div>
                        </div>
                      </Link>
                      <Select
                        value={lead.stage}
                        onValueChange={(v) => onMove(lead.id, v)}
                      >
                        <SelectTrigger className="h-7 text-xs mt-2">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {STAGES.map((s) => (
                            <SelectItem key={s} value={s} className="capitalize">
                              {s}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </motion.div>
                  ))}
                </CardContent>
              </Card>
            ))}
      </div>
    </AppLayout>
  );
}
