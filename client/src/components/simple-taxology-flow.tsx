import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { WelcomePage } from "@/pages/welcome";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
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
  Shield,
  Clock
} from "lucide-react";

const taxologySchema = z.object({
  engagementScope: z.string().min(1, "Please select an engagement scope"),
  planningObjectives: z.array(z.string()).min(1, "Please select at least one planning objective"),
  conceptModules: z.array(z.string()).min(1, "Please select at least one concept module"),
  factPattern: z.string()
    .min(50, "Fact pattern must be at least 50 characters")
    .max(10000, "Fact pattern cannot exceed 10,000 characters"),
});

type TaxologyData = z.infer<typeof taxologySchema>;

interface SimpleTaxologyFlowProps {
  onComplete: (data: any) => void;
}

export function SimpleTaxologyFlow({ onComplete }: SimpleTaxologyFlowProps) {
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(0);
  const [characterCount, setCharacterCount] = useState(0);
  const [showWelcome, setShowWelcome] = useState(true);

  const form = useForm<TaxologyData>({
    resolver: zodResolver(taxologySchema),
    defaultValues: {
      engagementScope: "",
      planningObjectives: [],
      conceptModules: [],
      factPattern: "",
    },
  });

  // Simple static data - no complex JSON filtering
  const engagementScopes = [
    {
      id: "individual-tax",
      name: "Individual Tax Planning",
      description: "Comprehensive tax planning for individuals and families",
      icon: <Users className="h-6 w-6" />
    },
    {
      id: "business-structuring",
      name: "Business Tax & Structuring",
      description: "Tax optimization strategies for businesses and entity selection",
      icon: <Building className="h-6 w-6" />
    },
    {
      id: "estate-planning",
      name: "Estate Planning",
      description: "Wealth transfer and estate tax minimization strategies",
      icon: <Heart className="h-6 w-6" />
    },
    {
      id: "bankruptcy-tax",
      name: "Bankruptcy & Insolvency Tax",
      description: "Tax issues in bankruptcy and insolvency situations",
      icon: <Shield className="h-6 w-6" />
    }
  ];

  const planningObjectives = [
    "Credits vs Deductions Optimization",
    "Capital Gains & Loss Harvesting",
    "Retirement Contribution Strategies",
    "Charitable Giving Strategies",
    "AMT Mitigation",
    "State Residency Planning",
    "Entity Type Selection",
    "Owner Salary vs Distribution Planning",
    "QSBS Qualification Strategy",
    "Trust vs Will Selection",
    "Estate Tax Exemption Portability",
    "Debt Cancellation Review"
  ];

  // Watch for engagement scope changes to update modules reactively
  const watchedEngagementScope = useWatch({
    control: form.control,
    name: "engagementScope"
  });

  // Dynamic concept modules based on selected engagement scope
  const getConceptModules = (selectedScope: string) => {
    if (!selectedScope) return [];
    
    const moduleMap: Record<string, string[]> = {
      "individual-tax": [
        "What is the 1040 Form?",
        "Credits vs Deductions Explainer",
        "Capital Gains Overview", 
        "Home Office Deduction Guide",
        "Tax Bracket Visualization 2025",
        "Standard vs Itemized Deduction Decision Tree",
        "Retirement Account Comparison Chart",
        "AMT Mitigation Strategies Flowchart",
        "State Tax Planning Considerations",
        "Tax Loss Harvesting Guide",
        "Estimated Tax Payment Calendar",
        "Child Tax Credit vs Dependent Care Credit",
        "HSA Triple Tax Advantage Explainer",
        "Social Security Taxation Thresholds"
      ],
      "business-structuring": [
        "Entity Comparison Chart",
        "QSBS Benefits Overview",
        "Owner Compensation Guide",
        "Quarterly Business Tax Calendar",
        "Business Deduction Categories Breakdown",
        "Section 199A QBI Deduction Guide",
        "Cash vs Accrual Accounting Decision Matrix",
        "Business Vehicle Deduction Options",
        "Depreciation Methods Comparison",
        "Self-Employment Tax Optimization",
        "Business Formation State-by-State Guide"
      ],
      "estate-planning": [
        "What is a Trust?", 
        "Trust vs Probate Savings Infographic",
        "Revocable vs Irrevocable Trusts",
        "2025 Estate Tax Exemption Thresholds",
        "Beneficiary Designation Best Practices",
        "Power of Attorney Types & Uses",
        "Generation-Skipping Tax Overview",
        "Gift Tax Annual Exclusion Planning"
      ],
      "bankruptcy-tax": [
        "CODI Exclusion Flowchart",
        "Bankruptcy Tax Attributes Overview",
        "Insolvency Test Calculation Worksheet",
        "Discharge of Indebtedness Tax Implications"
      ]
    };
    
    return moduleMap[selectedScope] || [];
  };

  const conceptModules = getConceptModules(watchedEngagementScope || "");

  const steps = [
    "Engagement Scope",
    "Planning Objectives", 
    "Concept Modules",
    "Fact Pattern",
    "Results Summary"
  ];

  const generateReportMutation = useMutation({
    mutationFn: async (data: TaxologyData) => {
      const response = await fetch("/api/generate-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }
      
      // Check if response is PDF
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/pdf')) {
        // Handle PDF download
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = response.headers.get('content-disposition')?.split('filename=')[1]?.replace(/"/g, '') || 'report.pdf';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        return { success: true };
      } else {
        return response.json();
      }
    },
    onSuccess: (data) => {
      toast({
        title: "Report Downloaded Successfully",
        description: "Your tax planning report has been downloaded.",
      });
      onComplete(data);
    },
    onError: (error) => {
      toast({
        title: "Generation Failed", 
        description: error instanceof Error ? error.message : "Failed to generate report. Please try again.",
        variant: "destructive",
      });
    },
  });

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    } else {
      // If on first step, go back to welcome page
      setShowWelcome(true);
    }
  };

  const handleSubmit = (data: TaxologyData) => {
    generateReportMutation.mutate(data);
  };

  const canProceed = (step: number) => {
    switch (step) {
      case 0: return form.getValues("engagementScope") !== "";
      case 1: return form.getValues("planningObjectives").length > 0;
      case 2: return form.getValues("conceptModules").length > 0;
      case 3: return form.getValues("factPattern").length >= 50;
      default: return true;
    }
  };

  // Show welcome page first
  if (showWelcome) {
    return <WelcomePage onStart={() => setShowWelcome(false)} />;
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#F9FAFB' }}>
      {/* Header */}
      <div className="sticky top-0 z-50" style={{ backgroundColor: '#1E40AF', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-white/10 p-2 rounded-lg">
                <FileText className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Taxology Precision Pro</h1>
                <p className="text-blue-100 text-sm">Professional Tax Planning System</p>
              </div>
            </div>
            <div className="text-white text-sm">
              Step {currentStep + 1} of {steps.length} • {Math.round(((currentStep + 1) / steps.length) * 100)}% Complete
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Progress Stepper */}
        <Card className="mb-8 bg-white border-0" style={{ borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <CardContent style={{ padding: '24px' }}>
            <div className="flex items-center justify-between">
              {steps.map((step, index) => (
                <div key={index} className="flex items-center">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${
                    index < currentStep 
                      ? 'bg-green-500 text-white' 
                      : index === currentStep 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-gray-200 text-gray-600'
                  }`}>
                    {index < currentStep ? <CheckCircle className="h-5 w-5" /> : index + 1}
                  </div>
                  <div className="ml-3 hidden md:block">
                    <div className={`text-sm font-medium ${
                      index <= currentStep ? 'text-gray-900' : 'text-gray-500'
                    }`}>
                      {step}
                    </div>
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`w-16 h-1 mx-4 ${
                      index < currentStep ? 'bg-green-500' : 'bg-gray-200'
                    }`} />
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-8">

            {/* Step 0: Engagement Scope */}
            {currentStep === 0 && (
              <Card className="bg-white border-0" style={{ borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                <CardHeader style={{ padding: '24px 24px 0 24px' }}>
                  <div className="text-center">
                    <CardTitle className="text-2xl font-bold text-gray-900 mb-3">
                      Select Engagement Scope
                    </CardTitle>
                    <p className="text-gray-600 text-lg mb-4">
                      Choose the primary focus area for your tax planning engagement
                    </p>
                    <p className="text-gray-500 text-base max-w-3xl mx-auto leading-relaxed">
                      Choose the primary focus area for your tax planning engagement. Each scope contains specialized strategies and educational materials tailored to that planning area. This determines which objectives and modules will be available in the following steps.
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
                          {engagementScopes.map((scope) => (
                            <div
                              key={scope.id}
                              className={`cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-lg ${
                                field.value === scope.id ? "transform scale-[1.02]" : ""
                              }`}
                              onClick={() => field.onChange(scope.id)}
                            >
                              <Card className={`h-full border-2 transition-all duration-300 ${
                                field.value === scope.id
                                  ? "shadow-xl border-blue-600 bg-blue-50"
                                  : "hover:shadow-lg hover:border-blue-400 hover:bg-blue-25 border-gray-200"
                              }`}>
                                <CardContent style={{ padding: '24px' }}>
                                  <div className="flex items-start space-x-4">
                                    <div className={`p-3 rounded-xl ${
                                      field.value === scope.id
                                        ? "bg-blue-600 text-white"
                                        : "bg-gray-100 text-blue-600"
                                    }`}>
                                      {scope.icon}
                                    </div>
                                    <div className="flex-1">
                                      <h3 className="font-bold text-lg text-gray-900 mb-2">{scope.name}</h3>
                                      <p className="text-gray-600 leading-relaxed">{scope.description}</p>
                                      {field.value === scope.id && (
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
              <Card className="bg-white border-0" style={{ borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                <CardHeader style={{ padding: '24px 24px 0 24px' }}>
                  <div className="text-center">
                    <CardTitle className="text-2xl font-bold text-gray-900 mb-3">
                      Select Planning Objectives
                    </CardTitle>
                    <p className="text-gray-600 text-lg mb-4">
                      Choose specific objectives for your tax planning engagement
                    </p>
                    <p className="text-gray-500 text-base max-w-3xl mx-auto leading-relaxed">
                      Select specific tax planning objectives that match your client's situation and goals. These represent the key strategies you want to explore. You can select multiple objectives - each one will influence the available educational modules and final recommendations.
                    </p>
                  </div>
                </CardHeader>
                <CardContent style={{ padding: '24px' }}>
                  <FormField
                    control={form.control}
                    name="planningObjectives"
                    render={({ field }) => (
                      <FormItem>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {planningObjectives.map((objective, index) => {
                            const isSelected = field.value?.includes(objective) || false;
                            return (
                              <div key={index}>
                                <Card 
                                  className={`border-2 transition-all duration-300 cursor-pointer ${
                                    isSelected
                                      ? "shadow-md border-blue-600 bg-blue-50"
                                      : "hover:shadow-sm hover:border-blue-300 border-gray-200"
                                  }`}
                                  onClick={() => {
                                    const currentValue = field.value || [];
                                    const newValue = currentValue.includes(objective)
                                      ? currentValue.filter((val: string) => val !== objective)
                                      : [...currentValue, objective];
                                    field.onChange(newValue);
                                  }}
                                >
                                  <CardContent style={{ padding: '20px' }}>
                                    <div className="flex items-center space-x-3">
                                      <div className={`w-5 h-5 border-2 rounded flex items-center justify-center ${
                                        isSelected ? "border-blue-600 bg-blue-600" : "border-gray-400"
                                      }`}>
                                        {isSelected && <CheckCircle className="h-3 w-3 text-white" />}
                                      </div>
                                      <h4 className="font-medium text-gray-900">{objective}</h4>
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
              <Card className="bg-white border-0" style={{ borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                <CardHeader style={{ padding: '24px 24px 0 24px' }}>
                  <div className="text-center">
                    <CardTitle className="text-2xl font-bold text-gray-900 mb-3">
                      Select Concept Modules
                    </CardTitle>
                    <p className="text-gray-600 text-lg mb-4">
                      Choose specialized PDF guides for your engagement
                    </p>
                    <p className="text-gray-500 text-base max-w-3xl mx-auto leading-relaxed mb-4">
                      Choose educational PDF guides that will help explain tax concepts to your client. These professionally-designed infographics and flowcharts make complex tax strategies easy to understand. Selected modules will be included in your downloadable client materials.
                    </p>
                    <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                      <p className="text-blue-800 font-medium">
                        📋 {conceptModules.length} concept modules available for selection (Scope: {watchedEngagementScope})
                      </p>
                      <p className="text-blue-600 text-sm mt-1">
                        Select at least 1 module to continue • Scroll through options if needed
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent style={{ padding: '24px' }}>
                  <FormField
                    control={form.control}
                    name="conceptModules"
                    render={({ field }) => (
                      <FormItem>

                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-h-96 overflow-y-auto pr-2">
                          {conceptModules.map((module, index) => {
                            const isSelected = field.value?.includes(module) || false;
                            return (
                              <div key={index}>
                                <Card 
                                  className={`border-2 transition-all duration-300 cursor-pointer hover:scale-105 ${
                                    isSelected
                                      ? "shadow-lg transform scale-105 border-blue-600 bg-blue-50"
                                      : "hover:shadow-md hover:border-blue-300 border-gray-200"
                                  }`}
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
                                      <div className={`p-3 rounded-xl ${
                                        isSelected
                                          ? "bg-blue-600 text-white"
                                          : "bg-gray-100 text-blue-600"
                                      }`}>
                                        <FileText className="h-6 w-6" />
                                      </div>
                                      <div className="flex-1">
                                        <h3 className="font-bold text-lg text-gray-900 mb-2">{module}</h3>
                                        <p className="text-gray-600 leading-relaxed mb-3">Professional tax guidance document</p>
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

            {/* Step 3: Fact Pattern */}
            {currentStep === 3 && (
              <Card className="bg-white border-0" style={{ borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                <CardHeader style={{ padding: '24px 24px 0 24px' }}>
                  <div className="text-center">
                    <CardTitle className="text-2xl font-bold text-gray-900 mb-3">
                      Enter Fact Pattern Details
                    </CardTitle>
                    <p className="text-gray-600 text-lg mb-4">
                      Provide comprehensive details about your client's situation
                    </p>
                    <p className="text-gray-500 text-base max-w-3xl mx-auto leading-relaxed">
                      Provide comprehensive details about your client's financial situation, family structure, business interests, and planning goals. The more detail you provide, the more targeted and valuable the analysis will be. Include income sources, assets, liabilities, and any specific concerns or objectives.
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
                            style={{ borderRadius: '6px', borderColor: '#D1D5DB' }}
                            maxLength={10000}
                            onChange={(e) => {
                              field.onChange(e);
                              setCharacterCount(e.target.value.length);
                            }}
                          />
                          <div className="absolute bottom-3 right-3 text-sm text-gray-500 bg-white px-2 py-1 rounded-md shadow-sm">
                            {characterCount}/10,000 characters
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
              <Card className="bg-white border-0" style={{ borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                <CardHeader style={{ padding: '24px 24px 0 24px' }}>
                  <div className="text-center">
                    <CardTitle className="text-2xl font-bold text-gray-900 mb-3">
                      Engagement Summary & Downloads
                    </CardTitle>
                    <p className="text-gray-600 text-lg mb-4">
                      Review your engagement configuration and download your reports
                    </p>
                    <p className="text-gray-500 text-base max-w-3xl mx-auto leading-relaxed">
                      Review your engagement configuration and download your customized planning materials. You'll receive the selected educational modules plus a comprehensive planning framework tailored to your client's situation.
                    </p>
                  </div>
                </CardHeader>
                <CardContent style={{ padding: '24px' }}>
                  <div className="space-y-8">
                    {/* Engagement Overview */}
                    <div className="rounded-xl p-6 bg-blue-50">
                      <h3 className="text-xl font-bold text-gray-900 mb-4">Engagement Overview</h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div>
                          <p className="text-sm font-medium text-gray-600 mb-2">Engagement Scope</p>
                          <p className="text-lg font-semibold text-gray-900">
                            {engagementScopes.find(s => s.id === form.getValues("engagementScope"))?.name}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-600 mb-2">Planning Objectives</p>
                          <div className="space-y-1">
                            {(form.getValues("planningObjectives") as string[]).map((objective: string) => (
                              <div key={objective} className="flex items-center text-sm text-gray-900">
                                <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mr-2"></div>
                                {objective}
                              </div>
                            ))}
                          </div>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-600 mb-2">Concept Modules</p>
                          <div className="space-y-1">
                            {(form.getValues("conceptModules") as string[]).map((module: string) => (
                              <div key={module} className="flex items-center text-sm text-gray-900">
                                <div className="w-1.5 h-1.5 bg-green-600 rounded-full mr-2"></div>
                                {module}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Download Section */}
                    <div className="rounded-xl p-6 bg-green-50">
                      <h3 className="text-xl font-bold text-gray-900 mb-4">Generate Reports</h3>
                      <div className="space-y-4">
                        <Button
                          onClick={() => handleSubmit(form.getValues())}
                          disabled={generateReportMutation.isPending}
                          className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white text-lg px-8 py-4 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                        >
                          {generateReportMutation.isPending ? (
                            <>
                              <LoadingSpinner className="h-5 w-5 mr-3" />
                              Generating Report...
                            </>
                          ) : (
                            <>
                              <Download className="h-5 w-5 mr-3" />
                              Download Comprehensive Report
                            </>
                          )}
                        </Button>
                        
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

                    {/* Sample Downloads Section */}
                    <div className="rounded-xl p-6 bg-blue-50 border-2 border-blue-200">
                      <h3 className="text-xl font-bold text-gray-900 mb-4">Sample Downloads & Reference Content</h3>
                      <div className="space-y-4">
                        
                        {/* Static PDF Files */}
                        <div>
                          <h4 className="font-semibold text-gray-800 mb-2">Static PDF Downloads:</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                            <a
                              href="/downloads/amt-mitigation.pdf"
                              target="_blank"
                              className="bg-white p-3 rounded border-2 border-blue-300 hover:border-blue-500 hover:shadow-md transition-all duration-300 transform hover:scale-102"
                            >
                              <div className="flex items-center space-x-3">
                                <Download className="h-5 w-5 text-blue-600" />
                                <span className="font-medium text-gray-900 text-sm">AMT Mitigation</span>
                              </div>
                            </a>
                            
                            <a
                              href="/downloads/charitable-giving-guide.pdf"
                              target="_blank"
                              className="bg-white p-3 rounded border-2 border-blue-300 hover:border-blue-500 hover:shadow-md transition-all duration-300 transform hover:scale-102"
                            >
                              <div className="flex items-center space-x-3">
                                <Download className="h-5 w-5 text-blue-600" />
                                <span className="font-medium text-gray-900 text-sm">Charitable Giving Guide</span>
                              </div>
                            </a>

                            <a
                              href="/downloads/credits-vs-deductions.pdf"
                              target="_blank"
                              className="bg-white p-3 rounded border-2 border-blue-300 hover:border-blue-500 hover:shadow-md transition-all duration-300 transform hover:scale-102"
                            >
                              <div className="flex items-center space-x-3">
                                <Download className="h-5 w-5 text-blue-600" />
                                <span className="font-medium text-gray-900 text-sm">Credits vs Deductions</span>
                              </div>
                            </a>

                            <a
                              href="/downloads/entity-selection-guide.pdf"
                              target="_blank"
                              className="bg-white p-3 rounded border-2 border-blue-300 hover:border-blue-500 transition-colors"
                            >
                              <div className="flex items-center space-x-3">
                                <FileText className="h-5 w-5 text-blue-600" />
                                <span className="font-medium text-gray-900 text-sm">Entity Selection Guide</span>
                              </div>
                            </a>

                            <a
                              href="/downloads/estate-tax-strategies.pdf"
                              target="_blank"
                              className="bg-white p-3 rounded border-2 border-blue-300 hover:border-blue-500 transition-colors"
                            >
                              <div className="flex items-center space-x-3">
                                <FileText className="h-5 w-5 text-blue-600" />
                                <span className="font-medium text-gray-900 text-sm">Estate Tax Strategies</span>
                              </div>
                            </a>

                            <a
                              href="/downloads/section-199a-qbi-guide.pdf"
                              target="_blank"
                              className="bg-white p-3 rounded border-2 border-blue-300 hover:border-blue-500 transition-colors"
                            >
                              <div className="flex items-center space-x-3">
                                <FileText className="h-5 w-5 text-blue-600" />
                                <span className="font-medium text-gray-900 text-sm">Section 199A QBI Guide</span>
                              </div>
                            </a>
                          </div>
                        </div>

                        {/* Dynamic Module Downloads */}
                        <div>
                          <h4 className="font-semibold text-gray-800 mb-2">Dynamic Module Downloads:</h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <a
                              href="/api/download/module/section-199a"
                              className="bg-white p-3 rounded border-2 border-blue-300 hover:border-blue-500 transition-colors"
                            >
                              <div className="flex items-center space-x-3">
                                <FileText className="h-5 w-5 text-blue-600" />
                                <span className="font-medium text-gray-900">Sample Module Download</span>
                              </div>
                            </a>

                            <a
                              href="/api/download/precision-report/sample-123"
                              className="bg-white p-3 rounded border-2 border-blue-300 hover:border-blue-500 transition-colors"
                            >
                              <div className="flex items-center space-x-3">
                                <FileText className="h-5 w-5 text-blue-600" />
                                <span className="font-medium text-gray-900">Sample Precision Report</span>
                              </div>
                            </a>

                            <Button
                              onClick={() => {
                                // Download each selected concept module
                                form.getValues("conceptModules").forEach(module => {
                                  window.open(`/api/download/module/${module.toLowerCase().replace(/\s+/g, '-')}`, '_blank');
                                });
                              }}
                              variant="outline"
                              className="bg-white border-2 border-blue-300 hover:border-blue-500 text-gray-900"
                            >
                              <Download className="h-5 w-5 mr-2" />
                              Download All Selected Modules
                            </Button>
                          </div>
                        </div>
                        
                        <p className="text-sm text-gray-600 mt-3">
                          Access pre-built PDF guides and dynamically generated module downloads for comprehensive tax planning resources.
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Navigation Controls */}
            <div className="flex justify-between items-center mt-8">
              <Button
                type="button"
                onClick={prevStep}
                disabled={currentStep === 0}
                variant="outline"
                className="px-6 py-3"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Previous
              </Button>

              {currentStep < steps.length - 1 && (
                <Button
                  type="button"
                  onClick={() => {
                    if (canProceed(currentStep)) {
                      nextStep();
                    } else {
                      toast({
                        title: "Please complete this step",
                        description: "Please fill in the required fields before proceeding.",
                        variant: "destructive",
                      });
                    }
                  }}
                  disabled={!canProceed(currentStep)}
                  className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 py-3 transition-all duration-300 shadow-md hover:shadow-lg"
                >
                  Next Step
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