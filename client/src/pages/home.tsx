import { TaxologyPrecisionPro } from "@/components/taxology-precision-pro";
import { DocumentPreview } from "@/components/document-preview";
import { FeaturesShowcase } from "@/components/features-showcase";
import { ContentTemplates } from "@/components/content-templates";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export default function Home() {
  const [completedReport, setCompletedReport] = useState<any>(null);
  const [showFeatures, setShowFeatures] = useState(false);

  const handleReportComplete = (reportData: any) => {
    setCompletedReport(reportData);
  };

  return (
    <div className="min-h-screen">
      {/* Main Flow */}
      <TaxologyPrecisionPro onComplete={handleReportComplete} />

      {/* Features Section - Show when not in active flow - Hidden for now to focus on main app */}
      {false && !completedReport && (
        <div className="mt-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <Button
              onClick={() => setShowFeatures(!showFeatures)}
              variant="outline"
              className="text-blue-600 border-blue-200 hover:bg-blue-50"
            >
              {showFeatures ? "Hide" : "Show"} Additional Features
            </Button>
          </div>
          
          {showFeatures && (
            <>
              <FeaturesShowcase />
              <ContentTemplates />
            </>
          )}
        </div>
      )}
    </div>
  );
}