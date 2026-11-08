import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  ArrowRight, 
  Sparkles, 
  Check, 
  Loader2, 
  Target, 
  Zap, 
  Briefcase, 
  Calendar, 
  Clock, 
  Sliders 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { 
  createCustomGoal, 
  createGoalFromTemplate, 
  fetchGoalDomains, 
  fetchGoalTemplatesByDomain, 
  type GoalDomainOption, 
  type GoalTemplate 
} from '@/lib/goals';

const today = new Date().toISOString().split('T')[0];

const DOMAIN_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  INTERVIEW_PREP: Target,
  LEARN_TECHNOLOGY: Zap,
  CAREER_SWITCH: Briefcase,
};

const STEPS = [
  { id: 1, label: 'Domain', title: 'Choose Domain' },
  { id: 2, label: 'Outcome', title: 'Define Outcome' },
  { id: 3, label: 'Current State', title: 'Baseline' },
  { id: 4, label: 'Constraints', title: 'Schedule & Review' },
];

export function GoalCreationPage() {
  const navigate = useNavigate();

  // Wizard Step State
  const [currentStep, setCurrentStep] = useState(1);

  // Step 1: Domain
  const [domains, setDomains] = useState<GoalDomainOption[]>([]);
  const [selectedDomain, setSelectedDomain] = useState<string>('INTERVIEW_PREP');
  const [customDomainName, setCustomDomainName] = useState<string>('');
  const [isCustomDomain, setIsCustomDomain] = useState<boolean>(false);

  // Step 2: Outcome
  const [templates, setTemplates] = useState<GoalTemplate[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<number | null>(null);
  const [useTemplate, setUseTemplate] = useState<boolean>(true);
  const [customTitle, setCustomTitle] = useState('');
  const [customDescription, setCustomDescription] = useState('');

  // Step 3: Current State (Differentiator)
  const [dsaLevel, setDsaLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Intermediate');
  const [systemDesignLevel, setSystemDesignLevel] = useState<'None' | 'Basics' | 'Production'>('Basics');
  const [primaryLanguage, setPrimaryLanguage] = useState<string>('Java');
  const [techFamiliarity, setTechFamiliarity] = useState<string>('Working knowledge');
  const [backgroundNotes, setBackgroundNotes] = useState<string>('');

  // Step 4: Constraints
  const [targetDate, setTargetDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 45); // default 45 days
    return d.toISOString().split('T')[0];
  });
  const [hoursPerDay, setHoursPerDay] = useState<number>(2);
  const [scheduleNotes, setScheduleNotes] = useState<string>('');

  // Loading & Submission State
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdGoalData, setCreatedGoalData] = useState<any | null>(null);

  // Fetch Domains
  useEffect(() => {
    const loadDomains = async () => {
      try {
        const data = await fetchGoalDomains();
        setDomains(data);
        if (data.length > 0) {
          setSelectedDomain(data[0].displayName.toUpperCase());
        }
      } catch (err) {
        console.error('Error fetching goal domains:', err);
        setError('Unable to load goal domains right now.');
      } finally {
        setLoading(false);
      }
    };
    loadDomains();
  }, []);

  // Fetch Templates when Domain changes
  useEffect(() => {
    if (!selectedDomain || isCustomDomain) {
      setTemplates([]);
      setSelectedTemplateId(null);
      return;
    }

    const loadTemplates = async () => {
      setLoading(true);
      try {
        const data = await fetchGoalTemplatesByDomain(selectedDomain.toLowerCase());
        setTemplates(data);
        if (data.length > 0) {
          setSelectedTemplateId(data[0].id);
          setUseTemplate(true);
        } else {
          setSelectedTemplateId(null);
          setUseTemplate(false);
        }
      } catch (err) {
        setTemplates([]);
        setSelectedTemplateId(null);
        setUseTemplate(false);
      } finally {
        setLoading(false);
      }
    };

    loadTemplates();
  }, [selectedDomain, isCustomDomain]);

  const selectedTemplate = useMemo(
    () => templates.find((t) => t.id === selectedTemplateId) || null,
    [templates, selectedTemplateId]
  );

  // Compile structured current state description for backend
  const buildCustomDescription = () => {
    const parts: string[] = [];
    if (selectedDomain === 'INTERVIEW_PREP') {
      parts.push(`DSA: ${dsaLevel}`);
      parts.push(`System Design: ${systemDesignLevel}`);
      parts.push(`Language: ${primaryLanguage}`);
    } else if (selectedDomain === 'LEARN_TECHNOLOGY') {
      parts.push(`Familiarity: ${techFamiliarity}`);
    }
    if (backgroundNotes.trim()) {
      parts.push(`Baseline: ${backgroundNotes.trim()}`);
    }
    if (scheduleNotes.trim()) {
      parts.push(`Schedule: ${scheduleNotes.trim()}`);
    }
    return parts.join(' • ');
  };

  const handleNext = () => {
    setError(null);
    if (currentStep === 1) {
      if (isCustomDomain && !customDomainName.trim()) {
        setError('Please enter a name for your custom domain.');
        return;
      }
      setCurrentStep(2);
    } else if (currentStep === 2) {
      if (useTemplate) {
        if (!selectedTemplateId) {
          setError('Please select a curriculum template to continue.');
          return;
        }
      } else {
        if (!customTitle.trim()) {
          setError('Please enter a title for your goal.');
          return;
        }
        if (!customDescription.trim()) {
          setError('Please enter what you want to achieve.');
          return;
        }
      }
      setCurrentStep(3);
    } else if (currentStep === 3) {
      setCurrentStep(4);
    }
  };

  const handleBack = () => {
    setError(null);
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    } else {
      navigate('/home');
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setError(null);

    const compiledNotes = buildCustomDescription();
    const effectiveDomain = isCustomDomain ? customDomainName.trim().toUpperCase() : selectedDomain;

    try {
      let createdGoal: any = null;
      if (useTemplate && selectedTemplateId) {
        createdGoal = await createGoalFromTemplate(
          selectedTemplateId,
          targetDate,
          hoursPerDay,
          compiledNotes
        );
      } else {
        createdGoal = await createCustomGoal({
          title: customTitle.trim(),
          description: customDescription.trim(),
          customDescription: compiledNotes,
          domain: effectiveDomain,
          targetDate,
          hoursPerDay,
        });
      }

      setCreatedGoalData(createdGoal);
      toast.success("Goal plan created successfully! Curriculum generated.");
    } catch (err: any) {
      console.error('Error creating goal:', err);
      setError(err?.response?.data?.message || err?.message || 'Unable to create goal. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Completion Screen
  if (createdGoalData) {
    const goalTitle = createdGoalData.title || (useTemplate ? selectedTemplate?.title : customTitle);
    const goalId = createdGoalData.id;

    return (
      <div className="max-w-2xl mx-auto py-12 px-4 sm:px-6">
        <div className="bg-[#151821] border border-[#282E3B] rounded-2xl p-8 sm:p-10 text-center relative overflow-hidden">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#34D399]/10 border border-[#34D399]/20 text-[#34D399] mb-6">
            <Check className="h-7 w-7" />
          </div>

          <span className="text-[11px] font-bold uppercase tracking-wider text-[#8B7CFF] bg-[#24203C] px-3 py-1 rounded-full border border-[#8B7CFF]/30">
            Goal Ready
          </span>

          <h2 className="text-2xl sm:text-3xl font-semibold text-[#F4F5F8] mt-3 mb-2">
            Your execution plan is locked in.
          </h2>
          <p className="text-sm text-[#969DAD] max-w-md mx-auto mb-8">
            "{goalTitle}" is configured with a daily target of {hoursPerDay} hours towards {targetDate}.
          </p>

          <div className="bg-[#0D0F15] border border-[#202530] rounded-xl p-4 mb-8 text-left space-y-2.5 max-w-md mx-auto">
            <div className="flex justify-between text-xs">
              <span className="text-[#969DAD]">Domain</span>
              <span className="text-[#F4F5F8] font-medium">{isCustomDomain ? customDomainName : selectedDomain}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-[#969DAD]">Target Date</span>
              <span className="text-[#F4F5F8] font-medium">{targetDate}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-[#969DAD]">Daily Commitment</span>
              <span className="text-[#F4F5F8] font-medium">{hoursPerDay} hrs / day</span>
            </div>
          </div>

          <Button
            onClick={() => navigate(goalId ? `/goals/${goalId}` : '/home')}
            className="w-full sm:w-auto px-8 h-12 bg-[#8B7CFF] hover:bg-[#9B8EFF] text-[#090B10] font-semibold rounded-xl text-sm transition-all"
          >
            Start working towards your goal
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-8 sm:py-12 px-4 sm:px-6">
      {/* Top back button */}
      <button
        onClick={handleBack}
        className="inline-flex items-center gap-2 text-xs font-semibold text-[#969DAD] hover:text-[#F4F5F8] mb-6 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        {currentStep === 1 ? 'Back to Overview' : 'Previous Step'}
      </button>

      {/* Progress Step Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#8B7CFF]/15 border border-[#8B7CFF]/30 text-xs font-bold text-[#8B7CFF]">
              {currentStep}
            </span>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#8B7CFF]">
              Step {currentStep} of 4: {STEPS[currentStep - 1].title}
            </span>
          </div>
          <span className="text-xs text-[#969DAD]">
            {Math.round((currentStep / 4) * 100)}% Complete
          </span>
        </div>

        {/* Step indicator bar */}
        <div className="grid grid-cols-4 gap-2">
          {STEPS.map((s) => {
            const isCompleted = s.id < currentStep;
            const isCurrent = s.id === currentStep;
            return (
              <div
                key={s.id}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  isCompleted
                    ? 'bg-[#34D399]'
                    : isCurrent
                    ? 'bg-[#8B7CFF]'
                    : 'bg-[#202530]'
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* Error alert */}
      {error && (
        <div className="mb-6 p-3.5 rounded-xl border border-[#F87171]/20 bg-[#F87171]/10 text-xs text-[#F87171] font-medium flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError(null)} className="text-[#F87171] underline ml-2">
            Dismiss
          </button>
        </div>
      )}

      {/* Step Content Card */}
      <div className="bg-[#151821] border border-[#282E3B] rounded-2xl p-6 sm:p-8">
        {/* STEP 1: CHOOSE DOMAIN */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold text-[#F4F5F8]">
                Choose your execution domain
              </h2>
              <p className="text-xs sm:text-sm text-[#969DAD] mt-1">
                Select the category that best matches your target outcome.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {domains.map((domain) => {
                const domainKey = domain.displayName.toUpperCase();
                const isSelected = selectedDomain === domainKey && !isCustomDomain;
                const IconComponent = DOMAIN_ICONS[domainKey] || Target;

                return (
                  <div
                    key={domain.displayName}
                    onClick={() => {
                      setSelectedDomain(domainKey);
                      setIsCustomDomain(false);
                    }}
                    className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 select-none ${
                      isSelected
                        ? 'border-[#8B7CFF] bg-[#24203C]/40 ring-1 ring-[#8B7CFF]/50'
                        : 'border-[#282E3B] bg-[#1B1F2A]/60 hover:border-[#8B7CFF]/40 hover:bg-[#202533]'
                    }`}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <div
                        className={`p-2 rounded-lg ${
                          isSelected
                            ? 'bg-[#8B7CFF] text-[#090B10]'
                            : 'bg-[#202530] text-[#969DAD]'
                        }`}
                      >
                        <IconComponent className="h-4 w-4" />
                      </div>
                      <div className="font-semibold text-sm text-[#F4F5F8]">
                        {domain.displayName}
                      </div>
                    </div>
                    <p className="text-xs text-[#969DAD] line-clamp-2">
                      {domain.description}
                    </p>
                  </div>
                );
              })}

              {/* Custom Domain Option */}
              <div
                onClick={() => setIsCustomDomain(true)}
                className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 select-none ${
                  isCustomDomain
                    ? 'border-[#8B7CFF] bg-[#24203C]/40 ring-1 ring-[#8B7CFF]/50'
                    : 'border-[#282E3B] bg-[#1B1F2A]/60 hover:border-[#8B7CFF]/40 hover:bg-[#202533]'
                }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div
                    className={`p-2 rounded-lg ${
                      isCustomDomain
                        ? 'bg-[#8B7CFF] text-[#090B10]'
                        : 'bg-[#202530] text-[#969DAD]'
                    }`}
                  >
                    <Sliders className="h-4 w-4" />
                  </div>
                  <div className="font-semibold text-sm text-[#F4F5F8]">
                    Custom Domain
                  </div>
                </div>
                <p className="text-xs text-[#969DAD]">
                  Define a tailored domain category for unique projects.
                </p>
              </div>
            </div>

            {isCustomDomain && (
              <div className="pt-2">
                <Label htmlFor="custom-domain-name" className="text-xs text-[#969DAD] font-medium">
                  Custom Domain Name
                </Label>
                <Input
                  id="custom-domain-name"
                  value={customDomainName}
                  onChange={(e) => setCustomDomainName(e.target.value)}
                  placeholder="e.g. SYSTEM_DESIGN or FITNESS"
                  className="mt-1.5 h-10 bg-[#0D0F15] border-[#282E3B] text-[#F4F5F8] text-sm"
                />
              </div>
            )}
          </div>
        )}

        {/* STEP 2: DEFINE OUTCOME */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold text-[#F4F5F8]">
                What do you want to achieve?
              </h2>
              <p className="text-xs sm:text-sm text-[#969DAD] mt-1">
                Choose a structured curriculum template or define your own custom roadmap.
              </p>
            </div>

            {/* Mode Toggle */}
            <div className="flex items-center gap-2 p-1 bg-[#0D0F15] border border-[#282E3B] rounded-xl w-fit">
              <button
                type="button"
                onClick={() => setUseTemplate(true)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  useTemplate
                    ? 'bg-[#8B7CFF] text-[#090B10]'
                    : 'text-[#969DAD] hover:text-[#F4F5F8]'
                }`}
              >
                Curated Templates
              </button>
              <button
                type="button"
                onClick={() => setUseTemplate(false)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  !useTemplate
                    ? 'bg-[#8B7CFF] text-[#090B10]'
                    : 'text-[#969DAD] hover:text-[#F4F5F8]'
                }`}
              >
                Custom Goal
              </button>
            </div>

            {useTemplate ? (
              <div className="space-y-3">
                {loading ? (
                  <div className="flex items-center justify-center p-8 text-xs text-[#969DAD] gap-2">
                    <Loader2 className="h-4 w-4 animate-spin text-[#8B7CFF]" />
                    Loading curriculum templates...
                  </div>
                ) : templates.length > 0 ? (
                  templates.map((template) => {
                    const isSelected = selectedTemplateId === template.id;
                    return (
                      <div
                        key={template.id}
                        onClick={() => setSelectedTemplateId(template.id)}
                        className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 ${
                          isSelected
                            ? 'border-[#8B7CFF] bg-[#24203C]/40 ring-1 ring-[#8B7CFF]/50'
                            : 'border-[#282E3B] bg-[#1B1F2A]/60 hover:border-[#8B7CFF]/40'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <div className="font-semibold text-sm text-[#F4F5F8]">
                              {template.title}
                            </div>
                            <p className="text-xs text-[#969DAD] mt-1">
                              {template.description}
                            </p>
                          </div>
                          <div
                            className={`h-5 w-5 rounded-full border flex items-center justify-center shrink-0 ${
                              isSelected
                                ? 'border-[#8B7CFF] bg-[#8B7CFF] text-[#090B10]'
                                : 'border-[#282E3B]'
                            }`}
                          >
                            {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="p-6 text-center border border-dashed border-[#282E3B] rounded-xl text-xs text-[#969DAD]">
                    No templates available for this domain. Switch to "Custom Goal" to define your own.
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="custom-title" className="text-xs text-[#969DAD] font-medium">
                    Goal Title
                  </Label>
                  <Input
                    id="custom-title"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    placeholder="e.g. Crack FAANG SDE-2 Interview"
                    className="mt-1.5 h-10 bg-[#0D0F15] border-[#282E3B] text-[#F4F5F8] text-sm"
                  />
                </div>
                <div>
                  <Label htmlFor="custom-desc" className="text-xs text-[#969DAD] font-medium">
                    Outcome & Description
                  </Label>
                  <textarea
                    id="custom-desc"
                    value={customDescription}
                    onChange={(e) => setCustomDescription(e.target.value)}
                    placeholder="Describe what success looks like upon completing this goal..."
                    rows={3}
                    className="mt-1.5 w-full rounded-lg bg-[#0D0F15] border border-[#282E3B] p-3 text-sm text-[#F4F5F8] focus:border-[#8B7CFF] focus:outline-none transition-colors"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 3: CURRENT STATE BASELINE */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold text-[#F4F5F8]">
                Understand your current state
              </h2>
              <p className="text-xs sm:text-sm text-[#969DAD] mt-1">
                Provide your starting baseline so we can calibrate your execution pacing.
              </p>
            </div>

            {selectedDomain === 'INTERVIEW_PREP' ? (
              <div className="space-y-5">
                <div>
                  <label className="text-xs font-semibold text-[#969DAD] uppercase tracking-wider block mb-2">
                    DSA & LeetCode Proficiency
                  </label>
                  <div className="grid grid-cols-3 gap-2.5">
                    {(['Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setDsaLevel(lvl)}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          dsaLevel === lvl
                            ? 'border-[#8B7CFF] bg-[#24203C]/40 text-[#F4F5F8]'
                            : 'border-[#282E3B] bg-[#1B1F2A]/60 text-[#969DAD] hover:border-[#8B7CFF]/40'
                        }`}
                      >
                        <div className="font-semibold text-xs text-[#F4F5F8]">{lvl}</div>
                        <span className="text-[10px] text-[#969DAD] block mt-0.5">
                          {lvl === 'Beginner' ? '< 50 solved' : lvl === 'Intermediate' ? '100-250 solved' : '300+ solved'}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#969DAD] uppercase tracking-wider block mb-2">
                    System Design Knowledge
                  </label>
                  <div className="grid grid-cols-3 gap-2.5">
                    {(['None', 'Basics', 'Production'] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setSystemDesignLevel(lvl)}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          systemDesignLevel === lvl
                            ? 'border-[#8B7CFF] bg-[#24203C]/40 text-[#F4F5F8]'
                            : 'border-[#282E3B] bg-[#1B1F2A]/60 text-[#969DAD] hover:border-[#8B7CFF]/40'
                        }`}
                      >
                        <div className="font-semibold text-xs text-[#F4F5F8]">{lvl}</div>
                        <span className="text-[10px] text-[#969DAD] block mt-0.5">
                          {lvl === 'None' ? 'No prior exp' : lvl === 'Basics' ? 'Caching, Queues' : 'Distributed Sys'}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#969DAD] uppercase tracking-wider block mb-2">
                    Primary Coding Language
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {['Java', 'Python', 'C++', 'Go', 'TypeScript'].map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => setPrimaryLanguage(lang)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                          primaryLanguage === lang
                            ? 'border-[#8B7CFF] bg-[#8B7CFF] text-[#090B10]'
                            : 'border-[#282E3B] bg-[#1B1F2A]/60 text-[#969DAD] hover:text-[#F4F5F8]'
                        }`}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-[#969DAD] uppercase tracking-wider block mb-2">
                    Current Familiarity Level
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {[
                      { id: 'Complete beginner', desc: 'No prior exposure' },
                      { id: 'Followed tutorials', desc: 'Syntax and basics understood' },
                      { id: 'Working knowledge', desc: 'Can build small features' },
                      { id: 'Experienced engineer', desc: 'Looking to master architecture' },
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setTechFamiliarity(item.id)}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          techFamiliarity === item.id
                            ? 'border-[#8B7CFF] bg-[#24203C]/40 text-[#F4F5F8]'
                            : 'border-[#282E3B] bg-[#1B1F2A]/60 text-[#969DAD] hover:border-[#8B7CFF]/40'
                        }`}
                      >
                        <div className="font-semibold text-xs text-[#F4F5F8]">{item.id}</div>
                        <span className="text-[10px] text-[#969DAD] block mt-0.5">{item.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div>
              <Label htmlFor="baseline-notes" className="text-xs text-[#969DAD] font-medium">
                Additional Context / Target Focus (Optional)
              </Label>
              <Input
                id="baseline-notes"
                value={backgroundNotes}
                onChange={(e) => setBackgroundNotes(e.target.value)}
                placeholder="e.g. Target SDE-2 at Meta or Amazon in 60 days"
                className="mt-1.5 h-10 bg-[#0D0F15] border-[#282E3B] text-[#F4F5F8] text-sm"
              />
            </div>
          </div>
        )}

        {/* STEP 4: CONSTRAINTS & REVIEW */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold text-[#F4F5F8]">
                Set execution constraints & review
              </h2>
              <p className="text-xs sm:text-sm text-[#969DAD] mt-1">
                Establish your daily cadence to generate a structured timeline.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="target-date" className="text-xs text-[#969DAD] font-medium flex items-center gap-1.5 mb-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#8B7CFF]" />
                  Target Completion Date
                </Label>
                <Input
                  id="target-date"
                  type="date"
                  value={targetDate}
                  min={today}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="h-10 bg-[#0D0F15] border-[#282E3B] text-[#F4F5F8] text-sm"
                />
              </div>

              <div>
                <Label htmlFor="hours-per-day" className="text-xs text-[#969DAD] font-medium flex items-center gap-1.5 mb-1.5">
                  <Clock className="h-3.5 w-3.5 text-[#8B7CFF]" />
                  Daily Focus Commitment (Hours)
                </Label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4].map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => setHoursPerDay(h)}
                      className={`flex-1 h-10 rounded-lg text-xs font-semibold border transition-all ${
                        hoursPerDay === h
                          ? 'border-[#8B7CFF] bg-[#8B7CFF] text-[#090B10]'
                          : 'border-[#282E3B] bg-[#0D0F15] text-[#969DAD] hover:text-[#F4F5F8]'
                      }`}
                    >
                      {h}h
                    </button>
                  ))}
                  <Input
                    type="number"
                    min="1"
                    max="16"
                    value={hoursPerDay}
                    onChange={(e) => setHoursPerDay(Number(e.target.value))}
                    className="w-16 h-10 bg-[#0D0F15] border-[#282E3B] text-center text-[#F4F5F8] text-sm"
                  />
                </div>
              </div>
            </div>

            <div>
              <Label htmlFor="schedule-notes" className="text-xs text-[#969DAD] font-medium">
                Study Cadence / Routine (Optional)
              </Label>
              <Input
                id="schedule-notes"
                value={scheduleNotes}
                onChange={(e) => setScheduleNotes(e.target.value)}
                placeholder="e.g. 1 hour morning algorithms, 1 hour evening system design"
                className="mt-1.5 h-10 bg-[#0D0F15] border-[#282E3B] text-[#F4F5F8] text-sm"
              />
            </div>

            {/* Goal Plan Summary Card */}
            <div className="rounded-xl border border-[#282E3B] bg-[#0D0F15] p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-[#202530] pb-2.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#969DAD]">
                  Goal Plan Summary
                </span>
                <span className="text-[11px] font-bold text-[#8B7CFF] bg-[#24203C] px-2.5 py-0.5 rounded-full">
                  {isCustomDomain ? customDomainName : selectedDomain}
                </span>
              </div>

              <div>
                <div className="text-sm font-semibold text-[#F4F5F8]">
                  {useTemplate ? selectedTemplate?.title : customTitle || 'Untitled Custom Goal'}
                </div>
                <div className="text-xs text-[#969DAD] mt-0.5">
                  {useTemplate ? selectedTemplate?.description : customDescription}
                </div>
              </div>

              <div className="pt-2 border-t border-[#202530] flex flex-wrap gap-4 text-xs text-[#969DAD]">
                <div>
                  <span className="block text-[10px] uppercase text-[#70798B]">Target Date</span>
                  <span className="font-medium text-[#F4F5F8]">{targetDate}</span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-[#70798B]">Daily Effort</span>
                  <span className="font-medium text-[#F4F5F8]">{hoursPerDay} hrs / day</span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-[#70798B]">Baseline Notes</span>
                  <span className="font-medium text-[#F4F5F8]">{buildCustomDescription() || 'None'}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-6 border-t border-[#282E3B] mt-6">
          <Button
            type="button"
            variant="ghost"
            onClick={handleBack}
            className="text-xs text-[#969DAD] hover:text-[#F4F5F8] hover:bg-[#1B1F2A]"
          >
            {currentStep === 1 ? 'Cancel' : 'Back'}
          </Button>

          {currentStep < 4 ? (
            <Button
              type="button"
              onClick={handleNext}
              className="bg-[#8B7CFF] hover:bg-[#9B8EFF] text-[#090B10] font-semibold text-xs px-5 h-9 rounded-lg gap-1.5 transition-all"
            >
              Continue
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          ) : (
            <Button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="bg-[#8B7CFF] hover:bg-[#9B8EFF] text-[#090B10] font-semibold text-xs px-6 h-10 rounded-lg gap-2 transition-all shadow-md shadow-[#8B7CFF]/15"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating Roadmap...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Create Goal Plan
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export default GoalCreationPage;
