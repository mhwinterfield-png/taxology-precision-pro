import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { factPatternRequestSchema, type FactPatternRequest, type TaxCategory, type PlanningType } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { FileText, Edit } from "lucide-react";

interface FactPatternFormProps {
  onDocumentGenerated: (document: any) => void;
  onStartWizard?: (category: TaxCategory, planningType: PlanningType) => void;
}

export function FactPatternForm({ onDocumentGenerated, onStartWizard }: FactPatternFormProps) {
  const { toast } = useToast();
  const [characterCount, setCharacterCount] = useState(0);

  const form = useForm<FactPatternRequest>({
    resolver: zodResolver(factPatternRequestSchema),
    defaultValues: {
      category: undefined,
      planningType: undefined,
      factPattern: "",
      preferences: {
        includeDiagrams: true,
        includeComparisons: true,
        detailedCitations: true,
      },
    },
  });

  // Fetch categories and planning types
  const { data: categories } = useQuery({
    queryKey: ["/api/categories"],
    queryFn: async () => {
      const response = await fetch("/api/categories");
      return response.json();
    },
  });

  const { data: planningTypes } = useQuery({
    queryKey: ["/api/planning-types"],
    queryFn: async () => {
      const response = await fetch("/api/planning-types");
      return response.json();
    },
  });

  const generateDocumentMutation = useMutation({
    mutationFn: async (data: FactPatternRequest) => {
      const response = await apiRequest("POST", "/api/generate-document", data);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Document Generated Successfully",
        description: "Your tax planning document has been generated. Review the preview and download when ready.",
      });
      onDocumentGenerated(data);
    },
    onError: (error) => {
      toast({
        title: "Generation Failed",
        description: "Failed to generate document. Please check your input and try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: FactPatternRequest) => {
    generateDocumentMutation.mutate(data);
  };

  return (
    <Card className="bg-white rounded-xl shadow-lg border border-gray-200">
      <CardHeader className="p-6 border-b border-gray-200">
        <CardTitle className="text-xl font-semibold text-gray-900 flex items-center">
          <Edit className="text-blue-600 mr-3 h-5 w-5" />
          Fact Pattern Input
        </CardTitle>
        <p className="text-gray-600 mt-1">Describe your tax scenario for comprehensive analysis</p>
      </CardHeader>
      
      <CardContent className="p-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Tax Category Selection */}
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700">
                    Tax Planning Category
                  </FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900">
                        <SelectValue placeholder="Select a category..." />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {categories?.map((category: any) => (
                        <SelectItem key={category.value} value={category.value}>
                          {category.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Planning Type Selection */}
            <FormField
              control={form.control}
              name="planningType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700">
                    Planning Type
                  </FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900">
                        <SelectValue placeholder="Select planning type..." />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {planningTypes?.map((planningType: any) => (
                        <SelectItem key={planningType.value} value={planningType.value}>
                          {planningType.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Fact Pattern Textarea */}
            <FormField
              control={form.control}
              name="factPattern"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700">
                    Detailed Fact Pattern
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none h-64 text-gray-900 placeholder-gray-500"
                      placeholder="Example: A partner is selling a 25% interest in an LLC taxed as a partnership. The LLC owns commercial real estate and has depreciation recapture issues. The partner has been involved in management and wants to understand the tax implications of the sale, including potential ordinary income treatment under Section 751..."
                      onChange={(e) => {
                        field.onChange(e);
                        setCharacterCount(e.target.value.length);
                      }}
                    />
                  </FormControl>
                  <div className="flex justify-between items-center mt-2">
                    <p className="text-sm text-gray-500">Provide as much detail as possible for comprehensive analysis</p>
                    <span className={`text-sm ${characterCount > 2000 ? 'text-red-500' : 'text-gray-400'}`}>
                      {characterCount} / 2000
                    </span>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Additional Options */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-3">Report Preferences</h4>
              <div className="space-y-3">
                <FormField
                  control={form.control}
                  name="preferences.includeDiagrams"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center space-x-2 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                      </FormControl>
                      <FormLabel className="text-sm text-gray-700">
                        Include visual diagrams and flowcharts
                      </FormLabel>
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="preferences.includeComparisons"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center space-x-2 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                      </FormControl>
                      <FormLabel className="text-sm text-gray-700">
                        Add tax treatment comparisons
                      </FormLabel>
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="preferences.detailedCitations"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center space-x-2 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                      </FormControl>
                      <FormLabel className="text-sm text-gray-700">
                        Include IRS publication references
                      </FormLabel>
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Generate Button */}
            <Button
              type="submit"
              disabled={generateDocumentMutation.isPending}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 px-6 rounded-lg font-semibold text-lg transition-colors duration-200"
            >
              {generateDocumentMutation.isPending ? (
                <>
                  <LoadingSpinner className="mr-3" />
                  Generating Document...
                </>
              ) : (
                <>
                  <FileText className="mr-3 h-5 w-5" />
                  Generate Tax Planning Document
                </>
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
