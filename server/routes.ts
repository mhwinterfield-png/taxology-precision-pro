import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { factPatternRequestSchema, type FactPatternRequest } from "@shared/schema";
import { contentEngine } from "./services/content-engine";
import { pdfGenerator } from "./services/pdf-generator";
import path from "path";
import fs from "fs";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Initialize tax modules from JSON data
  app.get("/api/init", async (req, res) => {
    try {
      // Load tax modules
      const taxModulesPath = path.join(process.cwd(), "server", "data", "tax-modules.json");
      const taxModulesData = JSON.parse(fs.readFileSync(taxModulesPath, "utf-8"));
      
      taxModulesData.forEach((module: any) => {
        storage.addTaxModule(module);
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

  const httpServer = createServer(app);
  return httpServer;
}
