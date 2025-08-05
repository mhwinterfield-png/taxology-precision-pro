import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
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
  const [selectedScope, setSelectedScope] = useState<string>("");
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

  const watchedScope = form.watch("engagementScope");

  // Update selected scope when form changes
  useEffect(() => {
    setSelectedScope(watchedScope);
    // Clear objectives when scope changes
    if (watchedScope !== selectedScope) {
      form.setValue("planningObjectives", []);
    }
  }, [watchedScope, selectedScope, form]);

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

  const progress = ((currentStep + 1) / steps.length) * 100;

  const nextStep = () => {
    // Validate current step before proceeding
    const currentFormData = form.getValues();
    
    if (currentStep === 0 && !currentFormData.engagementScope) {
      toast({
        title: "Please Select Engagement Scope",
        description: "Choose an engagement scope to continue.",
        variant: "destructive",
      });
      return;
    }
    
    if (currentStep === 1 && !currentFormData.planningObjectives.length) {
      toast({
        title: "Please Select Planning Objectives",
        description: "Choose at least one planning objective to continue.", 
        variant: "destructive",
      });
      return;
    }
    
    if (currentStep === 2 && !currentFormData.conceptModules.length) {
      toast({
        title: "Please Select Concept Modules",
        description: "Choose at least one concept module to continue.",
        variant: "destructive",
      });
      return;
    }
    
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleSubmit = (data: TaxologyFlowData) => {
    console.log("Form submission data:", data);
    
    // Validation check
    if (!data.engagementScope) {
      toast({
        title: "Missing Engagement Scope",
        description: "Please select an engagement scope.",
        variant: "destructive",
      });
      return;
    }

    if (!data.planningObjectives.length) {
      toast({
        title: "Missing Planning Objectives", 
        description: "Please select at least one planning objective.",
        variant: "destructive",
      });
      return;
    }

    if (!data.conceptModules.length) {
      toast({
        title: "Missing Concept Modules",
        description: "Please select at least one concept module.",
        variant: "destructive", 
      });
      return;
    }

    if (!data.factPattern || data.factPattern.length < 50) {
      toast({
        title: "Insufficient Fact Pattern",
        description: "Please enter at least 50 characters in the fact pattern.",
        variant: "destructive",
      });
      return;
    }

    generateReportMutation.mutate(data);
  };

  const getScopeIcon = (scope: string) => {
    switch (scope) {
      case "individual-tax":
        return <Users className="h-6 w-6" />;
      case "business-tax":
        return <Building className="h-6 w-6" />;
      case "estate-planning":
        return <Heart className="h-6 w-6" />;
      case "bankruptcy":
        return <AlertTriangle className="h-6 w-6" />;
      default:
        return <FileText className="h-6 w-6" />;
    }
  };

  const availableObjectives = dropdownData?.objectives?.[selectedScope] || [];
  const availableModules = dropdownData?.modules?.filter((module: any) => 
    module.applicableScopes.includes(selectedScope)
  ) || [];

  if (dataLoading) {
    return (
      <Card className="bg-white rounded-xl shadow-lg border border-gray-200">
        <CardContent className="p-8 text-center">
          <LoadingSpinner className="mx-auto mb-4 h-8 w-8" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Loading Taxology Precision Pro</h3>
          <p className="text-gray-600">Initializing modular planning system...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Progress */}
      <Card className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl shadow-lg">
        <CardHeader className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <CardTitle className="text-2xl font-bold">Taxology Precision Pro</CardTitle>
              <p className="text-blue-100 mt-1">Modular Tax & Estate Planning System</p>
            </div>
            <Badge variant="secondary" className="bg-white/20 text-white px-4 py-2">
              Step {currentStep + 1} of {steps.length}
            </Badge>
          </div>
          
          <div className="space-y-3">
            <div className="flex justify-between text-sm text-blue-100">
              <span>{steps[currentStep]}</span>
              <span>{Math.round(progress)}% Complete</span>
            </div>
            <Progress value={progress} className="bg-white/20" />
            
            {/* Step indicators */}
            <div className="flex justify-between items-center mt-4">
              {steps.map((step, index) => (
                <div key={index} className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold ${
                    index <= currentStep 
                      ? "bg-white text-blue-600" 
                      : "bg-white/20 text-blue-200"
                  }`}>
                    {index < currentStep ? <CheckCircle className="h-4 w-4" /> : index + 1}
                  </div>
                  <span className="text-xs text-blue-100 mt-1 text-center hidden sm:block">
                    {step}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </CardHeader>
      </Card>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          
          {/* Step 0: Engagement Scope Selection */}
          {currentStep === 0 && (
            <Card className="bg-white rounded-xl shadow-lg border border-gray-200">
              <CardHeader className="p-6 border-b border-gray-200">
                <CardTitle className="text-xl font-semibold text-gray-900">
                  Select Engagement Scope
                </CardTitle>
                <p className="text-gray-600 mt-2">
                  Choose the primary focus area for your tax planning engagement
                </p>
              </CardHeader>
              <CardContent className="p-6">
                <FormField
                  control={form.control}
                  name="engagementScope"
                  render={({ field }) => (
                    <FormItem>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {dropdownData?.scopes?.map((scope: any) => (
                          <Card
                            key={scope.value}
                            className={`cursor-pointer transition-all hover:shadow-md ${
                              field.value === scope.value
                                ? "ring-2 ring-blue-500 bg-blue-50"
                                : "hover:bg-gray-50"
                            }`}
                            onClick={() => field.onChange(scope.value)}
                          >
                            <CardContent className="p-6">
                              <div className="flex items-start space-x-4">
                                <div className="text-blue-600 mt-1">
                                  {getScopeIcon(scope.value)}
                                </div>
                                <div className="flex-1">
                                  <h3 className="font-semibold text-gray-900 mb-2">{scope.label}</h3>
                                  <p className="text-sm text-gray-600">{scope.description}</p>
                                  {field.value === scope.value && (
                                    <Badge className="mt-2 bg-blue-600">Selected</Badge>
                                  )}
                                </div>
                              </div>
                            </CardContent>
                          </Card>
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
            <Card className="bg-white rounded-xl shadow-lg border border-gray-200">
              <CardHeader className="p-6 border-b border-gray-200">
                <CardTitle className="text-xl font-semibold text-gray-900">
                  Select Planning Objectives
                </CardTitle>
                <p className="text-gray-600 mt-2">
                  Choose specific objectives within your engagement scope
                </p>
              </CardHeader>
              <CardContent className="p-6">
                <FormField
                  control={form.control}
                  name="planningObjectives"
                  render={({ field }) => (
                    <FormItem>
                      <div className="space-y-4">
                        {availableObjectives.map((objective: any) => (
                          <div
                            key={objective.value}
                            className="flex items-start space-x-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
                          >
                            <Checkbox
                              checked={field.value?.includes(objective.value) || false}
                              onCheckedChange={(checked) => {
                                const currentValue = field.value || [];
                                if (checked) {
                                  field.onChange([...currentValue, objective.value]);
                                } else {
                                  field.onChange(currentValue.filter((val: string) => val !== objective.value));
                                }
                              }}
                            />
                            <div className="flex-1">
                              <h4 className="font-medium text-gray-900">{objective.label}</h4>
                              <p className="text-sm text-gray-600 mt-1">{objective.description}</p>
                            </div>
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

          {/* Step 2: Concept Modules */}
          {currentStep === 2 && (
            <Card className="bg-white rounded-xl shadow-lg border border-gray-200">
              <CardHeader className="p-6 border-b border-gray-200">
                <CardTitle className="text-xl font-semibold text-gray-900">
                  Select Concept Modules
                </CardTitle>
                <p className="text-gray-600 mt-2">
                  Choose relevant PDF guides to include in your client report
                </p>
              </CardHeader>
              <CardContent className="p-6">
                <FormField
                  control={form.control}
                  name="conceptModules"
                  render={({ field }) => (
                    <FormItem>
                      <div className="space-y-4">
                        {availableModules.map((module: any) => (
                          <div
                            key={module.id}
                            className="flex items-start space-x-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
                          >
                            <Checkbox
                              checked={field.value?.includes(module.id) || false}
                              onCheckedChange={(checked) => {
                                const currentValue = field.value || [];
                                if (checked) {
                                  field.onChange([...currentValue, module.id]);
                                } else {
                                  field.onChange(currentValue.filter((val: string) => val !== module.id));
                                }
                              }}
                            />
                            <FileText className="h-5 w-5 text-blue-600 mt-0.5" />
                            <div className="flex-1">
                              <h4 className="font-medium text-gray-900">{module.title}</h4>
                              <p className="text-sm text-gray-600 mt-1">{module.description}</p>
                              <Badge variant="outline" className="mt-2 text-xs">
                                {module.filename}
                              </Badge>
                            </div>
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

          {/* Step 3: Fact Pattern Input */}
          {currentStep === 3 && (
            <Card className="bg-white rounded-xl shadow-lg border border-gray-200">
              <CardHeader className="p-6 border-b border-gray-200">
                <CardTitle className="text-xl font-semibold text-gray-900">
                  Detailed Fact Pattern Input (up to 10,000 characters)
                </CardTitle>
                <p className="text-gray-600 mt-2">
                  Enter the client's full scenario here, including assets, entities, tax issues, and any relevant facts for analysis.
                </p>
              </CardHeader>
              <CardContent className="p-6">
                <FormField
                  control={form.control}
                  name="factPattern"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Textarea
                          {...field}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none text-gray-900 placeholder-gray-500"
                          rows={10}
                          placeholder="Enter comprehensive client scenario: Entity structures, ownership interests, transaction details, asset compositions, tax objectives, timing considerations, and any relevant background information that will inform the tax planning analysis..."
                          onChange={(e) => {
                            field.onChange(e);
                            setCharacterCount(e.target.value.length);
                          }}
                        />
                      </FormControl>
                      <div className="flex justify-between items-center mt-2">
                        <FormDescription className="text-sm text-gray-500">
                          Provide comprehensive details for accurate analysis and recommendations
                        </FormDescription>
                        <span className={`text-sm font-medium ${
                          characterCount > 9500 ? 'text-red-500' : 
                          characterCount > 8000 ? 'text-yellow-500' : 'text-gray-400'
                        }`}>
                          {characterCount.toLocaleString()} / 10,000
                        </span>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>
          )}

          {/* Step 4: Results Summary */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <Card className="bg-white rounded-xl shadow-lg border border-gray-200">
                <CardHeader className="p-6 border-b border-gray-200">
                  <CardTitle className="text-xl font-semibold text-gray-900 flex items-center">
                    <CheckCircle className="h-6 w-6 text-green-600 mr-3" />
                    Report Generation Complete
                  </CardTitle>
                  <p className="text-gray-600 mt-2">
                    Your modular tax planning report has been generated successfully
                  </p>
                </CardHeader>
                <CardContent className="p-6">
                  {/* Selected Summary */}
                  <div className="space-y-4 mb-6">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Engagement Scope:</h4>
                      <Badge variant="outline" className="text-sm">
                        {dropdownData?.scopes?.find((s: any) => s.value === form.getValues("engagementScope"))?.label}
                      </Badge>
                    </div>
                    
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Planning Objectives:</h4>
                      <div className="flex flex-wrap gap-2">
                        {form.getValues("planningObjectives").map((objValue: string) => {
                          const obj = availableObjectives.find((o: any) => o.value === objValue);
                          return (
                            <Badge key={objValue} variant="outline" className="text-sm">
                              {obj?.label}
                            </Badge>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Selected Modules ({completedReport?.sections?.length || 0}):</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {completedReport?.sections?.map((section: any) => (
                          <div key={section.moduleId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-center space-x-2">
                              <FileText className="h-4 w-4 text-blue-600" />
                              <span className="text-sm font-medium text-gray-900">{section.title}</span>
                            </div>
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="text-xs"
                              onClick={() => window.open(section.downloadUrl, '_blank')}
                            >
                              <Download className="h-3 w-3 mr-1" />
                              Download
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-3">
                    <Button 
                      size="lg" 
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                      onClick={() => {
                        if (completedReport?.dynamicReportUrl) {
                          window.open(completedReport.dynamicReportUrl, '_blank');
                        }
                      }}
                    >
                      <Download className="h-5 w-5 mr-2" />
                      Download Dynamic Report
                    </Button>
                    
                    <Button size="lg" variant="outline" className="w-full" disabled>
                      <Sparkles className="h-5 w-5 mr-2" />
                      Run Advanced AI Analysis (Coming Soon)
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Navigation */}
          {currentStep < 4 && (
            <Card className="bg-white rounded-xl shadow-lg border border-gray-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <Button
                    type="button"
                    onClick={prevStep}
                    disabled={currentStep === 0}
                    variant="outline"
                    className="flex items-center space-x-2"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Previous</span>
                  </Button>

                  {currentStep === 3 ? (
                    <Button
                      type="submit"
                      disabled={generateReportMutation.isPending}
                      className="bg-green-600 hover:bg-green-700 text-white flex items-center space-x-2"
                      size="lg"
                    >
                      {generateReportMutation.isPending ? (
                        <>
                          <LoadingSpinner className="h-4 w-4" />
                          <span>Generating Report...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle className="h-4 w-4" />
                          <span>Generate Report</span>
                        </>
                      )}
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      onClick={nextStep}
                      className="bg-blue-600 hover:bg-blue-700 text-white flex items-center space-x-2"
                      size="lg"
                    >
                      <span>Next Step</span>
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </form>
      </Form>
    </div>
  );
}