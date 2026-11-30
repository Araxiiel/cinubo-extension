/**
 * SeaAnime Custom Source Provider for Cinubo Anime
 * Fetches anime from Cinubo.com and sorts by language (sub/dub/both)
 */

// SeaAnime expects media objects following AniList's JSON schemas
// IDs can be any number starting from 1; SeaAnime automatically converts them

export class Provider {
  // Returns whether the provider supports anime and/or manga
  getSettings() {
    return {
      supportsAnime: true,
      supportsManga: false
    };
  }

  // List anime with pagination and search
  async listAnime(search: string, page: number, perPage: number) {
    // Fetch from Cinubo.com - their site doesn't have a public API,
    // so we'll search their anime catalog
    const url = `https://cinubo.com/animes?search=${encodeURIComponent(search)}&page=${page}&perPage=${perPage}`;

    try {
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'SeaAnime-Extension'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      // Cinubo returns anime entries; we need to transform them
      // to SeaAnime/AniList compatible format
      const animeList = data.anime || [];

      // Sort by language preference (sub/dub/both)
      const sortedAnime = animeList.sort((a: any, b: any) => {
        const langA = (a.language || '').toLowerCase();
        const langB = (b.language || '').toLowerCase();

        // Priority: 'sub' > 'dub' > 'both' > other
        const languagePriority = { 'sub': 3, 'dub': 2, 'both': 1, '': 0 };

        return (languagePriority[langB] || 0) - (languagePriority[langA] || 0);
      });

      // Transform to AniList-compatible format
      const media = sortedAnime.map((anime: any) => ({
        id: anime.id || Math.random().toString(36).substr(2, 9),
        title: anime.title || anime.name || 'Unknown',
        englishTitle: anime.english_title,
        romajiTitle: anime.romaji_title,
        format: anime.format || 'TV',
        episodeCount: anime.episode_count || 0,
        status: anime.status || 'FINISHED',
        startDate: anime.start_date,
        endDate: anime.end_date,
        synonyms: anime.synonyms || [],
        isAdult: anime.is_adult || false,
        // Language info from Cinubo
        subOrDub: this.determineSubOrDub(anime.language || '')
      }));

      return {
        media,
        total: data.total || animeList.length,
        page,
        totalPages: data.totalPages || 1
      };
    } catch (error) {
      console.error('Error fetching from Cinubo:', error);
      // Return empty result on error
      return {
        media: [],
        total: 0,
        page,
        totalPages: 0
      };
    }
  }

  // Get anime by ID
  async getAnime(id: number) {
    const url = `https://cinubo.com/anime/${id}`;

    try {
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'SeaAnime-Extension'
        }
      });

      if (!response.ok) {
        return null;
      }

      const anime = await response.json();
      return this.transformAnime(anime);
    } catch (error) {
      console.error('Error fetching anime details:', error);
      return null;
    }
  }

  // Transform Cinubo anime to AniList-compatible format
  private transformAnime(anime: any) {
    return {
      id: anime.id || 0,
      title: anime.title || anime.name || 'Unknown',
      englishTitle: anime.english_title,
      romajiTitle: anime.romaji_title,
      format: anime.format || 'TV',
      episodeCount: anime.episode_count || 0,
      status: anime.status || 'FINISHED',
      startDate: anime.start_date,
      endDate: anime.end_date,
      synonyms: anime.synonyms || [],
      isAdult: anime.is_adult || false,
      // Determine sub/dub from language field
      subOrDub: this.determineSubOrDub(anime.language || '')
    };
  }

  // Determine sub/dub/both from language string
  private determineSubOrDub(language: string): 'sub' | 'dub' | 'both' {
    const lang = language.toLowerCase();
    if (lang.includes('both') || lang.includes('sub+ dub') || lang.includes('sub and dub')) {
      return 'both';
    }
    if (lang.includes('sub') || lang.includes('sub only')) {
      return 'sub';
    }
    if (lang.includes('dub') || lang.includes('dub only')) {
      return 'dub';
    }
    // Default to 'both' if unknown
    return 'both';
  }

  // Get anime metadata by ID
  async getAnimeMetadata(id: number) {
    const anime = await this.getAnime(id);
    if (!anime) return null;

    return {
      id: anime.id,
      title: anime.title,
      type: anime.format,
      format: anime.format,
      format_short: anime.format,
      episodes: anime.episodeCount,
      duration: 0, // Not available from Cinubo
      status: anime.status,
      season: anime.startDate ? `${anime.startDate.year} Season` : 'Unknown',
      season_year: anime.startDate?.year,
      source: 'Cinubo',
      image: anime.image || '',
      popularity: 0,
      score: anime.rating || 0,
      score_stats: {},
      title_english: anime.englishTitle,
      title_romaji: anime.romajiTitle,
      synonyms: anime.synonyms,
      is adult: anime.isAdult
    };
  }

  // Get anime with relations
  async getAnimeWithRelations(id: number) {
    const anime = await this.getAnime(id);
    if (!anime) return null;

    return {
      ...anime,
      // Relations would come from AniList/TMDB, but Cinubo doesn't provide them
      // We'll mark them as empty
      relations: [],
      // Staff/Studios would also be empty
      staff: [],
      studios: []
    };
  }

  // Get anime details by ID (alias for getAnime)
  async getAnimeDetails(id: number) {
    return this.getAnime(id);
  }
}
