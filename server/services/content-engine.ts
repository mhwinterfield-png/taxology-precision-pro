import { storage } from "../storage";
import { type TaxModule, type TaxCategory } from "@shared/schema";

class ContentEngine {
  async selectModules(factPattern: string, category: TaxCategory): Promise<TaxModule[]> {
    // Get modules by category
    const categoryModules = await storage.getTaxModulesByCategory(category);
    
    // Extract keywords from fact pattern
    const keywords = this.extractKeywords(factPattern);
    
    // Get modules by keywords
    const keywordModules = await storage.getTaxModulesByKeywords(keywords);
    
    // Combine and deduplicate modules
    const allModules = [...categoryModules, ...keywordModules];
    const uniqueModules = Array.from(
      new Map(allModules.map(module => [module.id, module])).values()
    );
    
    // Score and sort modules by relevance
    const scoredModules = uniqueModules.map(module => ({
      module,
      score: this.calculateRelevanceScore(module, factPattern, keywords)
    }));
    
    scoredModules.sort((a, b) => b.score - a.score);
    
    // Return top relevant modules
    return scoredModules.slice(0, 8).map(item => item.module);
  }
  
  private extractKeywords(factPattern: string): string[] {
    const text = factPattern.toLowerCase();
    const keywords: string[] = [];
    
    // Common tax-related keywords
    const taxKeywords = [
      'partnership', 'llc', 'corporation', 'sale', 'valuation', 'basis',
      'depreciation', 'recapture', 'distribution', 'liquidation', 'merger',
      'acquisition', 'reorganization', 'estate', 'gift', 'trust', 'section 751',
      'section 1250', 'capital gains', 'ordinary income', 'deduction',
      'credit', 'installment', 'like-kind', 'exchange', 'spin-off'
    ];
    
    taxKeywords.forEach(keyword => {
      if (text.includes(keyword)) {
        keywords.push(keyword);
      }
    });
    
    return keywords;
  }
  
  private calculateRelevanceScore(
    module: TaxModule, 
    factPattern: string, 
    keywords: string[]
  ): number {
    let score = 0;
    const text = factPattern.toLowerCase();
    
    // Score based on keyword matches
    keywords.forEach(keyword => {
      if (module.keywords.some(mk => mk.toLowerCase().includes(keyword))) {
        score += 2;
      }
    });
    
    // Score based on title relevance
    if (text.includes(module.title.toLowerCase())) {
      score += 5;
    }
    
    // Score based on content relevance
    module.content.sections.forEach(section => {
      if (text.includes(section.title.toLowerCase())) {
        score += 1;
      }
    });
    
    return score;
  }
  
  generateTableOfContents(modules: TaxModule[]): Array<{ title: string; page: number }> {
    const toc: Array<{ title: string; page: number }> = [];
    let currentPage = 3; // Start after cover and TOC pages
    
    toc.push({ title: "Executive Summary", page: currentPage });
    currentPage += 2;
    
    modules.forEach(module => {
      toc.push({ title: module.title, page: currentPage });
      currentPage += Math.max(3, module.content.sections.length);
    });
    
    toc.push({ title: "Planning Opportunities", page: currentPage });
    toc.push({ title: "IRS References", page: currentPage + 3 });
    
    return toc;
  }
}

export const contentEngine = new ContentEngine();
