import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Wand2, ArrowLeft, ArrowRight, CheckCircle, FileText } from "lucide-react";
import { WizardStep } from "./wizard-step";
import { useToast } from "@/hooks/use-toast";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import type { WizardStep as WizardStepType, WizardSession, TaxCategory, PlanningType } from "@shared/schema";

interface TaxWizardProps {
  category: TaxCategory;
  planningType: PlanningType;
  onComplete: (factPattern: string, category: TaxCategory, planningType: PlanningType) => void;
  onCancel: () => void;
}

export function TaxWizard({ category, planningType, onComplete, onCancel }: TaxWizardProps) {
  const { toast } = useToast();
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [responses, setResponses] = useState<Record<string, Record<string, any>>>({});

  // Fetch wizard steps for this category/planning type
  const { data: steps = [], isLoading: stepsLoading } = useQuery({
    queryKey: ["/api/wizard/steps", category, planningType],
    queryFn: async () => {
      const response = await fetch(`/api/wizard/steps?category=${category}&planningType=${planningType}`);
      return response.json() as Promise<WizardStepType[]>;
    },
  });

  // Start wizard session
  const startSessionMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/wizard/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, planningType }),
      });
      return response.json();
    },
    onSuccess: (data) => {
      setSessionId(data.sessionId);
    },
    onError: () => {
      toast({
        title: "Failed to Start Wizard",
        description: "Please try again.",
        variant: "destructive",
      });
    },
  });

  // Submit step response
  const submitResponseMutation = useMutation({
    mutationFn: async ({ stepId, answers }: { stepId: string; answers: Record<string, any> }) => {
      if (!sessionId) throw new Error("No session");
      
      const response = await fetch(`/api/wizard/respond/${sessionId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stepId, answers }),
      });
      return response.json();
    },
  });

  // Complete wizard
  const completeWizardMutation = useMutation({
    mutationFn: async () => {
      if (!sessionId) throw new Error("No session");
      
      const response = await fetch(`/api/wizard/complete/${sessionId}`, {
        method: "POST",
      });
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Wizard Completed!",
        description: "Your comprehensive fact pattern has been generated.",
      });
      onComplete(data.factPattern, category, planningType);
    },
    onError: () => {
      toast({
        title: "Failed to Complete Wizard",
        description: "Please try again.",
        variant: "destructive",
      });
    },
  });

  // Start session on mount
  useEffect(() => {
    if (steps.length > 0 && !sessionId) {
      startSessionMutation.mutate();
    }
  }, [steps.length]);

  const handleStepComplete = (stepId: string, answers: Record<string, any>) => {
    setResponses(prev => ({ ...prev, [stepId]: answers }));
    submitResponseMutation.mutate({ stepId, answers });
  };

  const handleNext = () => {
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(prev => prev - 1);
    }
  };

  const handleComplete = () => {
    completeWizardMutation.mutate();
  };

  const currentStep = steps[currentStepIndex];
  const progress = steps.length > 0 ? ((currentStepIndex + 1) / steps.length) * 100 : 0;
  const isLastStep = currentStepIndex === steps.length - 1;
  const canProceed = currentStep && responses[currentStep.id];

  if (stepsLoading || startSessionMutation.isPending) {
    return (
      <Card className="bg-white rounded-xl shadow-lg border border-gray-200">
        <CardContent className="p-8 text-center">
          <LoadingSpinner className="mx-auto mb-4 h-8 w-8" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Initializing Tax Wizard</h3>
          <p className="text-gray-600">Preparing your personalized tax planning questions...</p>
        </CardContent>
      </Card>
    );
  }

  if (!steps.length) {
    return (
      <Card className="bg-white rounded-xl shadow-lg border border-gray-200">
        <CardContent className="p-8 text-center">
          <Wand2 className="mx-auto mb-4 h-12 w-12 text-gray-400" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Wizard Steps Available</h3>
          <p className="text-gray-600 mb-4">
            Wizard questions for this category and planning type are not yet available.
          </p>
          <Button onClick={onCancel} variant="outline">
            Return to Form
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Wizard Header */}
      <Card className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl shadow-lg">
        <CardHeader className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Wand2 className="h-6 w-6" />
              <div>
                <CardTitle className="text-xl font-semibold">Tax Planning Wizard</CardTitle>
                <p className="text-blue-100 mt-1">
                  {category.charAt(0).toUpperCase() + category.slice(1)} - {planningType.replace("-", " ")}
                </p>
              </div>
            </div>
            <Badge variant="secondary" className="bg-white/20 text-white">
              Step {currentStepIndex + 1} of {steps.length}
            </Badge>
          </div>
          
          <div className="mt-4">
            <div className="flex justify-between text-sm text-blue-100 mb-2">
              <span>Progress</span>
              <span>{Math.round(progress)}% Complete</span>
            </div>
            <Progress value={progress} className="bg-white/20" />
          </div>
        </CardHeader>
      </Card>

      {/* Current Step */}
      {currentStep && (
        <WizardStep
          step={currentStep}
          onComplete={handleStepComplete}
          initialAnswers={responses[currentStep.id]}
        />
      )}

      {/* Navigation */}
      <Card className="bg-white rounded-xl shadow-lg border border-gray-200">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <Button
              onClick={handlePrevious}
              disabled={currentStepIndex === 0}
              variant="outline"
              className="flex items-center space-x-2"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Previous</span>
            </Button>

            <div className="flex items-center space-x-2">
              <Button onClick={onCancel} variant="ghost">
                Cancel Wizard
              </Button>
              
              {isLastStep ? (
                <Button
                  onClick={handleComplete}
                  disabled={!canProceed || completeWizardMutation.isPending}
                  className="bg-green-600 hover:bg-green-700 text-white flex items-center space-x-2"
                >
                  {completeWizardMutation.isPending ? (
                    <LoadingSpinner className="h-4 w-4" />
                  ) : (
                    <CheckCircle className="h-4 w-4" />
                  )}
                  <span>Complete & Generate</span>
                </Button>
              ) : (
                <Button
                  onClick={handleNext}
                  disabled={!canProceed}
                  className="bg-blue-600 hover:bg-blue-700 text-white flex items-center space-x-2"
                >
                  <span>Next</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}