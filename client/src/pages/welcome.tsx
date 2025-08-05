import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  FileText, 
  ArrowRight, 
  CheckCircle,
  Target,
  Download,
  Users
} from "lucide-react";

interface WelcomePageProps {
  onStart: () => void;
}

export function WelcomePage({ onStart }: WelcomePageProps) {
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
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Main Welcome Card */}
        <Card className="bg-white border-0 mb-8" style={{ borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
          <CardHeader style={{ padding: '48px 48px 24px 48px' }}>
            <div className="text-center">
              <CardTitle className="text-4xl font-bold text-gray-900 mb-4">
                Welcome to Taxology Precision Pro
              </CardTitle>
              <p className="text-2xl font-semibold text-blue-600 mb-6">
                Professional Tax Planning Made Simple
              </p>
              <p className="text-xl text-gray-700 font-medium mb-8">
                Turn Complex Tax Strategies Into Clear Client Conversations
              </p>
              <p className="text-lg text-gray-600 leading-relaxed max-w-3xl mx-auto">
                Ready to create professional tax planning materials in just 5 minutes? This system guides you through selecting the perfect combination of strategies and educational resources for your client's unique situation.
              </p>
            </div>
          </CardHeader>
          
          <CardContent style={{ padding: '0 48px 48px 48px' }}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
              {/* What You'll Accomplish */}
              <div className="bg-blue-50 rounded-xl p-6">
                <div className="flex items-center mb-4">
                  <div className="bg-blue-600 p-2 rounded-lg mr-3">
                    <Target className="h-5 w-5 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">What You'll Accomplish</h3>
                </div>
                <div className="space-y-3">
                  <div className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-blue-600 mr-3 mt-0.5 flex-shrink-0" />
                    <p className="text-gray-700">Build a customized tax planning analysis</p>
                  </div>
                  <div className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-blue-600 mr-3 mt-0.5 flex-shrink-0" />
                    <p className="text-gray-700">Select client-friendly educational materials</p>
                  </div>
                  <div className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-blue-600 mr-3 mt-0.5 flex-shrink-0" />
                    <p className="text-gray-700">Generate professional reports with visual explanations</p>
                  </div>
                  <div className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-blue-600 mr-3 mt-0.5 flex-shrink-0" />
                    <p className="text-gray-700">Create materials that make complex concepts easy to understand</p>
                  </div>
                </div>
              </div>

              {/* What You'll Receive */}
              <div className="bg-green-50 rounded-xl p-6">
                <div className="flex items-center mb-4">
                  <div className="bg-green-600 p-2 rounded-lg mr-3">
                    <Download className="h-5 w-5 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">What You'll Receive</h3>
                </div>
                <div className="space-y-3">
                  <div className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-green-600 mr-3 mt-0.5 flex-shrink-0" />
                    <p className="text-gray-700">Downloadable PDF modules tailored to your client</p>
                  </div>
                  <div className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-green-600 mr-3 mt-0.5 flex-shrink-0" />
                    <p className="text-gray-700">Professional-grade infographics and flowcharts</p>
                  </div>
                  <div className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-green-600 mr-3 mt-0.5 flex-shrink-0" />
                    <p className="text-gray-700">Strategic planning framework</p>
                  </div>
                  <div className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-green-600 mr-3 mt-0.5 flex-shrink-0" />
                    <p className="text-gray-700">Ready-to-use client presentation materials</p>
                  </div>
                </div>
              </div>
            </div>

            {/* 5-Step Process */}
            <div className="bg-gray-50 rounded-xl p-8 mb-8">
              <div className="flex items-center mb-6">
                <div className="bg-gray-700 p-2 rounded-lg mr-3">
                  <Users className="h-5 w-5 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">Your Simple 5-Step Process</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                {[
                  { step: "1", title: "Choose your engagement focus area", color: "blue" },
                  { step: "2", title: "Select specific planning objectives", color: "indigo" },
                  { step: "3", title: "Pick educational modules for your client", color: "purple" },
                  { step: "4", title: "Enter detailed client scenario", color: "pink" },
                  { step: "5", title: "Download your customized materials", color: "green" }
                ].map((item, index) => (
                  <div key={index} className="text-center">
                    <div className={`w-12 h-12 rounded-full text-white flex items-center justify-center font-bold text-lg mx-auto mb-3 ${
                      item.color === 'blue' ? 'bg-blue-600' :
                      item.color === 'indigo' ? 'bg-indigo-600' :
                      item.color === 'purple' ? 'bg-purple-600' :
                      item.color === 'pink' ? 'bg-pink-600' :
                      'bg-green-600'
                    }`}>
                      {item.step}
                    </div>
                    <p className="text-sm text-gray-600 leading-tight">{item.title}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* CTA Button */}
            <div className="text-center">
              <Button
                onClick={onStart}
                size="lg"
                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white text-lg px-12 py-4 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
              >
                Begin Tax Planning Analysis
                <ArrowRight className="h-5 w-5 ml-3" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}