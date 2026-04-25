import { useState, useEffect } from "react";
import { useParams, useLocation, Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetLead,
  getGetLeadQueryKey,
  useUpdateLead,
  useDeleteLead,
  useSendMessage,
  useScheduleFollowup,
  getGetStatsQueryKey,
  getListLeadsQueryKey,
  getGetPipelineQueryKey,
} from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/app-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import {
  Star,
  Globe,
  Phone,
  MapPin,
  MessageSquare,
  Clock,
  Trash2,
  ExternalLink,
  Save,
  Send,
  CheckCircle2,
  ArrowLeft,
} from "lucide-react";

const STAGES = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "replied", label: "Replied" },
  { value: "interested", label: "Interested" },
  { value: "closed", label: "Closed" },
  { value: "lost", label: "Lost" },
];

const TEMPLATES = [
  {
    label: "Initial outreach",
    text: "Hello, I saw your business on Google and noticed your amazing reviews. I noticed you don't have a website yet — that means some customers may not find you online. I created a quick demo website for your business. Can I send it?",
  },
  { label: "Day 2 nudge",     text: "Just checking if you saw my message." },
  { label: "Day 5 reminder",  text: "I'd love to show you the demo I created." },
  { label: "Day 10 close",    text: "Let me know if you'd like it deployed." },
];

