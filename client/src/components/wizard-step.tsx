import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { InfoIcon, CheckCircle2 } from "lucide-react";
import type { WizardStep as WizardStepType } from "@shared/schema";

interface WizardStepProps {
  step: WizardStepType;
  onComplete: (stepId: string, answers: Record<string, any>) => void;
  initialAnswers?: Record<string, any>;
}

export function WizardStep({ step, onComplete, initialAnswers = {} }: WizardStepProps) {
  const [isCompleted, setIsCompleted] = useState(false);

  const form = useForm({
    defaultValues: initialAnswers,
  });

  // Update form when initialAnswers change
  useEffect(() => {
    if (Object.keys(initialAnswers).length > 0) {
      form.reset(initialAnswers);
      setIsCompleted(true);
    }
  }, [initialAnswers, form]);

  const onSubmit = (data: Record<string, any>) => {
    // Filter out empty values
    const cleanedData = Object.entries(data).reduce((acc, [key, value]) => {
      if (value !== "" && value !== null && value !== undefined) {
        acc[key] = value;
      }
      return acc;
    }, {} as Record<string, any>);

    onComplete(step.id, cleanedData);
    setIsCompleted(true);
  };

  const renderQuestion = (question: any) => {
    const { id, type, question: questionText, description, required, options, validation } = question;

    switch (type) {
      case "text":
        return (
          <FormField
            key={id}
            control={form.control}
            name={id}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-base font-medium text-gray-900">
                  {questionText}
                  {required && <span className="text-red-500 ml-1">*</span>}
                </FormLabel>
                {description && (
                  <FormDescription className="text-sm text-gray-600">
                    {description}
                  </FormDescription>
                )}
                <FormControl>
                  <Textarea
                    {...field}
                    className="min-h-[100px] resize-none"
                    placeholder="Enter your response..."
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        );

      case "select":
        return (
          <FormField
            key={id}
            control={form.control}
            name={id}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-base font-medium text-gray-900">
                  {questionText}
                  {required && <span className="text-red-500 ml-1">*</span>}
                </FormLabel>
                {description && (
                  <FormDescription className="text-sm text-gray-600">
                    {description}
                  </FormDescription>
                )}
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select an option..." />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {options?.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        <div>
                          <div className="font-medium">{option.label}</div>
                          {option.description && (
                            <div className="text-sm text-gray-500">{option.description}</div>
                          )}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        );

      case "multiselect":
        return (
          <FormField
            key={id}
            control={form.control}
            name={id}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-base font-medium text-gray-900">
                  {questionText}
                  {required && <span className="text-red-500 ml-1">*</span>}
                </FormLabel>
                {description && (
                  <FormDescription className="text-sm text-gray-600">
                    {description}
                  </FormDescription>
                )}
                <div className="space-y-3">
                  {options?.map((option) => (
                    <div key={option.value} className="flex items-start space-x-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                      <Checkbox
                        checked={field.value?.includes(option.value) || false}
                        onCheckedChange={(checked) => {
                          const currentValue = field.value || [];
                          if (checked) {
                            field.onChange([...currentValue, option.value]);
                          } else {
                            field.onChange(currentValue.filter((val: string) => val !== option.value));
                          }
                        }}
                      />
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">{option.label}</div>
                        {option.description && (
                          <div className="text-sm text-gray-600 mt-1">{option.description}</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
        );

      case "number":
        return (
          <FormField
            key={id}
            control={form.control}
            name={id}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-base font-medium text-gray-900">
                  {questionText}
                  {required && <span className="text-red-500 ml-1">*</span>}
                </FormLabel>
                {description && (
                  <FormDescription className="text-sm text-gray-600">
                    {description}
                  </FormDescription>
                )}
                <FormControl>
                  <Input
                    {...field}
                    type="number"
                    min={validation?.min}
                    max={validation?.max}
                    onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : "")}
                    placeholder="Enter a number..."
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        );

      case "boolean":
        return (
          <FormField
            key={id}
            control={form.control}
            name={id}
            render={({ field }) => (
              <FormItem>
                <div className="flex items-start space-x-3 p-4 border border-gray-200 rounded-lg">
                  <FormControl>
                    <Checkbox
                      checked={field.value === true}
                      onCheckedChange={(checked) => field.onChange(checked)}
                    />
                  </FormControl>
                  <div className="flex-1">
                    <FormLabel className="text-base font-medium text-gray-900 cursor-pointer">
                      {questionText}
                      {required && <span className="text-red-500 ml-1">*</span>}
                    </FormLabel>
                    {description && (
                      <FormDescription className="text-sm text-gray-600 mt-1">
                        {description}
                      </FormDescription>
                    )}
                  </div>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
        );

      case "date":
        return (
          <FormField
            key={id}
            control={form.control}
            name={id}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-base font-medium text-gray-900">
                  {questionText}
                  {required && <span className="text-red-500 ml-1">*</span>}
                </FormLabel>
                {description && (
                  <FormDescription className="text-sm text-gray-600">
                    {description}
                  </FormDescription>
                )}
                <FormControl>
                  <Input {...field} type="date" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        );

      default:
        return null;
    }
  };

  return (
    <Card className="bg-white rounded-xl shadow-lg border border-gray-200">
      <CardHeader className="p-6 border-b border-gray-200">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-xl font-semibold text-gray-900 flex items-center">
              {step.title}
              {isCompleted && (
                <CheckCircle2 className="ml-2 h-5 w-5 text-green-600" />
              )}
            </CardTitle>
            <p className="text-gray-600 mt-2">{step.description}</p>
          </div>
          <Badge variant={isCompleted ? "default" : "secondary"} className="ml-4">
            {isCompleted ? "Completed" : "In Progress"}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="p-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {step.questions.map(renderQuestion)}

            <div className="pt-4 border-t border-gray-200">
              <Button 
                type="submit" 
                className="w-full bg-blue-600 hover:bg-blue-700"
                size="lg"
              >
                {isCompleted ? "Update Answers" : "Save & Continue"}
              </Button>
            </div>
          </form>
        </Form>

        {step.questions.some(q => q.required) && (
          <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex items-start space-x-2">
              <InfoIcon className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-blue-700">
                Fields marked with <span className="text-red-500">*</span> are required to proceed.
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}