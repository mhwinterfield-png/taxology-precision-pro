import { FactPatternForm } from "@/components/fact-pattern-form";
import { DocumentPreview } from "@/components/document-preview";
import { FeaturesShowcase } from "@/components/features-showcase";
import { ContentTemplates } from "@/components/content-templates";
import { useState } from "react";

export default function Home() {
  const [generatedDocument, setGeneratedDocument] = useState<any>(null);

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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Section */}
          <FactPatternForm onDocumentGenerated={setGeneratedDocument} />
          
          {/* Preview Section */}
          <DocumentPreview document={generatedDocument} />
        </div>

        {/* Additional Features Section */}
        <FeaturesShowcase />

        {/* Sample Generated Content Templates */}
        <ContentTemplates />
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
