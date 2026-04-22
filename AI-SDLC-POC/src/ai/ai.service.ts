import { Injectable, Logger } from '@nestjs/common';

export interface AiEnrichment {
  detailedDescription: string;
  priority: 'Low' | 'Medium' | 'High';
  estimatedHours: number;
  tags: string[];
}

const FALLBACK: AiEnrichment = {
  detailedDescription: 'No AI description available.',
  priority: 'Medium',
  estimatedHours: 1,
  tags: ['general'],
};

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);

  async enrichTask(
    title: string,
    description?: string,
  ): Promise<AiEnrichment> {
    try {
      return this.generateEnrichment(title, description);
    } catch (err) {
      this.logger.warn(
        `AI enrichment failed: ${err instanceof Error ? err.message : String(err)}. Using fallback.`,
      );
      return FALLBACK;
    }
  }

  private generateEnrichment(
    title: string,
    _description?: string,
  ): AiEnrichment {
    const t = title.toLowerCase();

    // Keyword-based heuristic for demo purposes
    if (/auth|login|security|jwt|password/.test(t)) {
      return {
        detailedDescription: `Implement secure authentication logic for: ${title}`,
        priority: 'High',
        estimatedHours: 5,
        tags: ['backend', 'auth', 'security'],
      };
    }

    if (/ui|frontend|design|component|style/.test(t)) {
      return {
        detailedDescription: `Build the UI component for: ${title}`,
        priority: 'Medium',
        estimatedHours: 3,
        tags: ['frontend', 'ui'],
      };
    }

    if (/test|spec|coverage/.test(t)) {
      return {
        detailedDescription: `Write comprehensive tests for: ${title}`,
        priority: 'Low',
        estimatedHours: 2,
        tags: ['testing', 'quality'],
      };
    }

    // Default enrichment
    return {
      detailedDescription: `Implement the feature: ${title}`,
      priority: 'Medium',
      estimatedHours: 2,
      tags: ['backend', 'feature'],
    };
  }
}
