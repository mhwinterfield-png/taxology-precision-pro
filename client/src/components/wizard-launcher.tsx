import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Wand2, ArrowRight, Users, Building, Heart, Globe } from "lucide-react";
import type { TaxCategory, PlanningType } from "@shared/schema";

interface WizardLauncherProps {
  onStartWizard: (category: TaxCategory, planningType: PlanningType) => void;
}

export function WizardLauncher({ onStartWizard }: WizardLauncherProps) {
  const [open, setOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<TaxCategory | null>(null);
  const [selectedPlanningType, setSelectedPlanningType] = useState<PlanningType | null>(null);

  // Fetch categories and planning types
  const { data: categories = [] } = useQuery({
    queryKey: ["/api/categories"],
    queryFn: async () => {
      const response = await fetch("/api/categories");
      return response.json();
    },
  });

  const { data: planningTypes = [] } = useQuery({
    queryKey: ["/api/planning-types"],
    queryFn: async () => {
      const response = await fetch("/api/planning-types");
      return response.json();
    },
  });

  const handleStart = () => {
    if (selectedCategory && selectedPlanningType) {
      onStartWizard(selectedCategory, selectedPlanningType);
      setOpen(false);
    }
  };

  const getCategoryIcon = (category: string): JSX.Element => {
    switch (category) {
      case "partnership":
        return <Users className="h-5 w-5" />;
      case "corporate":
        return <Building className="h-5 w-5" />;
      case "estate":
        return <Heart className="h-5 w-5" />;
      case "international":
        return <Globe className="h-5 w-5" />;
      default:
        return <Wand2 className="h-5 w-5" />;
    }
  };

  const getCategoryDescription = (category: string): string => {
    switch (category) {
      case "partnership":
        return "Partnership interests, distributions, and transactions";
      case "corporate":
        return "Entity selection, formations, and corporate tax planning";
      case "estate":
        return "Wealth transfer, succession planning, and estate strategies";
      case "international":
        return "Cross-border transactions and international tax issues";
      default:
        return "Tax planning analysis and strategies";
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white">
          <Wand2 className="h-4 w-4 mr-2" />
          Start Tax Planning Wizard
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Wand2 className="h-5 w-5 text-blue-600" />
            <span>Launch Tax Planning Wizard</span>
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          <div className="space-y-3">
            <label className="text-sm font-medium text-gray-900">Select Tax Category</label>
            <div className="grid grid-cols-1 gap-2">
              {categories.map((category) => (
                <Card
                  key={category.value}
                  className={`cursor-pointer transition-all hover:shadow-md ${
                    selectedCategory === category.value
                      ? "ring-2 ring-blue-500 bg-blue-50"
                      : "hover:bg-gray-50"
                  }`}
                  onClick={() => setSelectedCategory(category.value as TaxCategory)}
                >
                  <CardContent className="p-3">
                    <div className="flex items-center space-x-3">
                      <div className="text-blue-600">
                        {getCategoryIcon(category.value)}
                      </div>
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">{category.label}</div>
                        <div className="text-sm text-gray-600">
                          {getCategoryDescription(category.value)}
                        </div>
                      </div>
                      {selectedCategory === category.value && (
                        <Badge variant="default" className="bg-blue-600">Selected</Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {selectedCategory && (
            <div className="space-y-3">
              <label className="text-sm font-medium text-gray-900">Select Planning Type</label>
              <Select
                value={selectedPlanningType || ""}
                onValueChange={(value) => setSelectedPlanningType(value as PlanningType)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose your planning focus..." />
                </SelectTrigger>
                <SelectContent>
                  {planningTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="flex justify-between space-x-3">
            <Button variant="outline" onClick={() => setOpen(false)} className="flex-1">
              Cancel
            </Button>
            <Button
              onClick={handleStart}
              disabled={!selectedCategory || !selectedPlanningType}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
            >
              Start Wizard
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}