export default function LeadDetail() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data: lead, isLoading } = useGetLead(id, {
    query: { enabled: Number.isFinite(id) && id > 0, queryKey: getGetLeadQueryKey(id) },
  });

  const updateLead = useUpdateLead();
  const deleteLead = useDeleteLead();
  const sendMessage = useSendMessage();
  const scheduleFollowup = useScheduleFollowup();

  const [notes, setNotes] = useState("");
  const [draft, setDraft] = useState(TEMPLATES[0].text);
  const [followupDays, setFollowupDays] = useState<number>(2);

  useEffect(() => {
    if (lead?.notes != null) setNotes(lead.notes);
  }, [lead?.notes]);

  const invalidateAll = () => {
    qc.invalidateQueries({ queryKey: getGetLeadQueryKey(id) });
    qc.invalidateQueries({ queryKey: getListLeadsQueryKey() });
    qc.invalidateQueries({ queryKey: getGetStatsQueryKey() });
    qc.invalidateQueries({ queryKey: getGetPipelineQueryKey() });
  };

  const onChangeStage = (stage: string) => {
    updateLead.mutate(
      { id, data: { stage } },
      {
        onSuccess: () => {
          toast({ title: "Stage updated", description: `Moved to ${stage}.` });
          invalidateAll();
        },
      },
    );
  };

  const onSaveNotes = () => {
    updateLead.mutate(
      { id, data: { notes } },
      {
        onSuccess: () => {
          toast({ title: "Notes saved" });
          invalidateAll();
        },
      },
    );
  };

  const onSend = () => {
    if (!draft.trim()) return;
    sendMessage.mutate(
      { id, data: { message: draft, channel: "whatsapp", direction: "outbound" } },
      {
        onSuccess: () => {
          toast({ title: "Message sent", description: "Outbound WhatsApp logged." });
          setDraft(TEMPLATES[0].text);
          invalidateAll();
        },
      },
    );
  };

  const onSchedule = () => {
    scheduleFollowup.mutate(
      { id, data: { daysFromNow: followupDays, message: TEMPLATES[Math.min(followupDays - 1, TEMPLATES.length - 1)]?.text } },
      {
        onSuccess: () => {
          toast({ title: "Follow-up scheduled", description: `In ${followupDays} day${followupDays === 1 ? "" : "s"}.` });
          invalidateAll();
        },
      },
    );
  };

  const onDelete = () => {
    deleteLead.mutate(
      { id },
      {
        onSuccess: () => {
          toast({ title: "Lead deleted" });
          invalidateAll();
          setLocation("/leads");
        },
      },
    );
  };

  if (isLoading || !lead) {
    return (
      <AppLayout title="Lead">
        <div className="space-y-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title={lead.name}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Link href="/leads">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" /> Back to leads
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <Link href={`/demo/${lead.id}`}>
              <Button variant="outline" size="sm">
                <ExternalLink className="h-4 w-4 mr-2" /> View demo site
              </Button>
            </Link>
            <Button variant="ghost" size="sm" onClick={onDelete} className="text-destructive hover:text-destructive">
              <Trash2 className="h-4 w-4 mr-2" /> Delete
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
              <div>
                <CardTitle className="text-2xl">{lead.name}</CardTitle>
                <p className="text-muted-foreground text-sm mt-1">
                  {lead.category ?? "—"}
                </p>
                <div className="flex flex-wrap items-center gap-3 mt-3 text-sm">
                  {lead.rating && (
                    <span className="flex items-center gap-1">
                      <Star className="h-4 w-4 text-primary" />
                      <strong>{lead.rating}</strong>
                      <span className="text-muted-foreground">({lead.reviews ?? 0} reviews)</span>
                    </span>
                  )}
                  {!lead.website ? (
                    <Badge className="bg-destructive/20 text-destructive border-none">
                      No website
                    </Badge>
                  ) : (
                    <a
                      href={lead.website}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1 text-muted-foreground hover:text-foreground"
                    >
                      <Globe className="h-4 w-4" /> Website
                    </a>
                  )}
                  {lead.phone && (
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <Phone className="h-4 w-4" /> {lead.phone}
                    </span>
                  )}
                </div>
                {lead.address && (
                  <p className="flex items-center gap-1 text-sm text-muted-foreground mt-2">
                    <MapPin className="h-4 w-4" /> {lead.address}
                  </p>
                )}
              </div>
              <div className="flex flex-col items-start md:items-end gap-3">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Score</p>
                  <p className="text-3xl font-bold text-primary">{lead.score}</p>
                </div>
                <Select value={lead.stage} onValueChange={onChangeStage}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STAGES.map((s) => (
                      <SelectItem key={s.value} value={s.value}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
        </Card>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Send className="h-4 w-4 text-primary" /> Outreach
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {TEMPLATES.map((t) => (
                  <Button
                    key={t.label}
                    variant="outline"
                    size="sm"
                    onClick={() => setDraft(t.text)}
                  >
                    {t.label}
                  </Button>
                ))}
              </div>
              <Textarea
                rows={5}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Type your message..."
              />
              <div className="flex justify-end">
                <Button onClick={onSend} disabled={sendMessage.isPending || !draft.trim()}>
                  <Send className="h-4 w-4 mr-2" />
                  Send WhatsApp message
                </Button>
              </div>

              <Separator />

              <div>
                <p className="text-sm font-medium mb-2 flex items-center gap-2">
                  <Clock className="h-4 w-4 text-primary" /> Schedule a follow-up
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {[2, 5, 10].map((d) => (
                    <Button
                      key={d}
                      size="sm"
                      variant={followupDays === d ? "default" : "outline"}
                      onClick={() => setFollowupDays(d)}
                    >
                      Day +{d}
                    </Button>
                  ))}
                  <Button size="sm" onClick={onSchedule} disabled={scheduleFollowup.isPending}>
                    Schedule
                  </Button>
                </div>
              </div>

              <Separator />

              <div>
                <p className="text-sm font-medium mb-2">Notes</p>
                <Textarea
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Internal notes about this lead..."
                />
                <div className="flex justify-end mt-2">
                  <Button variant="outline" size="sm" onClick={onSaveNotes} disabled={updateLead.isPending}>
                    <Save className="h-4 w-4 mr-2" /> Save notes
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-primary" /> Activity
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <section>
                <p className="text-xs uppercase tracking-wide text-muted-foreground mb-2">
                  Messages ({lead.messages?.length ?? 0})
                </p>
                <div className="space-y-3 max-h-[260px] overflow-y-auto pr-1">
                  {(lead.messages ?? []).length === 0 && (
                    <p className="text-sm text-muted-foreground">No messages yet.</p>
                  )}
                  {(lead.messages ?? []).map((m) => (
                    <div
                      key={m.id}
                      className={`p-3 rounded-md text-sm border ${
                        m.direction === "outbound"
                          ? "bg-primary/5 border-primary/30"
                          : "bg-muted border-border"
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                        <span className="capitalize">{m.direction} · {m.channel}</span>
                        <span>{new Date(m.sentAt).toLocaleString()}</span>
                      </div>
                      <p className="whitespace-pre-wrap">{m.message}</p>
                    </div>
                  ))}
                </div>
              </section>

              <Separator />

              <section>
                <p className="text-xs uppercase tracking-wide text-muted-foreground mb-2">
                  Follow-ups ({lead.followups?.length ?? 0})
                </p>
                <div className="space-y-2">
                  {(lead.followups ?? []).length === 0 && (
                    <p className="text-sm text-muted-foreground">No follow-ups scheduled.</p>
                  )}
                  {(lead.followups ?? []).map((f) => (
                    <div
                      key={f.id}
                      className="flex items-center justify-between text-sm border rounded-md p-2"
                    >
                      <div>
                        <p className="font-medium">
                          {new Date(f.scheduledAt).toLocaleString()}
                        </p>
                        {f.message && (
                          <p className="text-xs text-muted-foreground">{f.message}</p>
                        )}
                      </div>
                      {f.sent ? (
                        <Badge variant="outline" className="text-primary border-primary/40">
                          <CheckCircle2 className="h-3 w-3 mr-1" /> Sent
                        </Badge>
                      ) : (
                        <Badge variant="outline">Pending</Badge>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
