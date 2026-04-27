import { AppLayout } from "@/components/layout/app-layout";
import { useGetStats } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Users, CheckCircle, MessageSquare, AlertCircle, TrendingUp } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { useDemoMode } from "@/hooks/use-demo-mode";

export default function Dashboard() {
  const { showDemo } = useDemoMode();
  const { data: stats, isLoading } = useGetStats({ excludeDemo: !showDemo });

  return (
    <AppLayout title="Dashboard">
      <div className="space-y-6">
        {/* KPIs */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          <KpiCard
            title="Total Leads"
            value={stats?.totalLeads}
            icon={Users}
            isLoading={isLoading}
          />
          <KpiCard
            title="Contacted"
            value={stats?.contactedLeads}
            icon={MessageSquare}
            isLoading={isLoading}
          />
          <KpiCard
            title="Replied"
            value={stats?.repliedLeads}
            icon={CheckCircle}
            isLoading={isLoading}
          />
          <KpiCard
            title="Closed"
            value={stats?.closedLeads}
            icon={TrendingUp}
            isLoading={isLoading}
          />
          <KpiCard
            title="Avg Score"
            value={stats?.avgScore ? Math.round(stats.avgScore) : undefined}
            icon={AlertCircle}
            isLoading={isLoading}
            highlight={true}
          />
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Pipeline Distribution</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
              {isLoading ? (
                <Skeleton className="w-full h-full" />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats?.leadsByStage}>
                    <XAxis dataKey="stage" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
                    <Tooltip
                      cursor={{ fill: 'transparent' }}
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}
                    />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                      {stats?.leadsByStage?.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill="hsl(var(--primary))" />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          {/* Recent Leads */}
          <Card>
            <CardHeader>
              <CardTitle>Recent High-Scoring Leads</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-4">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ) : (
                <div className="space-y-4">
                  {stats?.recentLeads?.slice(0, 5).map((lead) => (
                    <Link key={lead.id} href={`/leads/${lead.id}`}>
                      <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
                        <div>
                          <p className="font-medium text-sm">{lead.name}</p>
                          <p className="text-xs text-muted-foreground">{lead.city}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          {!lead.website && (
                            <Badge variant="destructive" className="bg-destructive/20 text-destructive border-none">
                              No Website
                            </Badge>
                          )}
                          <div className="text-right">
                            <p className="text-sm font-bold text-primary">{lead.score}</p>
                            <p className="text-xs text-muted-foreground">Score</p>
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                  {stats?.recentLeads?.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-4">No recent leads found.</p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}

function KpiCard({ title, value, icon: Icon, isLoading, highlight }: { title: string; value?: number; icon: any; isLoading: boolean; highlight?: boolean }) {
  return (
    <Card className={highlight ? "border-primary bg-primary/5" : ""}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className={`h-4 w-4 ${highlight ? "text-primary" : "text-muted-foreground"}`} />
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-7 w-20" />
        ) : (
          <div className={`text-2xl font-bold ${highlight ? "text-primary" : ""}`}>
            {value !== undefined ? value : 0}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
