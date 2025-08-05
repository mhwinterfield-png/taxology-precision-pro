import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
  Clock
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

interface TaxologyPrecisionFlowProps {
  onComplete: (data: any) => void;
}

export function TaxologyPrecisionFlow({ onComplete }: TaxologyPrecisionFlowProps) {
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(0);
  const [characterCount, setCharacterCount] = useState(0);
  const [completedReport, setCompletedReport] = useState<any>(null);

  // Fetch dropdown data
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

  const getScopeIcon = (scopeValue: string) => {
    switch (scopeValue) {
      case "individual-tax":
        return <Users className="h-6 w-6" />;
      case "business-tax":
        return <Building className="h-6 w-6" />;
      case "estate-planning":
        return <Heart className="h-6 w-6" />;
      case "tax-controversy":
        return <AlertTriangle className="h-6 w-6" />;
      default:
        return <FileText className="h-6 w-6" />;
    }
  };

  // Get available options based on current scope
  const availableObjectives = dropdownData?.objectives?.[currentScope] || [];
  const availableModules = dropdownData?.modules?.filter((module: any) => 
    module.applicableScopes.includes(currentScope)
  ) || [];

  if (dataLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner className="h-8 w-8" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-8">
      <div className="max-w-4xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Taxology Precision Pro
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Professional-grade modular tax and estate planning system
          </p>
        </div>

        {/* Progress Bar */}
        <Card className="mb-8 bg-white/80 backdrop-blur-sm shadow-lg border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-medium text-gray-600">
                Step {currentStep + 1} of {steps.length}: {steps[currentStep]}
              </span>
              <span className="text-sm font-medium text-blue-600">
                {Math.round(progressPercentage)}% Complete
              </span>
            </div>
            <Progress value={progressPercentage} className="h-2" />
            <div className="flex justify-between mt-3">
              {steps.map((step, index) => (
                <div
                  key={index}
                  className={`text-xs ${
                    index <= currentStep ? "text-blue-600 font-medium" : "text-gray-400"
                  }`}
                >
                  {step}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Main Content */}
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-8">
          
          {/* Step 0: Engagement Scope Selection */}
          {currentStep === 0 && (
            <Card className="bg-white rounded-2xl shadow-xl border-0">
              <CardHeader className="p-8 border-b border-gray-100">
                <div className="text-center">
                  <CardTitle className="text-2xl font-bold text-gray-900 mb-3">
                    Select Engagement Scope
                  </CardTitle>
                  <p className="text-gray-600 text-lg">
                    Choose the primary focus area for your tax planning engagement
                  </p>
                </div>
              </CardHeader>
              <CardContent className="p-8">
                <FormField
                  control={form.control}
                  name="engagementScope"
                  render={({ field }) => (
                    <FormItem>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {dropdownData?.scopes?.map((scope: any) => (
                          <div
                            key={scope.value}
                            className={`group cursor-pointer transition-all duration-300 hover:scale-105 ${
                              field.value === scope.value
                                ? "transform scale-105"
                                : ""
                            }`}
                            onClick={() => {
                              field.onChange(scope.value);
                              // Clear objectives when scope changes
                              form.setValue("planningObjectives", []);
                            }}
                          >
                            <Card className={`h-full border-2 transition-all duration-300 ${
                              field.value === scope.value
                                ? "border-blue-500 bg-gradient-to-br from-blue-50 to-indigo-50 shadow-lg"
                                : "border-gray-200 hover:border-blue-300 hover:shadow-md"
                            }`}>
                              <CardContent className="p-6">
                                <div className="flex items-start space-x-4">
                                  <div className={`p-3 rounded-xl transition-colors duration-300 ${
                                    field.value === scope.value
                                      ? "bg-blue-600 text-white"
                                      : "bg-gray-100 text-blue-600 group-hover:bg-blue-100"
                                  }`}>
                                    {getScopeIcon(scope.value)}
                                  </div>
                                  <div className="flex-1">
                                    <h3 className="font-bold text-lg text-gray-900 mb-2">{scope.label}</h3>
                                    <p className="text-gray-600 leading-relaxed">{scope.description}</p>
                                    {field.value === scope.value && (
                                      <div className="mt-4">
                                        <Badge className="bg-blue-600 text-white px-3 py-1">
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
              </CardContent>
            </Card>
          )}

          {/* Step 1: Planning Objectives */}
          {currentStep === 1 && (
            <Card className="bg-white rounded-2xl shadow-xl border-0">
              <CardHeader className="p-8 border-b border-gray-100">
                <div className="text-center">
                  <CardTitle className="text-2xl font-bold text-gray-900 mb-3">
                    Select Planning Objectives
                  </CardTitle>
                  <p className="text-gray-600 text-lg">
                    Choose specific objectives within your {dropdownData?.scopes?.find((s: any) => s.value === currentScope)?.label} engagement
                  </p>
                </div>
              </CardHeader>
              <CardContent className="p-8">
                <FormField
                  control={form.control}
                  name="planningObjectives"
                  render={({ field }) => (
                    <FormItem>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {availableObjectives.map((objective: any) => {
                          const isSelected = field.value?.includes(objective.value) || false;
                          return (
                            <div key={objective.value} className="group">
                              <Card className={`border-2 transition-all duration-300 cursor-pointer ${
                                isSelected
                                  ? "border-blue-500 bg-gradient-to-br from-blue-50 to-indigo-50 shadow-md"
                                  : "border-gray-200 hover:border-blue-300 hover:shadow-sm"
                              }`}
                              onClick={() => {
                                const currentValue = field.value || [];
                                const newValue = currentValue.includes(objective.value)
                                  ? currentValue.filter((val: string) => val !== objective.value)
                                  : [...currentValue, objective.value];
                                field.onChange(newValue);
                              }}
                              >
                                <CardContent className="p-6">
                                  <div className="flex items-start space-x-4">
                                    <div className={`p-2 rounded-lg transition-colors duration-300 ${
                                      isSelected
                                        ? "bg-blue-600 text-white"
                                        : "bg-gray-100 text-blue-600 group-hover:bg-blue-100"
                                    }`}>
                                      {/* Simple div instead of Checkbox to avoid re-render issues */}
                                      <div className={`w-4 h-4 border-2 rounded flex items-center justify-center ${
                                        isSelected ? "border-white bg-white" : "border-gray-400"
                                      }`}>
                                        {isSelected && <CheckCircle className="h-3 w-3 text-blue-600" />}
                                      </div>
                                    </div>
                                    <div className="flex-1">
                                      <h4 className="font-bold text-gray-900 mb-2">{objective.label}</h4>
                                      <p className="text-gray-600 text-sm leading-relaxed">{objective.description}</p>
                                      {isSelected && (
                                        <Badge className="mt-3 bg-blue-600 text-white px-2 py-1 text-xs">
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
              </CardContent>
            </Card>
          )}

          {/* Step 2: Concept Modules */}
          {currentStep === 2 && (
            <Card className="bg-white rounded-2xl shadow-xl border-0">
              <CardHeader className="p-8 border-b border-gray-100">
                <div className="text-center">
                  <CardTitle className="text-2xl font-bold text-gray-900 mb-3">
                    Select Concept Modules
                  </CardTitle>
                  <p className="text-gray-600 text-lg">
                    Choose specialized PDF guides relevant to your {dropdownData?.scopes?.find((s: any) => s.value === currentScope)?.label} engagement
                  </p>
                  <div className="mt-4">
                    <Badge variant="outline" className="text-blue-600 border-blue-200 bg-blue-50 px-4 py-2">
                      {availableModules.length} modules available
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-8">
                <FormField
                  control={form.control}
                  name="conceptModules"
                  render={({ field }) => (
                    <FormItem>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {availableModules.map((module: any) => {
                          const isSelected = field.value?.includes(module.id) || false;
                          return (
                            <div key={module.id} className="group">
                              <Card className={`border-2 transition-all duration-300 cursor-pointer hover:scale-105 ${
                                isSelected
                                  ? "border-blue-500 bg-gradient-to-br from-blue-50 to-indigo-50 shadow-lg transform scale-105"
                                  : "border-gray-200 hover:border-blue-300 hover:shadow-md"
                              }`}
                              onClick={() => {
                                const currentValue = field.value || [];
                                const newValue = currentValue.includes(module.id)
                                  ? currentValue.filter((val: string) => val !== module.id)
                                  : [...currentValue, module.id];
                                field.onChange(newValue);
                              }}
                              >
                                <CardContent className="p-6">
                                  <div className="flex items-start space-x-4">
                                    <div className={`p-3 rounded-xl transition-colors duration-300 ${
                                      isSelected
                                        ? "bg-blue-600 text-white"
                                        : "bg-gray-100 text-blue-600 group-hover:bg-blue-100"
                                    }`}>
                                      <FileText className="h-6 w-6" />
                                    </div>
                                    <div className="flex-1">
                                      <h3 className="font-bold text-lg text-gray-900 mb-2">{module.title}</h3>
                                      <p className="text-gray-600 leading-relaxed mb-3">{module.description}</p>
                                      <div className="flex flex-wrap gap-2 mb-3">
                                        {module.tags?.map((tag: string, index: number) => (
                                          <Badge key={index} variant="secondary" className="text-xs px-2 py-1">
                                            {tag}
                                          </Badge>
                                        ))}
                                      </div>
                                      {isSelected && (
                                        <Badge className="bg-blue-600 text-white px-3 py-1">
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
              </CardContent>
            </Card>
          )}

          {/* Step 3: Fact Pattern Input */}
          {currentStep === 3 && (
            <Card className="bg-white rounded-2xl shadow-xl border-0">
              <CardHeader className="p-8 border-b border-gray-100">
                <div className="text-center">
                  <CardTitle className="text-2xl font-bold text-gray-900 mb-3">
                    Enter Fact Pattern Details
                  </CardTitle>
                  <p className="text-gray-600 text-lg">
                    Provide comprehensive details about your client's situation
                  </p>
                </div>
              </CardHeader>
              <CardContent className="p-8">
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
                          maxLength={10000}
                          onChange={(e) => {
                            field.onChange(e);
                            setCharacterCount(e.target.value.length);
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
              </CardContent>
            </Card>
          )}

          {/* Step 4: Results Summary */}
          {currentStep === 4 && (
            <Card className="bg-white rounded-2xl shadow-xl border-0">
              <CardHeader className="p-8 border-b border-gray-100">
                <div className="text-center">
                  <CardTitle className="text-2xl font-bold text-gray-900 mb-3">
                    Engagement Summary & Downloads
                  </CardTitle>
                  <p className="text-gray-600 text-lg">
                    Review your engagement configuration and download your modular reports
                  </p>
                </div>
              </CardHeader>
              <CardContent className="p-8">
                <div className="space-y-8">
                  {/* Engagement Overview */}
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Engagement Overview</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <p className="text-sm font-medium text-gray-600 mb-2">Engagement Scope</p>
                        <p className="text-lg font-semibold text-gray-900">
                          {dropdownData?.scopes?.find((s: any) => s.value === form.getValues("engagementScope"))?.label}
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

                  {/* Selected Modules */}
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Selected Concept Modules</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {form.getValues("conceptModules").map((moduleId: string) => {
                        const module = availableModules.find((m: any) => m.id === moduleId);
                        return module ? (
                          <Card key={module.id} className="border border-blue-200 bg-blue-50">
                            <CardContent className="p-4">
                              <div className="flex items-center space-x-3">
                                <FileText className="h-5 w-5 text-blue-600" />
                                <div>
                                  <h4 className="font-semibold text-gray-900">{module.title}</h4>
                                  <p className="text-sm text-gray-600">{module.description}</p>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ) : null;
                      })}
                    </div>
                  </div>

                  {/* Download Section */}
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Download Reports</h3>
                    <div className="space-y-4">
                      {/* Individual Module Downloads */}
                      <div>
                        <h4 className="font-semibold text-gray-800 mb-3">Individual Concept Modules</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {form.getValues("conceptModules").map((moduleId: string) => {
                            const module = availableModules.find((m: any) => m.id === moduleId);
                            return module ? (
                              <Button
                                key={module.id}
                                variant="outline"
                                className="justify-start h-auto p-4 border-green-200 hover:bg-green-50"
                                onClick={() => {
                                  window.open(`/downloads/${module.filename}`, '_blank');
                                }}
                              >
                                <Download className="h-4 w-4 mr-3" />
                                <div className="text-left">
                                  <div className="font-medium">{module.title}</div>
                                  <div className="text-xs text-gray-600">{module.filename}</div>
                                </div>
                              </Button>
                            ) : null;
                          })}
                        </div>
                      </div>

                      {/* Dynamic Report Generation */}
                      <div className="border-t pt-4">
                        <h4 className="font-semibold text-gray-800 mb-3">Custom Analysis Report</h4>
                        <Button
                          onClick={() => handleSubmit(form.getValues())}
                          disabled={generateReportMutation.isPending}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 text-lg"
                        >
                          {generateReportMutation.isPending ? (
                            <>
                              <LoadingSpinner className="h-5 w-5 mr-3" />
                              Generating Report...
                            </>
                          ) : (
                            <>
                              <Sparkles className="h-5 w-5 mr-3" />
                              Generate Custom Analysis Report
                            </>
                          )}
                        </Button>
                      </div>

                      {/* Coming Soon */}
                      <div className="border-t pt-4">
                        <Button
                          disabled
                          variant="outline"
                          className="bg-gray-100 text-gray-500 cursor-not-allowed px-6 py-3 text-lg"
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

          {/* Navigation Buttons */}
          <div className="flex justify-between items-center pt-8">
            <Button
              type="button"
              variant="outline"
              onClick={prevStep}
              disabled={currentStep === 0}
              className="px-6 py-3"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Previous
            </Button>

            {currentStep < 4 && (
              <Button
                type="button"
                onClick={nextStep}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3"
              >
                Next
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            )}
          </div>

          </form>
        </Form>
      </div>
    </div>
  );
}