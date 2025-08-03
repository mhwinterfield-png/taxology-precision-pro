import puppeteer from 'puppeteer';
import { type TaxDocument, type TaxModule } from "@shared/schema";
import fs from 'fs';
import path from 'path';

class PDFGenerator {
  async generatePDF(document: TaxDocument, modules: TaxModule[]): Promise<Buffer> {
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    try {
      const page = await browser.newPage();
      
      // Generate HTML content
      const htmlContent = this.generateHTMLContent(document, modules);
      
      await page.setContent(htmlContent, { waitUntil: 'networkidle0' });
      
      // Generate PDF with professional formatting
      const pdfBuffer = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
          top: '1in',
          right: '0.75in',
          bottom: '1in',
          left: '0.75in'
        },
        displayHeaderFooter: true,
        headerTemplate: this.getHeaderTemplate(document.title),
        footerTemplate: this.getFooterTemplate(),
      });
      
      return pdfBuffer;
    } finally {
      await browser.close();
    }
  }
  
  private generateHTMLContent(document: TaxDocument, modules: TaxModule[]): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <title>${document.title}</title>
          <style>
            ${this.getPDFStyles()}
          </style>
          <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
        </head>
        <body>
          ${this.generateCoverPage(document)}
          ${this.generateTableOfContents(document)}
          ${this.generateExecutiveSummary(document)}
          ${modules.map(module => this.generateModuleContent(module)).join('')}
          ${this.generatePlanningOpportunities(document)}
          ${this.generateIRSReferences(modules)}
        </body>
      </html>
    `;
  }
  
  private getPDFStyles(): string {
    return `
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
      
      * {
        box-sizing: border-box;
      }
      
      body {
        font-family: 'Inter', sans-serif;
        line-height: 1.6;
        color: #1f2937;
        margin: 0;
        padding: 0;
      }
      
      .page-break {
        page-break-before: always;
      }
      
      .cover-page {
        text-align: center;
        padding: 4rem 2rem;
        min-height: 100vh;
        display: flex;
        flex-direction: column;
        justify-content: center;
        background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%);
        color: white;
      }
      
      .cover-title {
        font-size: 3rem;
        font-weight: 700;
        margin-bottom: 1rem;
      }
      
      .cover-subtitle {
        font-size: 1.5rem;
        font-weight: 400;
        margin-bottom: 3rem;
        opacity: 0.9;
      }
      
      .cover-meta {
        font-size: 1rem;
        opacity: 0.8;
      }
      
      h1 {
        font-size: 2.5rem;
        font-weight: 700;
        color: #1e3a8a;
        margin-bottom: 1.5rem;
        border-bottom: 3px solid #3b82f6;
        padding-bottom: 0.5rem;
      }
      
      h2 {
        font-size: 2rem;
        font-weight: 600;
        color: #1d4ed8;
        margin-top: 3rem;
        margin-bottom: 1rem;
      }
      
      h3 {
        font-size: 1.5rem;
        font-weight: 600;
        color: #2563eb;
        margin-top: 2rem;
        margin-bottom: 1rem;
      }
      
      .toc {
        padding: 2rem;
      }
      
      .toc-item {
        display: flex;
        justify-content: space-between;
        padding: 0.5rem 0;
        border-bottom: 1px dotted #d1d5db;
      }
      
      .content-section {
        margin-bottom: 2rem;
        padding: 1rem;
      }
      
      .highlight-box {
        background: #eff6ff;
        border-left: 4px solid #3b82f6;
        padding: 1rem;
        margin: 1rem 0;
      }
      
      .diagram-container {
        text-align: center;
        margin: 2rem 0;
        padding: 1rem;
        border: 1px solid #e5e7eb;
        border-radius: 8px;
      }
      
      .citation {
        font-size: 0.875rem;
        color: #6b7280;
        margin-top: 0.5rem;
        font-style: italic;
      }
      
      .footer-content {
        text-align: center;
        font-size: 0.75rem;
        color: #6b7280;
      }
    `;
  }
  
  private generateCoverPage(document: TaxDocument): string {
    const currentDate = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    
    return `
      <div class="cover-page">
        <h1 class="cover-title">${document.title}</h1>
        <h2 class="cover-subtitle">Comprehensive Tax Planning Report</h2>
        <div class="cover-meta">
          <p>Generated: ${currentDate}</p>
          <p>Category: ${document.category.charAt(0).toUpperCase() + document.category.slice(1)} Tax Planning</p>
        </div>
      </div>
    `;
  }
  
  private generateTableOfContents(document: TaxDocument): string {
    const tocItems = document.tableOfContents.map(item => 
      `<div class="toc-item">
        <span>${item.title}</span>
        <span>${item.page}</span>
      </div>`
    ).join('');
    
    return `
      <div class="page-break">
        <div class="toc">
          <h1>Table of Contents</h1>
          ${tocItems}
        </div>
      </div>
    `;
  }
  
  private generateExecutiveSummary(document: TaxDocument): string {
    return `
      <div class="page-break">
        <h1>Executive Summary</h1>
        <div class="content-section">
          <p>This comprehensive tax planning analysis examines the implications of the described fact pattern within the ${document.category} tax framework. Our analysis provides strategic insights, identifies potential tax optimization opportunities, and offers recommendations for implementation.</p>
          
          <div class="highlight-box">
            <h3>Key Findings</h3>
            <ul>
              <li>Detailed analysis of applicable tax regulations and their impact</li>
              <li>Strategic recommendations for tax optimization</li>
              <li>Risk assessment and mitigation strategies</li>
              <li>Implementation timeline and considerations</li>
            </ul>
          </div>
          
          <h3>Fact Pattern Overview</h3>
          <p>${document.factPattern}</p>
        </div>
      </div>
    `;
  }
  
  private generateModuleContent(module: TaxModule): string {
    const sectionsHTML = module.content.sections.map(section => `
      <h3>${section.title}</h3>
      <p>${section.content}</p>
      ${section.citations ? section.citations.map(citation => 
        `<div class="citation">${citation}</div>`
      ).join('') : ''}
    `).join('');
    
    const diagramsHTML = module.content.diagrams ? module.content.diagrams.map(diagram => `
      <div class="diagram-container">
        <h4>${diagram.title}</h4>
        <canvas id="chart-${diagram.type}-${Math.random().toString(36).substr(2, 9)}" width="400" height="200"></canvas>
      </div>
    `).join('') : '';
    
    return `
      <div class="page-break">
        <h1>${module.title}</h1>
        <div class="content-section">
          <p>${module.content.summary}</p>
          ${sectionsHTML}
          ${diagramsHTML}
        </div>
      </div>
    `;
  }
  
  private generatePlanningOpportunities(document: TaxDocument): string {
    return `
      <div class="page-break">
        <h1>Planning Opportunities</h1>
        <div class="content-section">
          <p>Based on our analysis of your ${document.category} tax situation, we have identified several strategic opportunities for optimization:</p>
          
          <div class="highlight-box">
            <h3>Immediate Actions</h3>
            <ul>
              <li>Review current tax position and identify immediate optimization opportunities</li>
              <li>Implement recommended strategies before year-end if applicable</li>
              <li>Consult with qualified tax professionals for implementation guidance</li>
            </ul>
          </div>
          
          <div class="highlight-box">
            <h3>Long-term Strategies</h3>
            <ul>
              <li>Develop comprehensive tax planning framework</li>
              <li>Monitor regulatory changes that may impact planning strategies</li>
              <li>Regular review and adjustment of tax planning approach</li>
            </ul>
          </div>
        </div>
      </div>
    `;
  }
  
  private generateIRSReferences(modules: TaxModule[]): string {
    const allCitations = modules.flatMap(module => 
      module.content.sections.flatMap(section => section.citations || [])
    );
    
    const uniqueCitations = [...new Set(allCitations)];
    
    const citationsHTML = uniqueCitations.map(citation => 
      `<li>${citation}</li>`
    ).join('');
    
    return `
      <div class="page-break">
        <h1>IRS References and Citations</h1>
        <div class="content-section">
          <p>This analysis is based on current tax regulations and IRS guidance. The following references were consulted:</p>
          <ul>
            ${citationsHTML}
          </ul>
          
          <div class="highlight-box">
            <p><strong>Disclaimer:</strong> This analysis is for informational purposes only and should not be considered as tax advice. Consult with qualified tax professionals before implementing any strategies discussed in this report.</p>
          </div>
        </div>
      </div>
    `;
  }
  
  private getHeaderTemplate(title: string): string {
    return `
      <div style="font-size: 10px; padding: 5px; color: #6b7280; text-align: center; width: 100%;">
        ${title}
      </div>
    `;
  }
  
  private getFooterTemplate(): string {
    return `
      <div style="font-size: 10px; padding: 5px; color: #6b7280; text-align: center; width: 100%;">
        Page <span class="pageNumber"></span> of <span class="totalPages"></span>
      </div>
    `;
  }
}

export const pdfGenerator = new PDFGenerator();
