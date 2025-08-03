import { type WizardSession, type WizardResponse } from "@shared/schema";

class WizardService {
  async generateFactPattern(session: WizardSession): Promise<string> {
    const { category, planningType, responses } = session;
    
    // Create a fact pattern based on the category and responses
    switch (category) {
      case "partnership":
        return this.generatePartnershipFactPattern(responses, planningType);
      case "corporate":
        return this.generateCorporateFactPattern(responses, planningType);
      case "estate":
        return this.generateEstateFactPattern(responses, planningType);
      default:
        return this.generateGenericFactPattern(responses, category, planningType);
    }
  }

  private generatePartnershipFactPattern(responses: WizardResponse[], planningType: string): string {
    const answers = this.combineAnswers(responses);
    
    let factPattern = "";
    
    // Start with entity information
    if (answers.entity_type) {
      const entityLabels: Record<string, string> = {
        llc: "LLC taxed as a partnership",
        general_partnership: "general partnership",
        limited_partnership: "limited partnership",
        llp: "limited liability partnership"
      };
      factPattern += `The entity is a ${entityLabels[answers.entity_type] || answers.entity_type}`;
    }

    if (answers.partner_count) {
      factPattern += ` with ${answers.partner_count} partners/members`;
    }

    if (answers.ownership_percentage) {
      factPattern += `. A ${answers.ownership_percentage}% interest is involved in this analysis`;
    }

    // Add management involvement
    if (answers.management_involvement) {
      const managementLabels: Record<string, string> = {
        active_manager: "The partner is actively involved in management decisions and day-to-day operations",
        passive_investor: "The partner has limited involvement in management",
        limited_partner: "The partner has no management rights or involvement"
      };
      factPattern += `. ${managementLabels[answers.management_involvement] || answers.management_involvement}`;
    }

    // Add asset information
    if (answers.primary_assets && Array.isArray(answers.primary_assets)) {
      const assetLabels: Record<string, string> = {
        real_estate: "commercial real estate",
        equipment: "depreciable equipment and machinery",
        inventory: "inventory held for sale",
        accounts_receivable: "accounts receivable",
        securities: "securities and investments",
        intangibles: "intangible assets including goodwill"
      };
      
      const assetDescriptions = answers.primary_assets.map(asset => assetLabels[asset] || asset);
      factPattern += `. The partnership's primary assets include ${assetDescriptions.join(", ")}`;
    }

    // Add depreciation information
    if (answers.depreciation_taken === true) {
      factPattern += `. The partnership has claimed significant depreciation deductions on its assets, creating potential Section 1250 recapture issues`;
    }

    // Add asset values
    if (answers.asset_values) {
      factPattern += `. The total fair market value of partnership assets is approximately $${Number(answers.asset_values).toLocaleString()}`;
    }

    // Add business type
    if (answers.business_type) {
      const businessLabels: Record<string, string> = {
        real_estate: "real estate investment and development",
        professional_services: "professional services",
        manufacturing: "manufacturing and production",
        retail: "retail and sales operations",
        investment: "investment and holding company activities",
        other: "other business activities"
      };
      factPattern += `. The partnership operates in ${businessLabels[answers.business_type] || answers.business_type}`;
    }

    // Add transaction details if transaction analysis
    if (planningType === "transaction-analysis") {
      if (answers.transaction_type) {
        const transactionLabels: Record<string, string> = {
          sale_to_third_party: "sale to a third-party buyer",
          sale_to_partner: "sale to an existing partner",
          redemption: "redemption by the partnership",
          liquidation: "liquidating distribution",
          gift_transfer: "gift or estate transfer"
        };
        factPattern += `. The transaction involves a ${transactionLabels[answers.transaction_type] || answers.transaction_type}`;
      }

      if (answers.sale_price) {
        factPattern += ` for $${Number(answers.sale_price).toLocaleString()}`;
      }

      if (answers.payment_terms) {
        const paymentLabels: Record<string, string> = {
          lump_sum: "with lump sum payment at closing",
          installment: "with installment payments over multiple years",
          contingent: "with contingent payments based on future performance"
        };
        factPattern += ` ${paymentLabels[answers.payment_terms] || answers.payment_terms}`;
      }
    }

    // Add timing considerations
    if (answers.timing_concerns) {
      factPattern += `. Additional timing considerations include: ${answers.timing_concerns}`;
    }

    factPattern += ". The analysis should address potential Section 751 hot asset treatment, depreciation recapture implications, and optimal tax planning strategies.";

    return factPattern;
  }

