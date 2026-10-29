import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Sparkles, PlusCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createCustomGoal, createGoalFromTemplate, fetchGoalDomains, fetchGoalTemplatesByDomain, type GoalDomainOption, type GoalTemplate } from '@/lib/goals';
const today = new Date().toISOString().split('T')[0];

function GoalCreationPage() {
  const navigate = useNavigate();
  const [domains, setDomains] = useState<GoalDomainOption[]>([]);
  const [selectedDomain, setSelectedDomain] = useState<string>('');
  const [templates, setTemplates] = useState<GoalTemplate[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [customDomain, setCustomDomain] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [customMode, setCustomMode] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customDescription, setCustomDescription] = useState('');
  const [userCustomDescription, setUserCustomDescription] = useState('');
  const [hoursPerDay, setHoursPerDay] = useState(1);
  const [targetDate, setTargetDate] = useState(today);

  useEffect(() => {
    const loadDomains = async () => {
      try {
        const data = await fetchGoalDomains();
        setDomains(data);
        if (data.length > 0) {
          setSelectedDomain(data[0].displayName.toUpperCase());
          setCustomDomain(data[0].displayName.toUpperCase());
        }
      } catch (err) {
        setError('Unable to load goal domains right now.');
        console.log('Error fetching goal domains:', err);
      } finally {
        setLoading(false);
      }
    };

    loadDomains();
  }, []);

  useEffect(() => {
    const loadTemplates = async () => {
      if (!selectedDomain) return;
      setLoading(true);
      try {
        const data = await fetchGoalTemplatesByDomain(selectedDomain.toLowerCase());
        setTemplates(data);
        setSelectedTemplateId(data[0]?.id ?? null);
      } catch (err) {
        setTemplates([]);
        setSelectedTemplateId(null);
      } finally {
        setLoading(false);
      }
    };

    loadTemplates();
  }, [selectedDomain]);

  const selectedDomainMeta = useMemo(
    () => domains.find((domain) => domain.displayName.toUpperCase() === selectedDomain),
    [domains, selectedDomain]
  );

  const handleSubmit = async () => {
    setSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      let createdGoal: any = null;
      if (customMode) {
        if (!customTitle || !customTitle.trim() || !customDescription || !customDescription.trim()) {
          throw new Error('Please fill in all fields');
        }
        if (hoursPerDay < 1 || hoursPerDay > 24) {
          throw new Error('Hours per day must be between 1 and 24');
        }
        // Additional targetDate validation - should not be in the past
        const selectedDate = new Date(targetDate);
        const todayDate = new Date(today);
        if (selectedDate < todayDate) {
          throw new Error('Target date cannot be in the past');
        }
        createdGoal = await createCustomGoal({
          title: customTitle,
          description: customDescription,
          customDescription: userCustomDescription,
          domain: customDomain,
          targetDate,
          hoursPerDay,
        });
      } else {
        if (!selectedTemplateId) {
          throw new Error('Please choose a goal template.');
        }
        createdGoal = await createGoalFromTemplate(selectedTemplateId, targetDate, hoursPerDay, userCustomDescription);
      }

      setSuccess('Goal created successfully! Opening curriculum...');
      // Reset form fields for next goal creation
      setCustomTitle('');
      setCustomDescription('');
      setUserCustomDescription('');
      setHoursPerDay(1);
      setTargetDate(today);
      setSelectedTemplateId(null);
      setCustomMode(false);
      const targetPath = createdGoal?.id ? `/goals/${createdGoal.id}` : '/home';
      setTimeout(() => navigate(targetPath), 800);
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Unable to create goal.');
      console.log('Error creating goal:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 sm:p-8 relative">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_10%,hsl(var(--primary)/0.06),transparent_50%),radial-gradient(circle_at_70%_80%,hsl(var(--accent)/0.04),transparent_50%)] pointer-events-none" />
      <div className="mx-auto max-w-6xl relative z-10">
        <Button variant="ghost" onClick={() => navigate('/home')} className="mb-6 hover:bg-secondary">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to home
        </Button>

        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <Card className="border border-border bg-card shadow-sm">
            <CardHeader>
              <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                <Sparkles className="h-4 w-4" />
                Create a new goal
              </div>
              <CardTitle className="text-3xl font-heading tracking-tight">Turn your ambitions into a focused plan</CardTitle>
              <CardDescription className="text-muted-foreground">
                Choose a domain, pick a template, and turn it into a goal with a target date and time investment.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-3 sm:grid-cols-2">
                {domains.length > 0 ? (
                  domains.map((domain) => {
                    const isActive = selectedDomain === domain.displayName.toUpperCase();
                    return (
                      <button
                        key={domain.displayName}
                        type="button"
                        onClick={() => {
                          setSelectedDomain(domain.displayName.toUpperCase());
                          setCustomMode(false);
                        }}
                        className={`rounded-2xl border p-4 text-left transition ${isActive ? 'border-primary bg-primary/10 shadow-sm' : 'border-border bg-secondary/50 hover:border-primary/50'}`}
                      >
                        <div className="font-semibold text-foreground">{domain.displayName}</div>
                        <p className="mt-1 text-sm text-muted-foreground">{domain.description}</p>
                      </button>
                    );
                  })
                ) : (
                  <div className="col-span-2 text-center py-8">
                    {error ? (
                      <p className="text-destructive">Unable to load goal domains</p>
                    ) : (
                      <p className="text-muted-foreground">No goal domains available</p>
                    )}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button type="button" variant={customMode ? 'default' : 'outline'} onClick={() => setCustomMode(true)}>
                  <PlusCircle className="mr-2 h-4 w-4" /> Create custom goal
                </Button>
                <Button type="button" variant={!customMode ? 'default' : 'outline'} onClick={() => setCustomMode(false)}>
                  Use a template
                </Button>
              </div>

              {loading ? (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" /> Loading templates...
                </div>
              ) : !customMode && templates.length > 0 ? (
                <div className="space-y-3">
                  {templates.map((template) => (
                    <button
                      key={template.id}
                      type="button"
                      onClick={() => setSelectedTemplateId(template.id)}
                      className={`w-full rounded-2xl border p-4 text-left transition ${selectedTemplateId === template.id ? 'border-success bg-success/10' : 'border-border bg-secondary/30 hover:border-border/80'}`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <div className="font-semibold text-foreground">{template.title}</div>
                          <p className="mt-1 text-sm text-muted-foreground">{template.description}</p>
                        </div>
                        {selectedTemplateId === template.id && <CheckCircle2 className="h-5 w-5 text-success" />}
                      </div>
                    </button>
                  ))}
                </div>
              ) : customMode ? (
                <div className="space-y-4">
                  <div className="grid gap-2">
                    <Label htmlFor="custom-title">Goal title</Label>
                    <Input id="custom-title" value={customTitle} onChange={(e) => setCustomTitle(e.target.value)} placeholder="e.g. Learn React deeply" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="custom-description">Goal description</Label>
                    <Input id="custom-description" value={customDescription} onChange={(e) => setCustomDescription(e.target.value)} placeholder="What do you want to achieve?" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="custom-domain">Domain</Label>
                    <Select value={customDomain} onValueChange={setCustomDomain}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select a domain" />
                      </SelectTrigger>
                      <SelectContent>
                        {domains.map((domain) => (
                          <SelectItem key={domain.displayName} value={domain.displayName.toUpperCase()}>
                            {domain.displayName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-border p-6 text-sm text-muted-foreground">
                  No templates are available for this domain yet.
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border border-border bg-card shadow-sm h-fit">
            <CardHeader>
              <CardTitle className="text-2xl font-heading tracking-tight">Goal details</CardTitle>
              <CardDescription className="text-muted-foreground">Set the cadence and timeline so the goal feels actionable.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid gap-2">
                <Label htmlFor="target-date">Target date</Label>
                <Input id="target-date" type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} min={today} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="hours-per-day">Hours per day</Label>
                <Input id="hours-per-day" type="number" min="1" max="24" value={hoursPerDay} onChange={(e) => setHoursPerDay(Number(e.target.value))} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="user-custom-description">Custom Targets / Schedule</Label>
                <Input id="user-custom-description" value={userCustomDescription} onChange={(e) => setUserCustomDescription(e.target.value)} placeholder="What are your major targets or schedule?" />
              </div>

              {selectedDomainMeta && (
                <div className="rounded-2xl border border-border bg-secondary/50 p-4 text-sm">
                  <div className="font-semibold text-foreground">{selectedDomainMeta.displayName}</div>
                  <p className="mt-1 text-muted-foreground">{selectedDomainMeta.description}</p>
                </div>
              )}

              {error && <div className="rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}
              {success && <div className="rounded-xl border border-success/20 bg-success/10 p-3 text-sm text-success">{success}</div>}

              <Button 
                className="w-full h-12 font-semibold bg-primary hover:bg-primary/90 text-primary-foreground transition-all duration-300 rounded-full mt-4" 
                onClick={handleSubmit} 
                disabled={submitting}
              >
                {submitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Creating...</> : 'Create goal'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default GoalCreationPage;
