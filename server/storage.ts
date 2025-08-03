import { type TaxDocument, type InsertTaxDocument, type TaxModule, type WizardSession, type InsertWizardSession, type WizardStep } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  createTaxDocument(document: InsertTaxDocument): Promise<TaxDocument>;
  getTaxDocument(id: string): Promise<TaxDocument | undefined>;
  getAllTaxDocuments(): Promise<TaxDocument[]>;
  getTaxModules(): Promise<TaxModule[]>;
  getTaxModulesByCategory(category: string): Promise<TaxModule[]>;
  getTaxModulesByKeywords(keywords: string[]): Promise<TaxModule[]>;
  
  // Wizard methods
  createWizardSession(session: InsertWizardSession): Promise<WizardSession>;
  getWizardSession(id: string): Promise<WizardSession | undefined>;
  updateWizardSession(id: string, updates: Partial<WizardSession>): Promise<WizardSession | undefined>;
  getWizardSteps(): Promise<WizardStep[]>;
  getWizardStepsByCategory(category: string, planningType?: string): Promise<WizardStep[]>;
}

export class MemStorage implements IStorage {
  private taxDocuments: Map<string, TaxDocument>;
  private taxModules: Map<string, TaxModule>;
  private wizardSessions: Map<string, WizardSession>;
  private wizardSteps: Map<string, WizardStep>;

  constructor() {
    this.taxDocuments = new Map();
    this.taxModules = new Map();
    this.wizardSessions = new Map();
    this.wizardSteps = new Map();
  }

  async createTaxDocument(insertDocument: InsertTaxDocument): Promise<TaxDocument> {
    const id = randomUUID();
    const document: TaxDocument = {
      ...insertDocument,
      id,
      generatedAt: new Date(),
    };
    this.taxDocuments.set(id, document);
    return document;
  }

  async getTaxDocument(id: string): Promise<TaxDocument | undefined> {
    return this.taxDocuments.get(id);
  }

  async getAllTaxDocuments(): Promise<TaxDocument[]> {
    return Array.from(this.taxDocuments.values());
  }

  async getTaxModules(): Promise<TaxModule[]> {
    return Array.from(this.taxModules.values());
  }

  async getTaxModulesByCategory(category: string): Promise<TaxModule[]> {
    return Array.from(this.taxModules.values()).filter(
      (module) => module.category === category
    );
  }

  async getTaxModulesByKeywords(keywords: string[]): Promise<TaxModule[]> {
    return Array.from(this.taxModules.values()).filter((module) =>
      keywords.some((keyword) =>
        module.keywords.some((moduleKeyword) =>
          moduleKeyword.toLowerCase().includes(keyword.toLowerCase())
        )
      )
    );
  }

  // Wizard session methods
  async createWizardSession(insertSession: InsertWizardSession): Promise<WizardSession> {
    const id = randomUUID();
    const session: WizardSession = {
      ...insertSession,
      id,
      createdAt: new Date(),
    };
    this.wizardSessions.set(id, session);
    return session;
  }

  async getWizardSession(id: string): Promise<WizardSession | undefined> {
    return this.wizardSessions.get(id);
  }

  async updateWizardSession(id: string, updates: Partial<WizardSession>): Promise<WizardSession | undefined> {
    const session = this.wizardSessions.get(id);
    if (!session) return undefined;
    
    const updatedSession = { ...session, ...updates };
    this.wizardSessions.set(id, updatedSession);
    return updatedSession;
  }

  async getWizardSteps(): Promise<WizardStep[]> {
    return Array.from(this.wizardSteps.values());
  }

  async getWizardStepsByCategory(category: string, planningType?: string): Promise<WizardStep[]> {
    return Array.from(this.wizardSteps.values()).filter(step => {
      const categoryMatch = !step.category || step.category === category;
      const planningTypeMatch = !planningType || !step.planningType || step.planningType === planningType;
      return categoryMatch && planningTypeMatch;
    });
  }

  // Method to populate initial tax modules from JSON data
  addTaxModule(module: TaxModule): void {
    this.taxModules.set(module.id, module);
  }

  // Method to populate wizard steps from JSON data
  addWizardStep(step: WizardStep): void {
    this.wizardSteps.set(step.id, step);
  }
}

export const storage = new MemStorage();
