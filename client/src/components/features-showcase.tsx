import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, Book, Settings } from "lucide-react";

export function FeaturesShowcase() {
  const features = [
    {
      icon: TrendingUp,
      title: "Visual Analytics",
      description: "Dynamic charts and diagrams that illustrate complex tax concepts and comparative analyses.",
    },
    {
      icon: Book,
      title: "IRS References",
      description: "Comprehensive citations from IRS publications and relevant tax code sections for complete documentation.",
    },
    {
      icon: Settings,
      title: "Modular Content",
      description: "Flexible content modules that adapt to your specific fact pattern and generate tailored explanations.",
    },
  ];

  return (
    <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
      {features.map((feature, index) => (
        <Card key={index} className="bg-white rounded-xl shadow-lg border border-gray-200">
          <CardContent className="p-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <feature.icon className="text-blue-600 h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
              <p className="text-gray-600 text-sm">{feature.description}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
