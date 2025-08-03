import { type TaxDocument, type InsertTaxDocument, type TaxModule } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  createTaxDocument(document: InsertTaxDocument): Promise<TaxDocument>;
  getTaxDocument(id: string): Promise<TaxDocument | undefined>;
  getAllTaxDocuments(): Promise<TaxDocument[]>;
  getTaxModules(): Promise<TaxModule[]>;
  getTaxModulesByCategory(category: string): Promise<TaxModule[]>;
  getTaxModulesByKeywords(keywords: string[]): Promise<TaxModule[]>;
}

export class MemStorage implements IStorage {
  private taxDocuments: Map<string, TaxDocument>;
  private taxModules: Map<string, TaxModule>;

  constructor() {
    this.taxDocuments = new Map();
    this.taxModules = new Map();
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

  // Method to populate initial tax modules from JSON data
  addTaxModule(module: TaxModule): void {
    this.taxModules.set(module.id, module);
  }
}

export const storage = new MemStorage();
