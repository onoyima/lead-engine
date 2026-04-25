import { useQueryClient } from "@tanstack/react-query";
import {
  useGetStats,
  getGetStatsQueryKey,
  useRunFollowups,
  getListLeadsQueryKey,
} from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/app-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Clock, Play, CheckCircle2 } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";

export default function Followups() {
  const { data: stats, isLoading } = useGetStats();
  const runFollowups = useRunFollowups();
  const qc = useQueryClient();
  const { toast } = useToast();

  const onRun = () => {
    runFollowups.mutate(undefined, {
      onSuccess: (data) => {
        toast({
          title: "Follow-ups processed",
          description: `${data.sent} of ${data.processed} follow-up message${data.processed === 1 ? "" : "s"} sent.`,
        });
        qc.invalidateQueries({ queryKey: getGetStatsQueryKey() });
        qc.invalidateQueries({ queryKey: getListLeadsQueryKey() });
      },
    });
  };

  return (
    <AppLayout title="Follow-ups">
      <div className="space-y-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" /> Automated outreach
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Sends every follow-up whose scheduled time has arrived.
              </p>
            </div>
            <Button onClick={onRun} disabled={runFollowups.isPending}>
              <Play className="h-4 w-4 mr-2" />
              Run due follow-ups now
            </Button>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Upcoming follow-ups</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : (stats?.upcomingFollowups ?? []).length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Nothing scheduled. Open a lead to schedule one.
              </p>
            ) : (
              <div className="space-y-2">
                {stats?.upcomingFollowups.map((f) => (
                  <Link key={f.id} href={`/leads/${f.leadId}`}>
                    <div className="flex items-center justify-between border rounded-md p-3 hover:border-primary/50 transition-colors cursor-pointer">
                      <div>
                        <p className="font-medium text-sm">Lead #{f.leadId}</p>
                        <p className="text-xs text-muted-foreground">
                          {f.message ?? "Just checking if you saw my message."}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        {f.sent ? (
                          <Badge variant="outline" className="text-primary border-primary/40">
                            <CheckCircle2 className="h-3 w-3 mr-1" /> Sent
                          </Badge>
                        ) : (
                          <Badge variant="outline">
                            {new Date(f.scheduledAt).toLocaleString()}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
