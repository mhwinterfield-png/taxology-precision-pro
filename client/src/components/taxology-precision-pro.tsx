import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { 
  FileText, 
  ArrowRight, 
  ArrowLeft, 
  CheckCircle, 
  Download,
  Users,
  Building,
  Heart,
  AlertTriangle,
  Sparkles,
  Clock,
  Shield
} from "lucide-react";

// Schema for the complete flow
const taxologyFlowSchema = z.object({
  engagementScope: z.string().min(1, "Please select an engagement scope"),
  planningObjectives: z.array(z.string()).min(1, "Please select at least one planning objective"),
  conceptModules: z.array(z.string()).min(1, "Please select at least one concept module"),
  factPattern: z.string()
    .min(50, "Fact pattern must be at least 50 characters")
    .max(10000, "Fact pattern cannot exceed 10,000 characters"),
});

type TaxologyFlowData = z.infer<typeof taxologyFlowSchema>;

interface TaxologyPrecisionProProps {
  onComplete: (data: any) => void;
}

export function TaxologyPrecisionPro({ onComplete }: TaxologyPrecisionProProps) {
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(0);
  const [characterCount, setCharacterCount] = useState(0);
  const [completedReport, setCompletedReport] = useState<any>(null);

  // Fetch dropdown data with new schema
  const { data: dropdownData, isLoading: dataLoading } = useQuery({
    queryKey: ["/api/dropdown-data"],
    queryFn: async () => {
      const response = await fetch("/api/dropdown-data");
      return response.json();
    },
  });

  const form = useForm<TaxologyFlowData>({
    resolver: zodResolver(taxologyFlowSchema),
    defaultValues: {
      engagementScope: "",
      planningObjectives: [],
      conceptModules: [],
      factPattern: "",
    },
  });

  // Get current form values for filtering
  const currentScope = form.watch("engagementScope");
  
  // Generate final report
  const generateReportMutation = useMutation({
    mutationFn: async (data: TaxologyFlowData) => {
      const response = await fetch('/api/generate-precision-report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        throw new Error('Failed to generate report');
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Report Generated Successfully",
        description: "Your modular tax planning report is ready for download.",
      });
      setCompletedReport(data);
      onComplete(data);
      setCurrentStep(4); // Move to results summary
    },
    onError: () => {
      toast({
        title: "Generation Failed", 
        description: "Failed to generate report. Please try again.",
        variant: "destructive",
      });
    },
  });

  const steps = [
    "Engagement Scope",
    "Planning Objectives", 
    "Concept Modules",
    "Fact Pattern Input",
    "Results Summary"
  ];

  // Calculate progress percentage
  const progressPercentage = ((currentStep + 1) / steps.length) * 100;

  const nextStep = () => {
    // Validate current step before proceeding
    if (currentStep === 0 && !form.getValues("engagementScope")) {
      toast({
        title: "Selection Required",
        description: "Please select an engagement scope to continue.",
        variant: "destructive",
      });
      return;
    }
    
    if (currentStep === 1 && form.getValues("planningObjectives").length === 0) {
      toast({
        title: "Selection Required", 
        description: "Please select at least one planning objective.",
        variant: "destructive",
      });
      return;
    }
    
    if (currentStep === 2 && form.getValues("conceptModules").length === 0) {
      toast({
        title: "Selection Required",
        description: "Please select at least one concept module.",
        variant: "destructive",
      });
      return;
    }

    setCurrentStep(prev => Math.min(prev + 1, steps.length - 1));
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 0));
  };

  const handleSubmit = (data: TaxologyFlowData) => {
    generateReportMutation.mutate(data);
  };

  const getScopeIcon = (scopeId: string) => {
    switch (scopeId) {
      case "individual-tax":
        return <Users className="h-6 w-6" />;
      case "business-structuring":
        return <Building className="h-6 w-6" />;
      case "estate-planning":
        return <Heart className="h-6 w-6" />;
      case "bankruptcy-tax":
        return <Shield className="h-6 w-6" />;
      default:
        return <FileText className="h-6 w-6" />;
    }
  };

  // Get selected scope data
  const selectedScopeData = dropdownData?.engagementScopes?.find((scope: any) => scope.id === currentScope);
  const availableObjectives = selectedScopeData?.objectives || [];
  const availableModules = selectedScopeData?.modules || [];

  if (dataLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <LoadingSpinner className="h-12 w-12 text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">Loading Taxology Precision Pro...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#F9FAFB' }}>
      {/* Professional Header Bar */}
      <div className="sticky top-0 z-50" style={{ backgroundColor: '#1E40AF', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-white/10 p-2 rounded-lg backdrop-blur-sm">
                <FileText className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Taxology Precision Pro</h1>
                <p className="text-blue-100 text-sm">Professional Tax Planning System</p>
              </div>
            </div>
            <div className="hidden md:flex items-center space-x-6">
              <div className="text-white/80 text-sm">
                Step {currentStep + 1} of {steps.length}
              </div>
              <div className="bg-white/10 px-3 py-1 rounded-full text-white text-sm font-medium">
                {Math.round(progressPercentage)}% Complete
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8">
        
        {/* EMERGENCY NAVIGATION TEST - SHOULD BE VISIBLE AT TOP */}
        {currentStep === 0 && (
          <div 
            className="mb-8 p-8 rounded-lg text-center"
            style={{ 
              backgroundColor: '#FEE2E2',
              border: '5px solid #DC2626',
              marginBottom: '32px'
            }}
          >
            <h2 className="text-2xl font-bold text-red-800 mb-4">🚨 EMERGENCY NAVIGATION TEST</h2>
            <p className="text-red-700 mb-4">This should be visible at the top. CurrentStep: {currentStep}</p>
            <Button
              onClick={() => {
                console.log('Emergency button clicked!');
                // Set a default engagement scope and advance
                form.setValue("engagementScope", "individual-tax");
                setCurrentStep(1);
              }}
              className="bg-red-600 hover:bg-red-700 text-white px-8 py-4 text-xl font-bold"
            >
              🔥 EMERGENCY NEXT STEP BUTTON (Auto-select Individual Tax)
            </Button>
          </div>
        )}
        
        {/* Professional Progress Stepper */}
        <Card className="mb-8 bg-white border-0" style={{ borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <CardContent style={{ padding: '24px' }}>
            <div className="flex items-center justify-between mb-6">
              {steps.map((step, index) => (
                <div key={index} className="flex items-center flex-1">
                  <div className="flex items-center">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                      index < currentStep 
                        ? 'bg-green-500 text-white' // Completed: #10B981
                        : index === currentStep 
                        ? 'text-white' 
                        : 'bg-gray-200 text-gray-600 border-2 border-gray-300' // Upcoming: outlined
                    }`} style={index === currentStep ? { backgroundColor: '#1E40AF' } : {}}>
                      {index < currentStep ? (
                        <CheckCircle className="h-5 w-5" />
                      ) : (
                        index + 1
                      )}
                    </div>
                    <div className="ml-3 hidden md:block">
                      <div className={`text-sm font-medium ${
                        index <= currentStep ? 'text-gray-900' : 'text-gray-500'
                      }`}>
                        {step}
                      </div>
                    </div>
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`flex-1 h-px mx-4 ${
                      index < currentStep ? 'bg-green-500' : 'bg-gray-200'
                    }`} />
                  )}
                </div>
              ))}
            </div>
            <Progress value={progressPercentage} className="h-2" />
          </CardContent>
        </Card>

        {/* Main Content */}
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-8">
          
          {/* Step 0: Engagement Scope Selection */}
          {currentStep === 0 && (
            <Card className="bg-white border-0" style={{ borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
              <CardHeader style={{ padding: '24px 24px 0 24px' }}>
                <div className="text-center">
                  <CardTitle className="text-2xl font-bold text-gray-900 mb-3">
                    Select Engagement Scope
                  </CardTitle>
                  <p className="text-gray-600 text-lg">
                    Choose the primary focus area for your tax planning engagement
                  </p>
                </div>
              </CardHeader>
              <CardContent style={{ padding: '24px' }}>
                <FormField
                  control={form.control}
                  name="engagementScope"
                  render={({ field }) => (
                    <FormItem>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {dropdownData?.engagementScopes?.map((scope: any) => (
                          <div
                            key={scope.id}
                            className={`group cursor-pointer transition-all duration-300 hover:scale-105 ${
                              field.value === scope.id ? "transform scale-105" : ""
                            }`}
                            onClick={() => {
                              field.onChange(scope.id);
                              // Clear dependent selections when scope changes
                              form.setValue("planningObjectives", []);
                              form.setValue("conceptModules", []);
                            }}
                          >
                            <Card className={`h-full border-2 transition-all duration-300 ${
                              field.value === scope.id
                                ? "shadow-lg"
                                : "hover:shadow-md hover:border-blue-300"
                            }`} 
                            style={{
                              borderColor: field.value === scope.id ? '#1E40AF' : '#D1D5DB',
                              background: field.value === scope.id 
                                ? 'linear-gradient(135deg, #EBF4FF 0%, #DBEAFE 100%)' 
                                : 'white'
                            }}>
                              <CardContent style={{ padding: '24px' }}>
                                <div className="flex items-start space-x-4">
                                  <div className={`p-3 rounded-xl transition-colors duration-300 ${
                                    field.value === scope.id
                                      ? "text-white"
                                      : "bg-gray-100 text-blue-600 group-hover:bg-blue-100"
                                  }`} style={field.value === scope.id ? { backgroundColor: '#1E40AF' } : {}}>
                                    {getScopeIcon(scope.id)}
                                  </div>
                                  <div className="flex-1">
                                    <h3 className="font-bold text-lg text-gray-900 mb-2">{scope.name}</h3>
                                    <p className="text-gray-600 leading-relaxed">{scope.description}</p>
                                    {field.value === scope.id && (
                                      <div className="mt-4">
                                        <Badge className="text-white px-3 py-1" style={{ backgroundColor: '#1E40AF' }}>
                                          <CheckCircle className="h-4 w-4 mr-2" />
                                          Selected
                                        </Badge>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          </div>
                        ))}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Navigation for Step 0 - FIXED AND PROMINENT */}
                <div 
                  className="flex justify-between items-center pt-8 mt-8 border-t-2 border-blue-100 bg-gray-50 p-6 rounded-lg"
                  style={{ 
                    backgroundColor: '#F9FAFB',
                    border: '2px solid #BFDBFE',
                    marginTop: '24px',
                    paddingTop: '24px'
                  }}
                >
                  <div className="text-gray-600 font-medium">
                    Step 1 of 5 • Select engagement scope to continue
                  </div>
                  <Button
                    type="button"
                    onClick={() => {
                      const selectedScope = form.getValues("engagementScope");
                      console.log('Continue button clicked, scope:', selectedScope);
                      if (selectedScope) {
                        setCurrentStep(1);
                      } else {
                        toast({
                          title: "Selection Required",
                          description: "Please select an engagement scope to continue.",
                          variant: "destructive"
                        });
                      }
                    }}
                    disabled={!form.getValues("engagementScope")}
                    className="text-white px-8 py-3 text-lg font-semibold shadow-lg transition-all duration-200"
                    style={{ 
                      background: form.getValues("engagementScope") 
                        ? 'linear-gradient(135deg, #1E40AF 0%, #2563EB 100%)'
                        : 'linear-gradient(135deg, #9CA3AF 0%, #6B7280 100%)',
                      borderRadius: '8px'
                    }}
                  >
                    Continue to Planning Objectives
                    <ArrowRight className="h-5 w-5 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 1: Planning Objectives */}
          {currentStep === 1 && (
            <Card className="bg-white border-0" style={{ borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
              <CardHeader style={{ padding: '24px 24px 0 24px' }}>
                <div className="text-center">
                  <CardTitle className="text-2xl font-bold text-gray-900 mb-3">
                    Select Planning Objectives
                  </CardTitle>
                  <p className="text-gray-600 text-lg">
                    Choose specific objectives within your {selectedScopeData?.name || "UNKNOWN"} engagement
                  </p>
                  <div className="mt-4 space-y-2">
                    <Badge variant="outline" className="px-4 py-2" style={{ color: '#1E40AF', borderColor: '#BFDBFE', backgroundColor: '#EBF4FF' }}>
                      {availableObjectives.length} objectives available
                    </Badge>
                    <div className="text-sm text-gray-500">
                      DEBUG: currentScope="{currentScope}", selectedScopeData={selectedScopeData ? "found" : "NOT FOUND"}
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent style={{ padding: '24px' }}>
                <FormField
                  control={form.control}
                  name="planningObjectives"
                  render={({ field }) => (
                    <FormItem>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {availableObjectives.map((objective: string, index: number) => {
                          const isSelected = field.value?.includes(objective) || false;
                          return (
                            <div key={index} className="group">
                              <Card className={`border-2 transition-all duration-300 cursor-pointer ${
                                isSelected
                                  ? "shadow-md"
                                  : "hover:shadow-sm hover:border-blue-300"
                              }`}
                              style={{
                                borderColor: isSelected ? '#1E40AF' : '#D1D5DB',
                                background: isSelected 
                                  ? 'linear-gradient(135deg, #EBF4FF 0%, #DBEAFE 100%)' 
                                  : 'white'
                              }}
                              onClick={() => {
                                const currentValue = field.value || [];
                                const newValue = currentValue.includes(objective)
                                  ? currentValue.filter((val: string) => val !== objective)
                                  : [...currentValue, objective];
                                field.onChange(newValue);
                              }}
                              >
                                <CardContent style={{ padding: '20px' }}>
                                  <div className="flex items-start space-x-4">
                                    <div className={`p-2 rounded-lg transition-colors duration-300 ${
                                      isSelected
                                        ? "text-white"
                                        : "bg-gray-100 text-blue-600 group-hover:bg-blue-100"
                                    }`} style={isSelected ? { backgroundColor: '#1E40AF' } : {}}>
                                      <div className={`w-4 h-4 border-2 rounded flex items-center justify-center ${
                                        isSelected ? "border-white bg-white" : "border-gray-400"
                                      }`}>
                                        {isSelected && <CheckCircle className="h-3 w-3" style={{ color: '#1E40AF' }} />}
                                      </div>
                                    </div>
                                    <div className="flex-1">
                                      <h4 className="font-bold text-gray-900 mb-2">{objective}</h4>
                                      {isSelected && (
                                        <Badge className="text-white px-2 py-1 text-xs" style={{ backgroundColor: '#1E40AF' }}>
                                          <CheckCircle className="h-3 w-3 mr-1" />
                                          Selected
                                        </Badge>
                                      )}
                                    </div>
                                  </div>
                                </CardContent>
                              </Card>
                            </div>
                          );
                        })}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Navigation for Step 1 - ALWAYS VISIBLE */}
                <div className="flex justify-between items-center pt-8 mt-8 border-t-2 border-blue-100 bg-gray-50 p-6 rounded-lg">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={prevStep}
                    className="px-8 py-3 text-lg font-semibold border-2"
                    style={{ borderRadius: '8px', borderColor: '#6B7280' }}
                  >
                    <ArrowLeft className="h-5 w-5 mr-2" />
                    Back to Engagement Scope
                  </Button>
                  <Button
                    type="button"
                    onClick={nextStep}
                    disabled={!form.getValues("planningObjectives") || form.getValues("planningObjectives").length === 0}
                    className="text-white px-8 py-3 text-lg font-semibold shadow-lg"
                    style={{ 
                      background: 'linear-gradient(135deg, #1E40AF 0%, #2563EB 100%)',
                      borderRadius: '8px'
                    }}
                  >
                    Continue to Concept Modules ({form.getValues("planningObjectives")?.length || 0} selected)
                    <ArrowRight className="h-5 w-5 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 2: Concept Modules */}
          {currentStep === 2 && (
            <Card className="bg-white border-0" style={{ borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
              <CardHeader style={{ padding: '24px 24px 0 24px' }}>
                <div className="text-center">
                  <CardTitle className="text-2xl font-bold text-gray-900 mb-3">
                    Select Concept Modules
                  </CardTitle>
                  <p className="text-gray-600 text-lg">
                    Choose specialized PDF guides relevant to your {selectedScopeData?.name} engagement
                  </p>
                  <div className="mt-4">
                    <Badge variant="outline" className="px-4 py-2" style={{ color: '#1E40AF', borderColor: '#BFDBFE', backgroundColor: '#EBF4FF' }}>
                      {availableModules.length} modules available
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent style={{ padding: '24px' }}>
                <FormField
                  control={form.control}
                  name="conceptModules"
                  render={({ field }) => (
                    <FormItem>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {availableModules.map((module: string, index: number) => {
                          const isSelected = field.value?.includes(module) || false;
                          return (
                            <div key={index} className="group">
                              <Card className={`border-2 transition-all duration-300 cursor-pointer hover:scale-105 ${
                                isSelected
                                  ? "shadow-lg transform scale-105"
                                  : "hover:shadow-md hover:border-blue-300"
                              }`}
                              style={{
                                borderColor: isSelected ? '#1E40AF' : '#D1D5DB',
                                background: isSelected 
                                  ? 'linear-gradient(135deg, #EBF4FF 0%, #DBEAFE 100%)' 
                                  : 'white'
                              }}
                              onClick={() => {
                                const currentValue = field.value || [];
                                const newValue = currentValue.includes(module)
                                  ? currentValue.filter((val: string) => val !== module)
                                  : [...currentValue, module];
                                field.onChange(newValue);
                              }}
                              >
                                <CardContent style={{ padding: '24px' }}>
                                  <div className="flex items-start space-x-4">
                                    <div className={`p-3 rounded-xl transition-colors duration-300 ${
                                      isSelected
                                        ? "text-white"
                                        : "bg-gray-100 text-blue-600 group-hover:bg-blue-100"
                                    }`} style={isSelected ? { backgroundColor: '#1E40AF' } : {}}>
                                      <FileText className="h-6 w-6" />
                                    </div>
                                    <div className="flex-1">
                                      <h3 className="font-bold text-lg text-gray-900 mb-2">{module}</h3>
                                      <p className="text-gray-600 leading-relaxed mb-3">Professional tax guidance document</p>
                                      {isSelected && (
                                        <Badge className="text-white px-3 py-1" style={{ backgroundColor: '#1E40AF' }}>
                                          <CheckCircle className="h-4 w-4 mr-2" />
                                          Selected for Download
                                        </Badge>
                                      )}
                                    </div>
                                  </div>
                                </CardContent>
                              </Card>
                            </div>
                          );
                        })}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Navigation for Step 2 - PROMINENT */}
                <div className="flex justify-between items-center pt-8 mt-8 border-t-2 border-blue-100 bg-gray-50 p-6 rounded-lg">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={prevStep}
                    className="px-8 py-3 text-lg font-semibold border-2"
                    style={{ borderRadius: '8px', borderColor: '#6B7280' }}
                  >
                    <ArrowLeft className="h-5 w-5 mr-2" />
                    Back to Planning Objectives
                  </Button>
                  <Button
                    type="button"
                    onClick={nextStep}
                    disabled={!form.getValues("conceptModules") || form.getValues("conceptModules").length === 0}
                    className="text-white px-8 py-3 text-lg font-semibold shadow-lg"
                    style={{ 
                      background: 'linear-gradient(135deg, #1E40AF 0%, #2563EB 100%)',
                      borderRadius: '8px'
                    }}
                  >
                    Continue to Fact Pattern ({form.getValues("conceptModules")?.length || 0} modules)
                    <ArrowRight className="h-5 w-5 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 3: Fact Pattern Input */}
          {currentStep === 3 && (
            <Card className="bg-white border-0" style={{ borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
              <CardHeader style={{ padding: '24px 24px 0 24px' }}>
                <div className="text-center">
                  <CardTitle className="text-2xl font-bold text-gray-900 mb-3">
                    Enter Fact Pattern Details
                  </CardTitle>
                  <p className="text-gray-600 text-lg">
                    Provide comprehensive details about your client's situation
                  </p>
                </div>
              </CardHeader>
              <CardContent style={{ padding: '24px' }}>
                <FormField
                  control={form.control}
                  name="factPattern"
                  render={({ field }) => (
                    <FormItem>
                      <div className="relative">
                        <Textarea
                          {...field}
                          placeholder="Enter detailed fact pattern including client background, financial situation, tax goals, and specific circumstances..."
                          className="min-h-[300px] text-base leading-relaxed resize-none"
                          style={{ 
                            borderRadius: '6px',
                            borderColor: '#D1D5DB'
                          }}
                          maxLength={10000}
                          onChange={(e) => {
                            field.onChange(e);
                            setCharacterCount(e.target.value.length);
                          }}
                          onFocus={(e) => {
                            e.target.style.borderColor = '#1E40AF';
                          }}
                          onBlur={(e) => {
                            e.target.style.borderColor = '#D1D5DB';
                          }}
                        />
                        <div className="absolute bottom-3 right-3 text-sm text-gray-500 bg-white px-2 py-1 rounded-md shadow-sm">
                          {characterCount}/10,000
                        </div>
                      </div>
                      <FormDescription className="text-gray-600 mt-3">
                        Include client background, financial situation, tax objectives, and any relevant circumstances.
                        Minimum 50 characters required.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Navigation for Step 3 - PROMINENT */}
                <div className="flex justify-between items-center pt-8 mt-8 border-t-2 border-blue-100 bg-gray-50 p-6 rounded-lg">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={prevStep}
                    className="px-8 py-3 text-lg font-semibold border-2"
                    style={{ borderRadius: '8px', borderColor: '#6B7280' }}
                  >
                    <ArrowLeft className="h-5 w-5 mr-2" />
                    Back to Concept Modules
                  </Button>
                  <Button
                    type="button"
                    onClick={nextStep}
                    disabled={form.getValues("factPattern").length < 50}
                    className="text-white px-8 py-3 text-lg font-semibold shadow-lg"
                    style={{ 
                      background: 'linear-gradient(135deg, #1E40AF 0%, #2563EB 100%)',
                      borderRadius: '8px'
                    }}
                  >
                    Continue to Summary ({form.getValues("factPattern").length} chars)
                    <ArrowRight className="h-5 w-5 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 4: Results Summary */}
          {currentStep === 4 && (
            <Card className="bg-white border-0" style={{ borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
              <CardHeader style={{ padding: '24px 24px 0 24px' }}>
                <div className="text-center">
                  <CardTitle className="text-2xl font-bold text-gray-900 mb-3">
                    Engagement Summary & Downloads
                  </CardTitle>
                  <p className="text-gray-600 text-lg">
                    Review your engagement configuration and download your modular reports
                  </p>
                </div>
              </CardHeader>
              <CardContent style={{ padding: '24px' }}>
                <div className="space-y-8">
                  {/* Engagement Overview */}
                  <div className="rounded-xl p-6" style={{ background: 'linear-gradient(135deg, #EBF4FF 0%, #DBEAFE 100%)' }}>
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Engagement Overview</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <p className="text-sm font-medium text-gray-600 mb-2">Engagement Scope</p>
                        <p className="text-lg font-semibold text-gray-900">
                          {selectedScopeData?.name}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-600 mb-2">Planning Objectives</p>
                        <p className="text-lg font-semibold text-gray-900">
                          {form.getValues("planningObjectives").length} selected
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-600 mb-2">Concept Modules</p>
                        <p className="text-lg font-semibold text-gray-900">
                          {form.getValues("conceptModules").length} modules
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-600 mb-2">Fact Pattern Length</p>
                        <p className="text-lg font-semibold text-gray-900">
                          {form.getValues("factPattern").length} characters
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Selected Planning Objectives */}
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Selected Planning Objectives</h3>
                    <ul className="space-y-2">
                      {form.getValues("planningObjectives").map((objective: string, index: number) => (
                        <li key={index} className="flex items-center text-gray-700">
                          <CheckCircle className="h-4 w-4 mr-3" style={{ color: '#10B981' }} />
                          {objective}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Selected Modules */}
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Selected Concept Modules</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {form.getValues("conceptModules").map((module: string, index: number) => (
                        <Card key={index} className="border border-blue-200 bg-blue-50">
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-3">
                                <FileText className="h-5 w-5 text-blue-600" />
                                <div>
                                  <h4 className="font-semibold text-gray-900">{module}</h4>
                                  <p className="text-sm text-gray-600">PDF Guide</p>
                                </div>
                              </div>
                              <Button
                                size="sm"
                                className="text-white"
                                style={{ background: 'linear-gradient(135deg, #1E40AF 0%, #2563EB 100%)' }}
                                onClick={() => {
                                  // Mock download URLs for demo
                                  const mockDownloads: { [key: string]: string } = {
                                    "Credits vs Deductions Explainer": "/downloads/credits-vs-deductions.pdf",
                                    "AMT Mitigation Flowchart": "/downloads/amt-mitigation.pdf"
                                  };
                                  const url = mockDownloads[module] || "/downloads/sample.pdf";
                                  window.open(url, '_blank');
                                }}
                              >
                                <Download className="h-4 w-4 mr-2" />
                                Download
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>

                  {/* Download Section */}
                  <div className="rounded-xl p-6" style={{ background: 'linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)' }}>
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Advanced Reports</h3>
                    <div className="space-y-4">
                      {/* Dynamic Report Generation */}
                      <div>
                        <Button
                          onClick={() => handleSubmit(form.getValues())}
                          disabled={generateReportMutation.isPending}
                          className="text-white text-lg px-8 py-4"
                          style={{ background: 'linear-gradient(135deg, #1E40AF 0%, #2563EB 100%)' }}
                        >
                          {generateReportMutation.isPending ? (
                            <>
                              <LoadingSpinner className="h-5 w-5 mr-3" />
                              Generating Dynamic Report...
                            </>
                          ) : (
                            <>
                              <Download className="h-5 w-5 mr-3" />
                              Download Dynamic Report
                            </>
                          )}
                        </Button>
                      </div>

                      {/* Coming Soon */}
                      <div>
                        <Button
                          disabled
                          variant="outline"
                          className="bg-gray-100 text-gray-500 cursor-not-allowed text-lg px-8 py-4"
                        >
                          <Clock className="h-5 w-5 mr-3" />
                          Run Advanced AI Analysis (Coming Soon)
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}



          </form>
        </Form>
      </div>
    </div>
  );
}