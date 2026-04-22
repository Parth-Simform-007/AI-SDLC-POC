import { Test, TestingModule } from '@nestjs/testing';
import { AiService } from './ai.service';

describe('AiService', () => {
  let service: AiService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AiService],
    }).compile();

    service = module.get<AiService>(AiService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('enrichTask', () => {
    it('should return enrichment with High priority for auth-related tasks', async () => {
      const result = await service.enrichTask('Implement login API');
      expect(result.priority).toBe('High');
      expect(result.tags).toContain('auth');
      expect(result.estimatedHours).toBe(5);
    });

    it('should return enrichment with Medium priority for frontend tasks', async () => {
      const result = await service.enrichTask('Build user profile UI');
      expect(result.priority).toBe('Medium');
      expect(result.tags).toContain('ui');
      expect(result.estimatedHours).toBe(3);
    });

    it('should return default enrichment for generic tasks', async () => {
      const result = await service.enrichTask('Random task');
      expect(result.priority).toBe('Medium');
      expect(result.detailedDescription).toContain('Implement the feature');
      expect(result.estimatedHours).toBe(2);
    });

    it('should return fallback enrichment when error occurs', async () => {
      const spy = jest
        .spyOn(service as any, 'generateEnrichment')
        .mockImplementation(() => {
          throw new Error('Simulated AI service failure');
        });

      const result = await service.enrichTask('Some task');

      // Verify fallback is returned
      expect(result.detailedDescription).toBe(
        'No AI description available.',
      );
      expect(result.priority).toBe('Medium');
      expect(result.estimatedHours).toBe(1);
      expect(result.tags).toEqual(['general']);

      spy.mockRestore();
    });

    it('should handle description parameter gracefully', async () => {
      const result = await service.enrichTask('Test task', 'Some description');
      // Description is accepted but not used in the heuristic (as per design)
      expect(result).toBeDefined();
      expect(result.detailedDescription).toBeDefined();
    });
  });
});
