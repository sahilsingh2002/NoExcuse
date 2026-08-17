import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Sparkles, PlusCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
  const [error, setError] = useState<string | null>(null);
  const [customMode, setCustomMode] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customDescription, setCustomDescription] = useState('');
  const [hoursPerDay, setHoursPerDay] = useState(1);
  const [targetDate, setTargetDate] = useState(today);

  useEffect(() => {
    const loadDomains = async () => {
      try {
        const data = await fetchGoalDomains();
        setDomains(data);
        if (data.length > 0) {
          setSelectedDomain(data[0].displayName.toUpperCase());
        }
      } catch (err) {
        setError('Unable to load goal domains right now.');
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
      if (customMode) {
        await createCustomGoal({
          title: customTitle,
          description: customDescription,
          domain: selectedDomain.toUpperCase(),
          targetDate,
          hoursPerDay,
        });
      } else {
        if (!selectedTemplateId) {
          throw new Error('Please choose a goal template.');
        }
        await createGoalFromTemplate(selectedTemplateId, targetDate, hoursPerDay);
      }

      setSuccess('Goal created successfully.');
      setTimeout(() => navigate('/home'), 900);
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Unable to create goal.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.12),_transparent_55%)] p-4 sm:p-8">
      <div className="mx-auto max-w-6xl">
        <Button variant="ghost" onClick={() => navigate('/home')} className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to home
        </Button>

        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <Card className="border-none shadow-xl shadow-slate-950/10 dark:bg-slate-900/80">
            <CardHeader>
              <div className="flex items-center gap-2 text-sm font-medium text-sky-600">
                <Sparkles className="h-4 w-4" />
                Create a new goal
              </div>
              <CardTitle className="text-3xl">Turn your ambitions into a focused plan</CardTitle>
              <CardDescription>
                Choose a domain, pick a template, and turn it into a goal with a target date and time investment.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-3 sm:grid-cols-2">
                {domains.map((domain) => {
                  const isActive = selectedDomain === domain.displayName.toUpperCase();
                  return (
                    <button
                      key={domain.displayName}
                      type="button"
                      onClick={() => {
                        setSelectedDomain(domain.displayName.toUpperCase());
                        setCustomMode(false);
                      }}
                      className={`rounded-2xl border p-4 text-left transition ${isActive ? 'border-sky-500 bg-sky-500/10 shadow-sm' : 'border-slate-200 bg-white/70 hover:border-sky-300 dark:border-slate-700 dark:bg-slate-800/70'}`}
                    >
                      <div className="font-semibold">{domain.displayName}</div>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{domain.description}</p>
                    </button>
                  );
                })}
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
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <Loader2 className="h-4 w-4 animate-spin" /> Loading templates...
                </div>
              ) : !customMode && templates.length > 0 ? (
                <div className="space-y-3">
                  {templates.map((template) => (
                    <button
                      key={template.id}
                      type="button"
                      onClick={() => setSelectedTemplateId(template.id)}
                      className={`w-full rounded-2xl border p-4 text-left transition ${selectedTemplateId === template.id ? 'border-emerald-500 bg-emerald-500/10' : 'border-slate-200 bg-white/80 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800/70'}`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <div className="font-semibold">{template.title}</div>
                          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{template.description}</p>
                        </div>
                        {selectedTemplateId === template.id && <CheckCircle2 className="h-5 w-5 text-emerald-500" />}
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
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-sm text-slate-500 dark:border-slate-700">
                  No templates are available for this domain yet.
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl shadow-slate-950/10 dark:bg-slate-900/80">
            <CardHeader>
              <CardTitle className="text-2xl">Goal details</CardTitle>
              <CardDescription>Set the cadence and timeline so the goal feels actionable.</CardDescription>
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

              {selectedDomainMeta && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm dark:border-slate-700 dark:bg-slate-800/70">
                  <div className="font-semibold">{selectedDomainMeta.displayName}</div>
                  <p className="mt-1 text-slate-500 dark:text-slate-400">{selectedDomainMeta.description}</p>
                </div>
              )}

              {error && <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">{error}</div>}
              {success && <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-600">{success}</div>}

              <Button className="w-full" onClick={handleSubmit} disabled={submitting || (!customMode && !selectedTemplateId) || (customMode && (!customTitle || !customDescription))}>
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
