import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Handshake, Building } from "lucide-react";

export function ContentTemplates() {
  return (
    <div className="mt-12 bg-white rounded-xl shadow-lg border border-gray-200">
      <CardHeader className="p-6 border-b border-gray-200">
        <CardTitle className="text-xl font-semibold text-gray-900">Content Module Examples</CardTitle>
        <p className="text-gray-600 mt-1">Preview the types of comprehensive content generated in your reports</p>
      </CardHeader>

      <CardContent className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Partnership Taxation Module */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-gray-900 flex items-center">
              <Handshake className="text-blue-600 mr-2 h-5 w-5" />
              Partnership Taxation Module
            </h4>
            <div className="bg-gray-50 rounded-lg p-4 space-y-3">
              <div className="border-l-4 border-blue-600 pl-4">
                <h5 className="font-medium text-gray-900">Section 751 Analysis</h5>
                <p className="text-sm text-gray-700 mt-1">
                  Comprehensive evaluation of hot assets and potential ordinary income treatment upon partnership interest sales.
                </p>
              </div>
              <div className="border-l-4 border-blue-600 pl-4">
                <h5 className="font-medium text-gray-900">Valuation Methods</h5>
                <p className="text-sm text-gray-700 mt-1">
                  Multiple approaches to partnership interest valuation including asset-based and income methodologies.
                </p>
              </div>
              <div className="border-l-4 border-blue-600 pl-4">
                <h5 className="font-medium text-gray-900">Distribution Planning</h5>
                <p className="text-sm text-gray-700 mt-1">
                  Strategic considerations for timing distributions and managing partner basis adjustments.
                </p>
              </div>
            </div>
          </div>

          {/* Corporate Tax Module */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-gray-900 flex items-center">
              <Building className="text-blue-600 mr-2 h-5 w-5" />
              Corporate Tax Module
            </h4>
            <div className="bg-gray-50 rounded-lg p-4 space-y-3">
              <div className="border-l-4 border-blue-600 pl-4">
                <h5 className="font-medium text-gray-900">Entity Selection</h5>
                <p className="text-sm text-gray-700 mt-1">
                  Comparative analysis of C-Corp, S-Corp, and LLC tax elections with quantitative modeling.
                </p>
              </div>
              <div className="border-l-4 border-blue-600 pl-4">
                <h5 className="font-medium text-gray-900">Restructuring Options</h5>
                <p className="text-sm text-gray-700 mt-1">
                  Tax-efficient reorganization strategies including mergers, acquisitions, and spin-offs.
                </p>
              </div>
              <div className="border-l-4 border-blue-600 pl-4">
                <h5 className="font-medium text-gray-900">International Considerations</h5>
                <p className="text-sm text-gray-700 mt-1">
                  Cross-border implications, transfer pricing, and international tax compliance requirements.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Visual Diagram Example */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <h4 className="text-lg font-semibold text-gray-900 mb-4">Sample Process Flow Diagram</h4>
          <div className="bg-gray-50 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200 text-center">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span className="text-blue-600 text-sm font-medium">A</span>
                </div>
                <div className="text-sm font-medium text-gray-900">Partner A</div>
                <div className="text-xs text-gray-600">25% Interest</div>
              </div>
              <div className="flex-1 mx-4">
                <div className="h-0.5 bg-gray-300 relative">
                  <div className="absolute right-0 top-1/2 transform -translate-y-1/2 w-0 h-0 border-l-8 border-l-gray-300 border-y-4 border-y-transparent"></div>
                </div>
                <div className="text-center mt-2">
                  <span className="text-xs bg-white px-2 py-1 rounded border border-gray-200 text-gray-600">
                    Sale Transaction
                  </span>
                </div>
              </div>
              <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200 text-center">
                <Building className="text-blue-600 h-8 w-8 mx-auto mb-2" />
                <div className="text-sm font-medium text-gray-900">LLC Partnership</div>
                <div className="text-xs text-gray-600">Real Estate Assets</div>
              </div>
            </div>
            <div className="mt-4 text-center">
              <div className="inline-flex items-center bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-xs font-medium">
                <span className="w-4 h-4 mr-1">⚠️</span>
                Section 751 Hot Assets Analysis Required
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </div>
  );
}
