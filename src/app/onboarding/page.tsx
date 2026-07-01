"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { createClient } from '@/utils/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UserProfile } from '@/components/UserProfile';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { logAuditAction } from '@/utils/audit';

const MATTER_TYPES = [
  'Litigation',
  'Contract Review',
  'Corporate',
  'Property',
  'Criminal',
  'Civil'
];

const ANALYSIS_STAGES = [
  { id: 1, title: 'Extracting Document Text', description: 'Reading and indexing uploaded files.' },
  { id: 2, title: 'Identifying Parties', description: 'Finding individuals, organizations, and entities.' },
  { id: 3, title: 'Extracting Important Dates', description: 'Building a timeline of significant events.' },
  { id: 4, title: 'Detecting Legal References', description: 'Identifying clauses, sections, and citations.' },
  { id: 5, title: 'Building Case Context', description: 'Understanding relationships across documents.' },
  { id: 6, title: 'Preparing AI Assistant', description: 'Creating a searchable knowledge base.' },
];

export default function OnboardingPage() {
  const router = useRouter();
  const supabase = createClient();
  
  // Track which step we are on (1: Workspace, 2: Matter, 3: Upload, 4: Analysis)
  const [step, setStep] = useState(1);

  // --- Step 1 State ---
  const [role, setRole] = useState('Solo Lawyer');
  const [workspaceName, setWorkspaceName] = useState('Ravi Legal Practice');
  const [practiceArea, setPracticeArea] = useState('');
  const [isCreatingWorkspace, setIsCreatingWorkspace] = useState(false);
  const [organizationId, setOrganizationId] = useState<string | null>(null);
  
  const roles = ['Solo Lawyer', 'Law Firm', 'Corporate Legal Team'];
  const practiceAreas = ['Civil', 'Criminal', 'Corporate', 'Property', 'Family', 'Tax', 'General Practice'];

  // --- Step 2 State ---
  const [matterName, setMatterName] = useState('');
  const [clientName, setClientName] = useState('');
  const [matterType, setMatterType] = useState('');
  const [description, setDescription] = useState('');
  const [isCreatingMatter, setIsCreatingMatter] = useState(false);
  const [matterId, setMatterId] = useState<string | null>(null);

  const isStep2Valid = matterName.trim() !== '' && clientName.trim() !== '' && matterType !== '';

  // --- Step 3 State ---
  type UploadFileState = { id?: string; name: string; size: string; progress: number; complete: boolean; error?: string };
  const [uploadedFiles, setUploadedFiles] = useState<UploadFileState[]>([]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !matterId) {
      if (!matterId) toast.error('Matter ID is missing. Please create a case first.');
      return;
    }

    const filesToUpload = Array.from(e.target.files);
    
    // Create initial state for new files
    const newFilesState: UploadFileState[] = filesToUpload.map(file => ({
      name: file.name,
      size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
      progress: 0,
      complete: false
    }));

    // Append to existing state so UI updates immediately
    const startingIndex = uploadedFiles.length;
    setUploadedFiles(prev => [...prev, ...newFilesState]);

    for (let i = 0; i < filesToUpload.length; i++) {
      const file = filesToUpload[i];
      const stateIndex = startingIndex + i;

      try {
        // Visual progress simulation while uploading
        let progress = 10;
        setUploadedFiles(current => 
          current.map((f, idx) => idx === stateIndex ? { ...f, progress } : f)
        );

        const progressInterval = setInterval(() => {
          progress += Math.random() * 20;
          if (progress > 85) progress = 85; // Cap at 85 until truly done
          setUploadedFiles(current => 
            current.map((f, idx) => idx === stateIndex ? { ...f, progress } : f)
          );
        }, 500);

        // 1. Upload to Supabase Storage
        const fileExt = file.name.split('.').pop();
        const uuid = crypto.randomUUID();
        const orgPath = organizationId || 'unknown-org';
        const storagePath = `${orgPath}/${uuid}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;

        const { data: storageData, error: storageError } = await supabase.storage
          .from('matter-documents')
          .upload(storagePath, file, {
            cacheControl: '3600',
            upsert: false
          });

        if (storageError) throw storageError;

        // 2. Insert record into database
        const { data: dbData, error: dbError } = await supabase
          .from('documents')
          .insert([
            {
              matter_id: matterId,
              filename: file.name,
              storage_path: storageData.path,
              mime_type: file.type || 'application/octet-stream',
              size: file.size,
              status: 'uploaded'
            }
          ])
          .select('id')
          .single();

        clearInterval(progressInterval);

        if (dbError) throw dbError;

        // Log document upload
        if (organizationId) {
          await logAuditAction(supabase, 'DOCUMENT_UPLOADED', organizationId, 'document', dbData.id, { filename: file.name });
        }

        // 3. Mark as complete
        setUploadedFiles(current => 
          current.map((f, idx) => 
            idx === stateIndex ? { ...f, progress: 100, complete: true, id: dbData.id } : f
          )
        );

      } catch (error: any) {
        console.error('Upload failed for', file.name, error);
        toast.error(`Failed to upload ${file.name}`);
        setUploadedFiles(current => 
          current.map((f, idx) => 
            idx === stateIndex ? { ...f, progress: 0, error: error.message || 'Upload failed' } : f
          )
        );
      }
    }
  };

  // --- Step 4 (Analysis) State ---
  const [analysisStep, setAnalysisStep] = useState(1);
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);

  useEffect(() => {
    if (step === 4 && analysisStep <= 6) {
      const timer = setTimeout(() => {
        setAnalysisStep(prev => prev + 1);
      }, 1200); // 1.2 seconds per step (~7.2s total)
      return () => clearTimeout(timer);
    } else if (step === 4 && analysisStep > 6) {
      if (!isGeneratingSummary) {
        goToAISummary();
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, analysisStep]);

  const nextStep = () => {
    setStep((prev) => prev + 1);
  };

  const triggerAnalysis = async () => {
    nextStep(); // Advance UI to Phase 5 animation
    
    const successfulFiles = uploadedFiles.filter(f => f.complete && f.id);
    for (const file of successfulFiles) {
      try {
        // Fire and forget to the FastAPI backend
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        fetch(`${apiUrl}/api/v1/process-document`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ document_id: file.id })
        });
      } catch (e) {
        console.error('Failed to trigger backend processing for', file.name, e);
      }
    }
  };

  const handleCreateWorkspace = async () => {
    if (!workspaceName.trim()) {
      toast.error('Please enter a workspace name');
      return;
    }
    
    setIsCreatingWorkspace(true);
    
    try {
      // Fetch authenticated user
      const { data: { user } } = await supabase.auth.getUser();
      const ownerId = user?.id || '00000000-0000-0000-0000-000000000000';
      
      const { data, error } = await supabase
        .from('organizations')
        .insert([
          {
            name: workspaceName.trim(),
            owner_id: ownerId,
            practice_area: practiceArea
          }
        ])
        .select('id')
        .single();
        
      if (error) throw error;
      
      if (data) {
        setOrganizationId(data.id);
        
        await logAuditAction(supabase, 'WORKSPACE_CREATED', data.id, 'organization', data.id, { name: workspaceName.trim() });
        toast.success('Workspace created successfully!');
        nextStep();
      }
    } catch (error: any) {
      console.error('Error creating workspace:', JSON.stringify(error, null, 2));
      
      // Handle the {} foreign key constraint error clearly
      if (error?.code === '23503' || JSON.stringify(error).includes('foreign key constraint')) {
        toast.error('Database Error: You must be logged in, or the mock owner_id violates a foreign key constraint in your "organizations" table. Please ensure auth is configured or disable the constraint.');
      } else {
        toast.error(error?.message || 'Unable to create workspace');
      }
    } finally {
      setIsCreatingWorkspace(false);
    }
  };

  const handleCreateMatter = async () => {
    if (!isStep2Valid) return;
    
    // We expect organizationId to be set from Step 1, but we should handle if it's missing just in case
    if (!organizationId) {
      toast.error('Missing Workspace ID. Please go back and create a workspace.');
      return;
    }

    setIsCreatingMatter(true);

    try {
      // 0. Check limits
      const { data: usageData } = await supabase
        .from('organization_usage')
        .select('cases_count')
        .eq('organization_id', organizationId)
        .single();
        
      const { data: subData } = await supabase
        .from('subscriptions')
        .select('tier')
        .eq('organization_id', organizationId)
        .single();
        
      const tier = subData?.tier || 'free';
      const casesCount = usageData?.cases_count || 0;
      
      if (tier === 'free' && casesCount >= 1) {
        toast.error('Free plan limit reached: Maximum 1 case allowed. Please upgrade to Pro.');
        setIsCreatingMatter(false);
        return;
      }
      if (tier === 'pro' && casesCount >= 20) {
        toast.error('Pro plan limit reached: Maximum 20 cases allowed. Please upgrade to Enterprise.');
        setIsCreatingMatter(false);
        return;
      }

      const { data, error } = await supabase
        .from('matters')
        .insert([
          {
            organization_id: organizationId,
            title: matterName.trim(),
            client_name: clientName.trim(),
            matter_type: matterType,
            description: description.trim()
          }
        ])
        .select('id')
        .single();

      if (error) throw error;

      if (data) {
        setMatterId(data.id);
        
        // Increment case count
        try {
          await supabase.rpc('increment_usage', { org_id: organizationId, column_name: 'cases_count' });
        } catch (e) {
          await supabase.from('organization_usage').update({ cases_count: casesCount + 1 }).eq('organization_id', organizationId);
        }

        await logAuditAction(supabase, 'MATTER_CREATED', organizationId, 'matter', data.id, { title: matterName.trim() });
        toast.success('Case created successfully!');
        nextStep(); // Advance to upload step
      }
    } catch (error: any) {
      console.error('Error creating matter:', JSON.stringify(error, null, 2));
      toast.error(`Error: ${error?.message || error?.details || 'Unable to create matter'}`);
    } finally {
      setIsCreatingMatter(false);
    }
  };

  const goToAISummary = async (retryCount = 0) => {
    if (!matterId) {
      router.push('/dashboard');
      return;
    }
    
    setIsGeneratingSummary(true);
    
    try {
      // 1. Poll database to check if all documents are processed
      const { data: docs } = await supabase
        .from('documents')
        .select('status')
        .eq('matter_id', matterId);
        
      if (!docs || docs.length === 0) {
        // No documents uploaded, skip summary generation
        router.push(`/dashboard/matters/${matterId}`);
        return;
      }
        
      const stillProcessing = docs.some(d => d.status === 'processing' || d.status === 'uploaded');
      
      if (stillProcessing) {
        // If still processing, wait 3 seconds and check again (up to 30 times = 90 seconds)
        if (retryCount < 30) {
          console.log(`Documents still processing, waiting... (${retryCount + 1}/30)`);
          setTimeout(() => goToAISummary(retryCount + 1), 3000);
          return;
        } else {
          throw new Error('Timed out waiting for document processing to finish.');
        }
      }

      // 2. All documents are processed (or failed). Now we can safely generate the summary!
      console.log('Documents finished processing. Generating summary...');
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const res = await fetch(`${apiUrl}/api/v1/generate-summary`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ matter_id: matterId })
      });
      
      if (!res.ok) {
        let errorMsg = 'Failed to generate summary from backend';
        try {
          const errData = await res.json();
          if (errData.detail) errorMsg = errData.detail;
        } catch (_) {}
        throw new Error(errorMsg);
      }
      
      router.push(`/dashboard/matters/${matterId}`);
    } catch (e: any) {
      console.error(e);
      if (e.message && (e.message.includes('No documents found') || e.message.includes('No processed text chunks found'))) {
        toast.error('No documents could be analyzed. Summary was skipped.');
      } else {
        toast.error('AI Processing timed out or failed. Some features may be missing.');
      }
      // Fallback: still send them to the dashboard so they aren't stuck
      router.push(`/dashboard/matters/${matterId}`);
    }
  };

  return (
    <>
      <UserProfile />
      
      {/* STEP 1: Workspace Setup */}
      {step === 1 && (
        <div className="min-h-screen h-[100dvh] w-screen overflow-hidden bg-transparent text-foreground flex flex-col items-center justify-center p-4 md:p-6 selection:bg-black/10 selection:text-foreground">
          <div className="w-full max-w-xl bg-muted border border-border rounded-2xl p-6 md:p-10 shadow-2xl relative overflow-y-auto max-h-[100dvh] custom-scrollbar">
            {/* Subtle top accent line */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-[2px] bg-gradient-to-r from-transparent via-[#111111] to-transparent opacity-10 rounded-t-2xl"></div>
            
            <div className="mb-8 text-center">
              <div className="text-xs font-semibold tracking-widest text-primary uppercase mb-4">Step 1 of 4</div>
              <h1 className="text-3xl font-semibold tracking-tight text-foreground mb-2">Welcome to Specter</h1>
              <p className="text-muted-foreground text-sm">Let's set up your legal workspace.</p>
            </div>

            <div className="space-y-8">
              {/* Section 1: Role */}
              <div className="space-y-3">
                <Label className="text-xs font-medium text-muted-foreground">What best describes you?</Label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {roles.map((r) => (
                    <div
                      key={r}
                      onClick={() => setRole(r)}
                      className={`cursor-pointer rounded-xl border p-3 flex items-center justify-center min-h-[4rem] text-center text-sm transition-all duration-200 ${
                        role === r 
                          ? 'border-primary bg-muted text-foreground shadow-[0_4px_12px_rgba(0,0,0,0.08)]' 
                          : 'border-border bg-secondary text-muted-foreground hover:border-ring hover:bg-muted hover:text-primary'
                      }`}
                    >
                      <span className="font-medium">{r}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Section 2: Workspace Name */}
              <div className="space-y-3">
                <Label className="text-xs font-medium text-muted-foreground" htmlFor="workspace-name">Workspace Name</Label>
                <Input 
                  id="workspace-name"
                  value={workspaceName}
                  onChange={(e) => setWorkspaceName(e.target.value)}
                  className="h-11 bg-secondary border-border rounded-xl text-foreground focus-visible:ring-1 focus-visible:ring-[#111111] focus-visible:ring-offset-0 focus-visible:border-primary transition-all px-4"
                />
              </div>

              {/* Section 3: Practice Area */}
              <div className="space-y-3">
                <Label className="text-xs font-medium text-muted-foreground">Primary Practice Area</Label>
                <Select value={practiceArea} onValueChange={(val) => setPracticeArea(val || '')}>
                  <SelectTrigger className="h-11 bg-secondary border-border rounded-xl text-foreground focus:ring-1 focus:ring-[#111111] focus:ring-offset-0 data-[state=open]:border-primary transition-all px-4">
                    <SelectValue placeholder="Select a practice area" />
                  </SelectTrigger>
                  <SelectContent className="bg-secondary border-border text-foreground rounded-xl shadow-2xl">
                    {practiceAreas.map((area) => (
                      <SelectItem key={area} value={area} className="focus:bg-muted focus:text-foreground cursor-pointer rounded-lg my-0.5 pl-3 transition-colors duration-200 ease-in-out">
                        {area}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="pt-4">
                <Button 
                  onClick={handleCreateWorkspace}
                  disabled={isCreatingWorkspace}
                  className="w-full h-11 bg-primary text-primary-foreground hover:-translate-y-[1px] hover:shadow-md hover:ring-1 hover:ring-foreground/20 transition-all duration-300 disabled:bg-primary/80 disabled:cursor-not-allowed font-semibold text-base rounded-xl transition-all duration-200 ease-out hover:scale-[1.02] active:scale-[0.98] shadow-sm flex items-center justify-center gap-2"
                >
                  {isCreatingWorkspace ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                      Creating...
                    </>
                  ) : (
                    <>
                      Continue
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
                      </svg>
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: Create First Case */}
      {step === 2 && (
        <div className="flex flex-col-reverse lg:flex-row h-[100dvh] w-screen overflow-hidden bg-transparent text-foreground selection:bg-black/10 selection:text-foreground">
          {/* Left Panel: Form */}
          <div className="flex-1 lg:w-3/5 h-full overflow-y-auto custom-scrollbar px-6 py-12 lg:px-12 lg:pt-24 xl:px-16 xl:pt-32 relative">
            <div className="max-w-2xl w-full mx-auto">
              
              <div className="mb-8">
                <div className="text-xs font-semibold tracking-widest text-primary uppercase mb-3">Step 2 of 4</div>
                <h1 className="text-3xl font-semibold tracking-tight text-foreground mb-2">Create Your First Case</h1>
                <p className="text-muted-foreground text-sm">Every document, conversation, timeline, and insight in Specter starts with a case.</p>
              </div>

              <div className="space-y-8">
                {/* Field 1: Case Name */}
                <div className="space-y-3">
                  <Label className="text-sm font-medium text-foreground" htmlFor="matter-name">Case Name</Label>
                  <Input 
                    id="matter-name"
                    value={matterName}
                    onChange={(e) => setMatterName(e.target.value)}
                    placeholder="Enter a matter name"
                    className="h-11 bg-muted border-border rounded-xl text-foreground placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-[#111111] focus-visible:ring-offset-0 focus-visible:border-primary transition-all px-4"
                  />
                  <p className="text-xs text-muted-foreground mt-2">
                    Examples: Johnson vs State, ABC Property Dispute, Employment Agreement Review...
                  </p>
                </div>

                {/* Field 2: Client Name */}
                <div className="space-y-3">
                  <Label className="text-sm font-medium text-foreground" htmlFor="client-name">Client Name</Label>
                  <Input 
                    id="client-name"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Enter client or company name"
                    className="h-11 bg-muted border-border rounded-xl text-foreground placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-[#111111] focus-visible:ring-offset-0 focus-visible:border-primary transition-all px-4"
                  />
                  <p className="text-xs text-muted-foreground mt-2">
                    Examples: John Johnson, ABC Pvt Ltd, TechNova Solutions...
                  </p>
                </div>

                {/* Field 3: Case Type */}
                <div className="space-y-3">
                  <Label className="text-sm font-medium text-foreground">Case Type</Label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {MATTER_TYPES.map((type) => (
                      <div
                        key={type}
                        onClick={() => setMatterType(type)}
                        className={`cursor-pointer rounded-xl border p-3 flex items-center justify-center min-h-[3.5rem] text-center text-sm transition-all duration-200 select-none ${
                          matterType === type 
                            ? 'border-primary bg-muted text-foreground shadow-[0_4px_12px_rgba(0,0,0,0.08)] translate-y-[-1px]' 
                            : 'border-border bg-muted text-muted-foreground hover:border-ring hover:bg-secondary hover:text-primary'
                        }`}
                      >
                        <span className="font-medium">{type}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Field 4: Case Description */}
                <div className="space-y-3 pb-8">
                  <Label className="text-sm font-medium text-foreground" htmlFor="description">Case Description <span className="text-muted-foreground font-normal">(Optional)</span></Label>
                  <Textarea 
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Briefly describe the matter, dispute, transaction, or legal issue..."
                    className="min-h-[80px] resize-none bg-muted border-border rounded-xl text-foreground placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-[#111111] focus-visible:ring-offset-0 focus-visible:border-primary transition-all px-4 py-3"
                  />
                  <p className="text-xs text-muted-foreground">
                    This helps Specter's AI generate better summaries and suggestions later.
                  </p>
                </div>

              </div>
            </div>
          </div>

          {/* Right Panel: Live Preview (Hidden on mobile) */}
          <div className="hidden lg:flex lg:w-2/5 h-full bg-background border-l border-border flex-col items-center justify-center p-12">
            <div className="w-full max-w-md">
              <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-6 ml-2">Live Preview</div>
              
              <div className="w-full bg-muted border border-border rounded-2xl p-6 shadow-2xl relative overflow-hidden">
                {/* Soft decorative glow */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-muted/50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
                
                <div className="flex items-start justify-between mb-8">
                  <div>
                    <h3 className="text-xl font-semibold text-foreground mb-1">
                      {matterName || 'Untitled Case'}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {clientName || 'No Client Assigned'}
                    </p>
                  </div>
                  <div className="px-2.5 py-1 rounded-full border border-border bg-secondary text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
                    {matterType || 'Uncategorized'}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6 pt-6 border-t border-border">
                  <div>
                    <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Status</div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-green-500/80"></div>
                      <span className="text-sm text-foreground font-medium">Active</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Documents</div>
                    <div className="text-sm text-foreground font-medium">0 Uploaded</div>
                  </div>
                  
                  {description && (
                    <div className="col-span-2 mt-2">
                       <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1.5">Description Summary</div>
                       <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">
                         {description}
                       </p>
                    </div>
                  )}
                </div>

              </div>

              <div className="mt-8">
                <Button 
                  disabled={!isStep2Valid || isCreatingMatter}
                  onClick={handleCreateMatter}
                  className="w-full h-12 bg-primary text-primary-foreground hover:-translate-y-[1px] hover:shadow-md hover:ring-1 hover:ring-foreground/20 transition-all duration-300 disabled:bg-secondary disabled:text-muted-foreground disabled:border border-border font-semibold text-base rounded-xl transition-all duration-300 ease-out hover:scale-[1.02] active:scale-[0.98] shadow-sm flex items-center justify-center gap-2"
                >
                  {isCreatingMatter ? (
                    <>
                      <div className="w-4 h-4 border-2 border-[#9CA3AF] border-t-white rounded-full animate-spin"></div>
                      Creating...
                    </>
                  ) : (
                    <>
                      Continue
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
                      </svg>
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>

          {/* Mobile CTA (Fixed at bottom) */}
          <div className="lg:hidden fixed bottom-0 left-0 w-full p-4 bg-gradient-to-t from-[#FFFFFF] via-[#FFFFFF] to-transparent z-50">
            <Button 
              disabled={!isStep2Valid || isCreatingMatter}
              onClick={handleCreateMatter}
              className="w-full h-12 bg-primary text-primary-foreground hover:-translate-y-[1px] hover:shadow-md hover:ring-1 hover:ring-foreground/20 transition-all duration-300 disabled:bg-secondary disabled:text-muted-foreground disabled:border border-border font-semibold text-base rounded-xl transition-all duration-300 shadow-xl flex items-center justify-center gap-2"
            >
              {isCreatingMatter ? 'Creating...' : (
                <>
                  Continue
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
                  </svg>
                </>
              )}
            </Button>
          </div>
        </div>
      )}

      {/* STEP 3: Upload First Document (Stub) */}
      {step === 3 && (
        <div className="min-h-screen h-[100dvh] w-screen overflow-hidden bg-transparent text-foreground flex flex-col items-center justify-center p-4 md:p-6 selection:bg-black/10 selection:text-foreground">
          <div className="w-full max-w-xl bg-muted border border-border rounded-2xl p-6 md:p-10 shadow-2xl relative text-center">
            {/* Subtle top accent line */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-[2px] bg-gradient-to-r from-transparent via-[#111111] to-transparent opacity-10 rounded-t-2xl"></div>
            
            <div className="mb-8">
              <div className="text-xs font-semibold tracking-widest text-primary uppercase mb-4">Step 3 of 4</div>
              <h1 className="text-3xl font-semibold tracking-tight text-foreground mb-2">Upload First Document</h1>
              <p className="text-muted-foreground text-sm">Upload evidence, contracts, or records to your case.</p>
            </div>

            <label htmlFor="file-upload" className={`w-full border-2 border-dashed border-border bg-secondary hover:bg-muted transition-colors rounded-xl flex flex-col items-center justify-center cursor-pointer group ${uploadedFiles.length > 0 ? 'h-24 mb-4' : 'h-40 mb-8'}`}>
              <input 
                id="file-upload" 
                type="file" 
                className="hidden" 
                multiple 
                accept=".pdf,.doc,.docx,image/*"
                onChange={handleFileUpload} 
              />
              <svg className={`text-muted-foreground group-hover:text-primary transition-colors ${uploadedFiles.length > 0 ? 'w-5 h-5 mb-1' : 'w-8 h-8 mb-3'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
              </svg>
              <span className={`font-medium text-muted-foreground group-hover:text-foreground transition-colors ${uploadedFiles.length > 0 ? 'text-xs' : 'text-sm'}`}>Drag and drop files here or click to browse</span>
            </label>

            {uploadedFiles.length > 0 && (
              <div className="w-full space-y-2 mb-8 text-left">
                {uploadedFiles.map((file, index) => (
                  <div key={index} className={`bg-background border ${file.error ? 'border-red-200' : 'border-border'} rounded-lg p-3 flex items-center gap-3`}>
                    <div className="w-8 h-8 rounded bg-muted flex items-center justify-center text-muted-foreground">
                      {file.error ? (
                        <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                      ) : (
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"></path></svg>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center mb-1">
                        <span className={`text-sm font-medium truncate pr-2 ${file.error ? 'text-red-500' : 'text-foreground'}`}>{file.name}</span>
                        {file.complete ? (
                          <svg className="w-4 h-4 text-green-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                        ) : file.error ? (
                          <span className="text-xs text-red-500 flex-shrink-0">Failed</span>
                        ) : (
                          <span className="text-xs text-muted-foreground flex-shrink-0">{Math.round(file.progress)}%</span>
                        )}
                      </div>
                      {!file.error && (
                        <div className="w-full h-1 bg-muted rounded-full overflow-hidden">
                          <div 
                            className={`h-full transition-all duration-300 ${file.complete ? 'bg-green-500' : 'bg-primary'}`} 
                            style={{ width: `${file.progress}%` }}
                          ></div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <Button 
              disabled={uploadedFiles.length === 0 || uploadedFiles.some(f => !f.complete && !f.error) || !uploadedFiles.some(f => f.complete)}
              onClick={triggerAnalysis}
              className="w-full h-11 bg-primary text-primary-foreground hover:-translate-y-[1px] hover:shadow-md hover:ring-1 hover:ring-foreground/20 transition-all duration-300 disabled:bg-muted disabled:text-muted-foreground disabled:border border-input font-semibold text-base rounded-xl transition-all duration-200 ease-out hover:scale-[1.02] active:scale-[0.98] shadow-sm flex items-center justify-center gap-2"
            >
              Analyze Documents
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
              </svg>
            </Button>
            
            <button onClick={nextStep} className="mt-4 text-xs text-muted-foreground hover:text-primary transition-colors font-medium">
              Skip for now
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: Analysis UI (Phase 5) */}
      {step === 4 && (
        <div className="flex flex-col lg:flex-row h-[100dvh] w-screen overflow-hidden bg-transparent text-foreground selection:bg-black/10 selection:text-foreground">
          
          {/* Left Panel: Pipeline */}
          <div className="flex-1 lg:w-1/2 h-full px-6 py-12 lg:p-20 relative flex flex-col justify-center">
            <div className="max-w-md w-full mx-auto relative z-10">
              
              {analysisStep <= 6 ? (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                  <div className="mb-12">
                    <h1 className="text-3xl lg:text-4xl font-semibold tracking-tight text-foreground mb-3">Analyzing Your Case</h1>
                    <p className="text-muted-foreground text-base">Specter is building context from your legal documents.</p>
                  </div>

                  <div className="space-y-6">
                    {ANALYSIS_STAGES.map((stage) => {
                      const isCompleted = analysisStep > stage.id;
                      const isActive = analysisStep === stage.id;
                      const isPending = analysisStep < stage.id;

                      return (
                        <div key={stage.id} className="flex gap-4 group transition-all duration-500">
                          {/* Indicator Column */}
                          <div className="flex flex-col items-center mt-1">
                            <div className={`w-5 h-5 rounded-full flex items-center justify-center transition-all duration-500 ${
                              isCompleted ? 'bg-primary text-primary-foreground shadow-sm' :
                              isActive ? 'border-2 border-primary animate-pulse bg-transparent' :
                              'border-2 border-border bg-muted'
                            }`}>
                              {isCompleted && (
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path>
                                </svg>
                              )}
                            </div>
                            {/* Vertical Line Connector */}
                            {stage.id !== 6 && (
                              <div className={`w-0.5 h-10 mt-2 transition-colors duration-500 ${
                                isCompleted ? 'bg-primary/50' : 'bg-muted'
                              }`} />
                            )}
                          </div>

                          {/* Content Column */}
                          <div className={`flex-1 transition-all duration-500 ${
                            isCompleted ? 'opacity-70' :
                            isActive ? 'opacity-100 translate-x-1' :
                            'opacity-30'
                          }`}>
                            <h3 className={`text-base font-medium mb-1 transition-colors duration-500 ${
                              isActive ? 'text-foreground' : 'text-muted-foreground'
                            }`}>
                              {stage.title}
                            </h3>
                            <p className="text-sm text-muted-foreground mb-2">{stage.description}</p>
                            
                            <div className="text-xs font-semibold tracking-wider uppercase flex items-center gap-2">
                              {isCompleted && <span className="text-primary">✓ Completed</span>}
                              {isActive && (
                                <span className="text-primary flex items-center gap-1.5">
                                  <span className="w-1.5 h-1.5 rounded-full bg-primary animate-ping" />
                                  In Progress
                                </span>
                              )}
                              {isPending && <span className="text-muted-foreground">Pending</span>}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                /* Completion State (Step > 6) */
                <div className="animate-in fade-in slide-in-from-bottom-8 duration-700 ease-out">
                  <div className="w-16 h-16 rounded-2xl bg-muted border border-input flex items-center justify-center mb-8 shadow-sm">
                    <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                  </div>
                  <h1 className="text-4xl font-semibold tracking-tight text-foreground mb-4">Case Analysis Complete</h1>
                  <p className="text-muted-foreground text-lg mb-10 leading-relaxed">
                    Specter has successfully mapped your documents into a searchable knowledge base.
                  </p>
                  
                  <div className="grid grid-cols-2 gap-4 mb-10">
                    <div className="bg-muted border border-border rounded-xl p-4 flex flex-col items-center justify-center min-h-[100px]">
                      <div className="w-6 h-6 rounded-full border-2 border-border border-t-[#111111] animate-spin mb-3"></div>
                      <div className="text-xs text-muted-foreground uppercase tracking-wider text-center">Identifying Parties</div>
                    </div>
                    <div className="bg-muted border border-border rounded-xl p-4 flex flex-col items-center justify-center min-h-[100px]">
                      <div className="w-6 h-6 rounded-full border-2 border-border border-t-[#111111] animate-spin mb-3"></div>
                      <div className="text-xs text-muted-foreground uppercase tracking-wider text-center">Extracting Dates</div>
                    </div>
                    <div className="bg-muted border border-border rounded-xl p-4 flex flex-col items-center justify-center min-h-[100px]">
                      <div className="w-6 h-6 rounded-full border-2 border-border border-t-[#111111] animate-spin mb-3"></div>
                      <div className="text-xs text-muted-foreground uppercase tracking-wider text-center">Finding References</div>
                    </div>
                    <div className="bg-muted border border-border rounded-xl p-4 flex flex-col items-center justify-center min-h-[100px]">
                      <div className="w-6 h-6 rounded-full border-2 border-border border-t-[#111111] animate-spin mb-3"></div>
                      <div className="text-xs text-muted-foreground uppercase tracking-wider text-center">Analyzing Risks</div>
                    </div>
                  </div>

                  <div className="w-full h-12 bg-muted border border-input text-muted-foreground font-semibold text-base rounded-xl flex items-center justify-center gap-3">
                    <div className="w-4 h-4 border-2 border-[#6B7280]/20 border-t-[#6B7280] rounded-full animate-spin"></div>
                    Finalizing AI Intelligence...
                  </div>
                </div>
              )}
            </div>
            
            {/* Soft decorative glow behind the pipeline */}
            <div className="absolute top-1/2 left-0 w-96 h-96 bg-black/[0.01] rounded-full blur-[100px] -translate-y-1/2 -translate-x-1/2 pointer-events-none"></div>
          </div>

          {/* Right Panel: Live Insights */}
          <div className="flex-1 lg:w-1/2 h-full bg-background border-t lg:border-t-0 lg:border-l border-border p-6 lg:p-16 relative overflow-hidden flex flex-col justify-center">
            
            <div className="max-w-md w-full mx-auto space-y-8">
              
              {/* Reveal Documents at step 1 */}
              {analysisStep >= 1 && (
                <div className="animate-in fade-in slide-in-from-right-8 duration-700 ease-out fill-mode-both">
                  <div className="text-xs font-semibold text-primary uppercase tracking-wider mb-4 flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                    Documents Processed
                  </div>
                  <div className="space-y-3">
                    {uploadedFiles.map((fileObj, i) => (
                      <div key={fileObj.name} className="flex items-center gap-3 bg-background border border-border p-3 rounded-lg" style={{ animationDelay: `${i * 150}ms` }}>
                        <div className="w-8 h-8 rounded bg-muted flex items-center justify-center text-muted-foreground">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"></path></svg>
                        </div>
                        <span className="text-sm font-medium text-foreground truncate max-w-[200px]">{fileObj.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Reveal Parties at step 2 */}
              {analysisStep >= 2 && (
                <div className="animate-in fade-in slide-in-from-right-8 duration-700 ease-out fill-mode-both pt-4 border-t border-border">
                  <div className="text-xs font-semibold text-primary uppercase tracking-wider mb-4 flex items-center gap-2">
                    <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
                    Detecting Entities...
                  </div>
                  <div className="flex flex-col gap-3">
                    <div className="h-2 w-3/4 bg-muted rounded-full animate-pulse"></div>
                    <div className="h-2 w-1/2 bg-muted rounded-full animate-pulse delay-75"></div>
                    <div className="h-2 w-2/3 bg-muted rounded-full animate-pulse delay-150"></div>
                  </div>
                </div>
              )}

              {/* Reveal Dates at step 3 */}
              {analysisStep >= 3 && (
                <div className="animate-in fade-in slide-in-from-right-8 duration-700 ease-out fill-mode-both pt-4 border-t border-border">
                  <div className="text-xs font-semibold text-primary uppercase tracking-wider mb-4 flex items-center gap-2">
                    <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
                    Extracting Timeline...
                  </div>
                  <div className="flex flex-col gap-3">
                    <div className="h-2 w-full bg-muted rounded-full animate-pulse"></div>
                    <div className="h-2 w-4/5 bg-muted rounded-full animate-pulse delay-75"></div>
                  </div>
                </div>
              )}
            </div>

            {/* Glowing gradient background for right panel */}
            <div className="absolute bottom-0 right-0 w-full h-1/2 bg-gradient-to-t from-black/[0.01] to-transparent pointer-events-none"></div>
          </div>
          
        </div>
      )}
    </>
  );
}
