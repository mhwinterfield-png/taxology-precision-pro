import { z } from "zod";

export const taxCategorySchema = z.enum([
  "partnership",
  "corporate", 
  "estate",
  "individual",
  "business",
  "international"
]);

export const planningTypeSchema = z.enum([
  "transaction-analysis",
  "compliance-review",
  "strategic-planning",
  "restructuring",
  "succession-planning",
  "tax-optimization",
  "risk-assessment"
]);

export const reportPreferencesSchema = z.object({
  includeDiagrams: z.boolean().default(true),
  includeComparisons: z.boolean().default(true),
  detailedCitations: z.boolean().default(true),
});

export const factPatternRequestSchema = z.object({
  category: taxCategorySchema,
  planningType: planningTypeSchema,
  factPattern: z.string().min(50, "Fact pattern must be at least 50 characters").max(2000, "Fact pattern cannot exceed 2000 characters"),
  preferences: reportPreferencesSchema,
});

export const taxDocumentSchema = z.object({
  id: z.string(),
  title: z.string(),
  category: taxCategorySchema,
  factPattern: z.string(),
  preferences: reportPreferencesSchema,
  generatedAt: z.date(),
  contentModules: z.array(z.string()),
  tableOfContents: z.array(z.object({
    title: z.string(),
    page: z.number(),
  })),
  pdfPath: z.string().optional(),
});

export const taxModuleSchema = z.object({
  id: z.string(),
  title: z.string(),
  category: taxCategorySchema,
  keywords: z.array(z.string()),
  content: z.object({
    summary: z.string(),
    sections: z.array(z.object({
      title: z.string(),
      content: z.string(),
      citations: z.array(z.string()).optional(),
    })),
    diagrams: z.array(z.object({
      type: z.string(),
      title: z.string(),
      data: z.any(),
    })).optional(),
  }),
});

export type TaxCategory = z.infer<typeof taxCategorySchema>;
export type PlanningType = z.infer<typeof planningTypeSchema>;
export type ReportPreferences = z.infer<typeof reportPreferencesSchema>;
export type FactPatternRequest = z.infer<typeof factPatternRequestSchema>;
export type TaxDocument = z.infer<typeof taxDocumentSchema>;
export type TaxModule = z.infer<typeof taxModuleSchema>;

export type InsertTaxDocument = Omit<TaxDocument, "id" | "generatedAt">;

// Wizard schemas
export const wizardStepSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  category: taxCategorySchema.optional(),
  planningType: planningTypeSchema.optional(),
  questions: z.array(z.object({
    id: z.string(),
    type: z.enum(["text", "select", "multiselect", "number", "date", "boolean"]),
    question: z.string(),
    description: z.string().optional(),
    required: z.boolean().default(false),
    options: z.array(z.object({
      value: z.string(),
      label: z.string(),
      description: z.string().optional(),
    })).optional(),
    validation: z.object({
      min: z.number().optional(),
      max: z.number().optional(),
      pattern: z.string().optional(),
    }).optional(),
  })),
});

export const wizardResponseSchema = z.object({
  stepId: z.string(),
  answers: z.record(z.string(), z.any()),
});

export const wizardSessionSchema = z.object({
  id: z.string(),
  category: taxCategorySchema,
  planningType: planningTypeSchema,
  currentStep: z.number().default(0),
  responses: z.array(wizardResponseSchema),
  createdAt: z.date(),
  completedAt: z.date().optional(),
  generatedFactPattern: z.string().optional(),
});

export type WizardStep = z.infer<typeof wizardStepSchema>;
export type WizardResponse = z.infer<typeof wizardResponseSchema>;
export type WizardSession = z.infer<typeof wizardSessionSchema>;
export type InsertWizardSession = Omit<WizardSession, "id" | "createdAt">;
