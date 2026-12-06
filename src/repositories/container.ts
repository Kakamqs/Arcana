import { WebCryptoRandomProvider } from '@/lib/crypto-random';
import { TarotInterpretationStrategy } from '@/modules/tarot/tarot.strategy';
import { LocalFavoriteRepository } from '@/repositories/local-favorite.repository';
import { LocalProfileRepository } from '@/repositories/local-profile.repository';
import { LocalReadingRepository } from '@/repositories/local-reading.repository';
import { StaticCatalogRepository } from '@/repositories/static-catalog.repository';
import { DailyCardService } from '@/services/daily-card.service';
import { InterpretationService } from '@/services/interpretation.service';
import { ReadingService } from '@/services/reading.service';
import { ShuffleService } from '@/services/shuffle.service';

export const catalogRepository = new StaticCatalogRepository();
export const readingRepository = new LocalReadingRepository();
export const favoriteRepository = new LocalFavoriteRepository();
export const profileRepository = new LocalProfileRepository();

const cryptoRng = new WebCryptoRandomProvider();
export const shuffleService = new ShuffleService(cryptoRng);

export const interpretationService = new InterpretationService([
  new TarotInterpretationStrategy(),
]);

export const readingService = new ReadingService(
  catalogRepository,
  readingRepository,
  shuffleService,
  interpretationService,
  () => globalThis.crypto.randomUUID()
);

export const dailyCardService = new DailyCardService(
  readingRepository,
  readingService
);
