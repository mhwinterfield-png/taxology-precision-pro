import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { factPatternRequestSchema, type FactPatternRequest, wizardResponseSchema, type WizardResponse } from "@shared/schema";
import { contentEngine } from "./services/content-engine";
import { pdfGenerator } from "./services/pdf-generator";
import { generateFactPatternFromWizard } from "./services/wizard-service";
import path from "path";
import fs from "fs";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Initialize tax modules and wizard steps from JSON data
  app.get("/api/init", async (req, res) => {
    try {
      // Load tax modules
      const taxModulesPath = path.join(process.cwd(), "server", "data", "tax-modules.json");
      const taxModulesData = JSON.parse(fs.readFileSync(taxModulesPath, "utf-8"));
      
      taxModulesData.forEach((module: any) => {
        storage.addTaxModule(module);
      });

      // Load wizard steps
      const wizardStepsPath = path.join(process.cwd(), "server", "data", "wizard-steps.json");
      const wizardStepsData = JSON.parse(fs.readFileSync(wizardStepsPath, "utf-8"));
      
      wizardStepsData.forEach((step: any) => {
        storage.addWizardStep(step);
      });

      res.json({ message: "Application initialized successfully" });
    } catch (error) {
      console.error("Initialization error:", error);
      res.status(500).json({ message: "Failed to initialize application" });
    }
  });

  // Generate tax planning document
  app.post("/api/generate-document", async (req, res) => {
    try {
      const validatedRequest = factPatternRequestSchema.parse(req.body);
      
      // Use content engine to select relevant modules
      const selectedModules = await contentEngine.selectModules(
        validatedRequest.factPattern,
        validatedRequest.category
      );

      // Generate table of contents
      const tableOfContents = contentEngine.generateTableOfContents(selectedModules);

      // Create document record
      const document = await storage.createTaxDocument({
        title: `${validatedRequest.category.charAt(0).toUpperCase() + validatedRequest.category.slice(1)} Tax Planning Analysis`,
        category: validatedRequest.category,
        factPattern: validatedRequest.factPattern,
        preferences: validatedRequest.preferences,
        contentModules: selectedModules.map(m => m.id),
        tableOfContents,
      });

      res.json({
        documentId: document.id,
        title: document.title,
        tableOfContents: document.tableOfContents,
        contentModules: selectedModules,
      });
    } catch (error) {
      console.error("Document generation error:", error);
      res.status(400).json({ message: "Failed to generate document" });
    }
  });

  // Generate and download PDF
  app.post("/api/generate-pdf/:documentId", async (req, res) => {
    try {
      const { documentId } = req.params;
      const document = await storage.getTaxDocument(documentId);
      
      if (!document) {
        return res.status(404).json({ message: "Document not found" });
      }

      // Get the content modules
      const modules = await Promise.all(
        document.contentModules.map(async (moduleId) => {
          const allModules = await storage.getTaxModules();
          return allModules.find(m => m.id === moduleId);
        })
      );

      const validModules = modules.filter((module): module is NonNullable<typeof module> => Boolean(module));

      // Generate PDF
      const pdfBuffer = await pdfGenerator.generatePDF(document, validModules);

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${document.title}.pdf"`);
      res.send(pdfBuffer);
    } catch (error) {
      console.error("PDF generation error:", error);
      res.status(500).json({ message: "Failed to generate PDF" });
    }
  });

  // Get tax categories
  app.get("/api/categories", async (req, res) => {
    const categories = [
      { value: "partnership", label: "Partnership Taxation" },
      { value: "corporate", label: "Corporate Tax Planning" },
      { value: "estate", label: "Estate Planning" },
      { value: "individual", label: "Individual Tax Strategy" },
      { value: "business", label: "Business Restructuring" },
      { value: "international", label: "International Tax" },
    ];
    res.json(categories);
  });

  // Get planning types
  app.get("/api/planning-types", async (req, res) => {
    const planningTypes = [
      { value: "transaction-analysis", label: "Transaction Analysis" },
      { value: "compliance-review", label: "Compliance Review" },
      { value: "strategic-planning", label: "Strategic Tax Planning" },
      { value: "restructuring", label: "Business Restructuring" },
      { value: "succession-planning", label: "Succession Planning" },
      { value: "tax-optimization", label: "Tax Optimization" },
      { value: "risk-assessment", label: "Risk Assessment & Mitigation" },
    ];
    res.json(planningTypes);
  });

  // Wizard API routes
  
  // Start a new wizard session
  app.post("/api/wizard/start", async (req, res) => {
    try {
      const { category, planningType } = req.body;
      
      if (!category || !planningType) {
        return res.status(400).json({ message: "Category and planning type are required" });
      }

      const session = await storage.createWizardSession({
        category,
        planningType,
        currentStep: 0,
        responses: [],
      });

      res.json({ sessionId: session.id, session });
    } catch (error) {
      console.error("Failed to start wizard session:", error);
      res.status(500).json({ message: "Failed to start wizard session" });
    }
  });

  // Get wizard steps for a category/planning type
  app.get("/api/wizard/steps", async (req, res) => {
    try {
      const { category, planningType } = req.query;
      
      if (!category) {
        return res.status(400).json({ message: "Category is required" });
      }

      const steps = await storage.getWizardStepsByCategory(
        category as string, 
        planningType as string
      );

      res.json(steps);
    } catch (error) {
      console.error("Failed to get wizard steps:", error);
      res.status(500).json({ message: "Failed to get wizard steps" });
    }
  });

  // Submit wizard step response
  app.post("/api/wizard/respond/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const response = wizardResponseSchema.parse(req.body);

      const session = await storage.getWizardSession(sessionId);
      if (!session) {
        return res.status(404).json({ message: "Session not found" });
      }

      const updatedResponses = [...session.responses];
      const existingResponseIndex = updatedResponses.findIndex(r => r.stepId === response.stepId);
      
      if (existingResponseIndex >= 0) {
        updatedResponses[existingResponseIndex] = response;
      } else {
        updatedResponses.push(response);
      }

      const updatedSession = await storage.updateWizardSession(sessionId, {
        responses: updatedResponses,
        currentStep: session.currentStep + 1,
      });

      res.json({ session: updatedSession });
    } catch (error) {
      console.error("Failed to submit wizard response:", error);
      res.status(500).json({ message: "Failed to submit response" });
    }
  });

  // Complete wizard and generate fact pattern
  app.post("/api/wizard/complete/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const session = await storage.getWizardSession(sessionId);
      
      if (!session) {
        return res.status(404).json({ message: "Session not found" });
      }

      // Generate fact pattern from responses
      const factPattern = await generateFactPatternFromWizard(session);

      const updatedSession = await storage.updateWizardSession(sessionId, {
        completedAt: new Date(),
        generatedFactPattern: factPattern,
      });

      res.json({ 
        session: updatedSession,
        factPattern,
        category: session.category,
        planningType: session.planningType 
      });
    } catch (error) {
      console.error("Failed to complete wizard:", error);
      res.status(500).json({ message: "Failed to complete wizard" });
    }
  });

  // Get wizard session
  app.get("/api/wizard/session/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const session = await storage.getWizardSession(sessionId);
      
      if (!session) {
        return res.status(404).json({ message: "Session not found" });
      }

      res.json({ session });
    } catch (error) {
      console.error("Failed to get wizard session:", error);
      res.status(500).json({ message: "Failed to get session" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
