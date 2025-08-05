import { TaxologyPrecisionFlow } from "@/components/taxology-precision-flow-simple";
import { DocumentPreview } from "@/components/document-preview";
import { FeaturesShowcase } from "@/components/features-showcase";
import { ContentTemplates } from "@/components/content-templates";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, FileText, Users, Building, Heart, AlertTriangle } from "lucide-react";
import { useState } from "react";

export default function Home() {
  const [completedReport, setCompletedReport] = useState<any>(null);
  const [showFeatures, setShowFeatures] = useState(false);

  const handleReportComplete = (reportData: any) => {
    setCompletedReport(reportData);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Header */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <h1 className="text-2xl font-bold text-blue-900">Taxology Precision Pro</h1>
                <p className="text-sm text-gray-600">Modular Tax & Estate Planning System</p>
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
        <div className="mb-8 text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Taxology Precision Pro</h2>
          <p className="text-xl text-gray-600 mb-6">Modular Tax & Estate Planning System</p>
          
          {/* Key Features */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="p-4 text-center">
                <Users className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                <h3 className="font-semibold text-gray-900 mb-1">Individual Tax</h3>
                <p className="text-sm text-gray-600">Personal tax optimization</p>
              </CardContent>
            </Card>
            <Card className="bg-green-50 border-green-200">
              <CardContent className="p-4 text-center">
                <Building className="h-8 w-8 text-green-600 mx-auto mb-2" />
                <h3 className="font-semibold text-gray-900 mb-1">Business Tax</h3>
                <p className="text-sm text-gray-600">Entity & transaction planning</p>
              </CardContent>
            </Card>
            <Card className="bg-purple-50 border-purple-200">
              <CardContent className="p-4 text-center">
                <Heart className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                <h3 className="font-semibold text-gray-900 mb-1">Estate Planning</h3>
                <p className="text-sm text-gray-600">Wealth transfer strategies</p>
              </CardContent>
            </Card>
            <Card className="bg-orange-50 border-orange-200">
              <CardContent className="p-4 text-center">
                <AlertTriangle className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                <h3 className="font-semibold text-gray-900 mb-1">Bankruptcy</h3>
                <p className="text-sm text-gray-600">Insolvency planning</p>
              </CardContent>
            </Card>
          </div>

          <div className="flex justify-center space-x-4 mb-8">
            <Badge variant="outline" className="text-sm px-4 py-2">
              <Sparkles className="h-4 w-4 mr-2" />
              Professional Grade
            </Badge>
            <Badge variant="outline" className="text-sm px-4 py-2">
              <FileText className="h-4 w-4 mr-2" />
              Modular PDF Reports
            </Badge>
          </div>
        </div>

        {/* Main Flow */}
        <TaxologyPrecisionFlow onComplete={handleReportComplete} />

        {/* Features Section - Show when not in active flow */}
        {!completedReport && (
          <div className="mt-16">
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
