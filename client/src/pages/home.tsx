import { FactPatternForm } from "@/components/fact-pattern-form";
import { DocumentPreview } from "@/components/document-preview";
import { FeaturesShowcase } from "@/components/features-showcase";
import { ContentTemplates } from "@/components/content-templates";
import { TaxWizard } from "@/components/tax-wizard";
import { WizardLauncher } from "@/components/wizard-launcher";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Wand2, FileText, ArrowRight } from "lucide-react";
import { useState } from "react";
import type { TaxCategory, PlanningType } from "@shared/schema";

type InputMode = "form" | "wizard";

export default function Home() {
  const [generatedDocument, setGeneratedDocument] = useState<any>(null);
  const [inputMode, setInputMode] = useState<InputMode>("form");
  const [wizardCategory, setWizardCategory] = useState<TaxCategory | null>(null);
  const [wizardPlanningType, setWizardPlanningType] = useState<PlanningType | null>(null);

  const handleWizardComplete = (factPattern: string, category: TaxCategory, planningType: PlanningType) => {
    // Switch back to form mode with the generated fact pattern
    setInputMode("form");
    // You can pass the fact pattern to the form component
    setGeneratedDocument({ factPattern, category, planningType });
  };

  const handleStartWizard = (category: TaxCategory, planningType: PlanningType) => {
    setWizardCategory(category);
    setWizardPlanningType(planningType);
    setInputMode("wizard");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Header */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <h1 className="text-2xl font-bold text-blue-900">Taxology Blueprint</h1>
                <p className="text-sm text-gray-600">Professional Tax Planning Documents</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                <i className="fas fa-question-circle mr-2"></i>Help
              </button>
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
                <i className="fas fa-user-circle mr-2"></i>Account
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* App Header */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Generate Tax Planning Document</h2>
          <p className="text-lg text-gray-600">Input your tax scenario to generate a comprehensive professional report with visual aids and expert explanations.</p>
        </div>

        {/* Mode Selection */}
        {inputMode === "form" && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Wand2 className="h-5 w-5 text-blue-600" />
                <span>Try Our Interactive Tax Planning Wizard</span>
                <Badge variant="secondary" className="bg-blue-100 text-blue-700">New</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <h4 className="font-medium text-gray-900">Why Use the Wizard?</h4>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li className="flex items-start space-x-2">
                      <ArrowRight className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                      <span>Step-by-step guided questions</span>
                    </li>
                    <li className="flex items-start space-x-2">
                      <ArrowRight className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                      <span>Auto-generates comprehensive fact patterns</span>
                    </li>
                    <li className="flex items-start space-x-2">
                      <ArrowRight className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                      <span>Tailored to specific tax scenarios</span>
                    </li>
                    <li className="flex items-start space-x-2">
                      <ArrowRight className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                      <span>Perfect for complex planning situations</span>
                    </li>
                  </ul>
                </div>
                <div className="flex flex-col justify-center">
                  <p className="text-sm text-gray-600 mb-4">
                    Let our intelligent wizard guide you through targeted questions to create a comprehensive fact pattern automatically.
                  </p>
                  <WizardLauncher onStartWizard={handleStartWizard} />
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Form Mode */}
        {inputMode === "form" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Input Section */}
            <FactPatternForm 
              onDocumentGenerated={setGeneratedDocument}
              onStartWizard={handleStartWizard}
            />
            
            {/* Preview Section */}
            <DocumentPreview document={generatedDocument} />
          </div>
        )}

        {/* Wizard Mode */}
        {inputMode === "wizard" && wizardCategory && wizardPlanningType && (
          <TaxWizard
            category={wizardCategory}
            planningType={wizardPlanningType}
            onComplete={handleWizardComplete}
            onCancel={() => setInputMode("form")}
          />
        )}

        {/* Additional Features Section - Only show in form mode */}
        {inputMode === "form" && (
          <>
            <FeaturesShowcase />
            <ContentTemplates />
          </>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Taxology Blueprint</h3>
            <p className="text-gray-600 mb-4">Professional tax planning documents, generated intelligently</p>
            <div className="flex justify-center space-x-6 text-sm text-gray-500">
              <a href="#" className="hover:text-blue-600">Documentation</a>
              <a href="#" className="hover:text-blue-600">Support</a>
              <a href="#" className="hover:text-blue-600">Privacy Policy</a>
              <a href="#" className="hover:text-blue-600">Terms of Service</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