  private generateCorporateFactPattern(responses: WizardResponse[], planningType: string): string {
    const answers = this.combineAnswers(responses);
    let factPattern = "";

    if (answers.entity_status) {
      const statusLabels: Record<string, string> = {
        new_formation: "A new business entity is being formed",
        existing_corp: "An existing C corporation",
        existing_s_corp: "An existing S corporation",
        llc_considering: "An LLC is considering tax election options"
      };
      factPattern += statusLabels[answers.entity_status] || answers.entity_status;
    }

    if (answers.business_activities && Array.isArray(answers.business_activities)) {
      const activityLabels: Record<string, string> = {
        operating_business: "active business operations",
        real_estate: "real estate investment",
        professional_services: "professional services",
        consulting: "consulting and advisory services",
        technology: "technology and software development",
        manufacturing: "manufacturing operations"
      };
      
      const activities = answers.business_activities.map(activity => activityLabels[activity] || activity);
      factPattern += ` will engage in ${activities.join(", ")}`;
    }

    if (answers.ownership_structure) {
      const ownershipLabels: Record<string, string> = {
        single_owner: " with a single owner",
        few_owners: " with 2-5 owners",
        many_owners: " with 6 or more owners",
        public_intent: " with plans for future public offering"
      };
      factPattern += ownershipLabels[answers.ownership_structure] || "";
    }

    factPattern += ". The analysis should evaluate optimal entity selection, tax elections, and strategic planning opportunities for the specific business structure and objectives.";

    return factPattern;
  }

  private generateEstateFactPattern(responses: WizardResponse[], planningType: string): string {
    const answers = this.combineAnswers(responses);
    let factPattern = "An estate planning analysis is needed";

    if (answers.planning_goals && Array.isArray(answers.planning_goals)) {
      const goalLabels: Record<string, string> = {
        tax_minimization: "estate tax minimization",
        wealth_transfer: "wealth transfer to next generation",
        business_succession: "business succession planning",
        charitable_giving: "charitable giving strategies",
        asset_protection: "asset protection planning"
      };
      
      const goals = answers.planning_goals.map(goal => goalLabels[goal] || goal);
      factPattern += ` focusing on ${goals.join(", ")}`;
    }

    if (answers.estate_size) {
      const sizeLabels: Record<string, string> = {
        under_exemption: "with an estate below the federal exemption threshold",
        near_exemption: "with an estate near the federal exemption threshold ($10-20 million)",
        over_exemption: "with a substantial estate above the federal exemption threshold",
        substantial: "with a very substantial estate over $50 million"
      };
      factPattern += ` ${sizeLabels[answers.estate_size] || ""}`;
    }

    if (answers.asset_types && Array.isArray(answers.asset_types)) {
      const assetLabels: Record<string, string> = {
        family_business: "family business interests",
        real_estate: "real estate holdings",
        securities: "securities portfolios",
        retirement_accounts: "retirement accounts",
        life_insurance: "life insurance policies"
      };
      
      const assets = answers.asset_types.map(asset => assetLabels[asset] || asset);
      factPattern += `. The estate includes ${assets.join(", ")}`;
    }

    factPattern += ". The analysis should address applicable exemptions, valuation discounts, generation-skipping transfer tax implications, and optimal wealth transfer strategies.";

    return factPattern;
  }

  private generateGenericFactPattern(responses: WizardResponse[], category: string, planningType: string): string {
    const answers = this.combineAnswers(responses);
    let factPattern = `A ${category} tax planning analysis is needed for ${planningType.replace("-", " ")}`;

    // Add any text responses as context
    Object.entries(answers).forEach(([key, value]) => {
      if (typeof value === "string" && value.length > 10) {
        factPattern += `. ${key.replace("_", " ")}: ${value}`;
      }
    });

    factPattern += ". The analysis should address relevant tax implications and optimization strategies.";

    return factPattern;
  }

  private combineAnswers(responses: WizardResponse[]): Record<string, any> {
    const combined: Record<string, any> = {};
    
    responses.forEach(response => {
      Object.assign(combined, response.answers);
    });

    return combined;
  }
}

export const wizardService = new WizardService();

// Helper function to be used in routes
export async function generateFactPatternFromWizard(session: WizardSession): Promise<string> {
  return wizardService.generateFactPattern(session);
}