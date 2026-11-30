/**
 * SeaAnime Custom Source Provider for Cinubo Anime
 * Fetches anime from Cinubo.com and sorts by language (sub/dub/both)
 */

class Provider {
  getSettings() {
    return {
      supportsAnime: true,
      supportsManga: false
    };
  }

  async listAnime(search, page, perPage) {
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
      const animeList = data.anime || [];
      const sortedAnime = animeList.sort((a, b) => {
        const langA = (a.language || '').toLowerCase();
        const langB = (b.language || '').toLowerCase();
        const languagePriority = { 'sub': 3, 'dub': 2, 'both': 1, '': 0 };
        return (languagePriority[langB] || 0) - (languagePriority[langA] || 0);
      });
      const media = sortedAnime.map(anime => ({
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
      return {
        media: [],
        total: 0,
        page,
        totalPages: 0
      };
    }
  }

  async getAnime(id) {
    const url = `https://cinubo.com/anime/${id}`;
    try {
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'SeaAnime-Extension'
        }
      });
      if (!response.ok) return null;
      const anime = await response.json();
      return this.transformAnime(anime);
    } catch (error) {
      console.error('Error fetching anime details:', error);
      return null;
    }
  }

  transformAnime(anime) {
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
      subOrDub: this.determineSubOrDub(anime.language || '')
    };
  }

  determineSubOrDub(language) {
    const lang = language.toLowerCase();
    if (lang.includes('both') || lang.includes('sub+ dub') || lang.includes('sub and dub')) return 'both';
    if (lang.includes('sub') || lang.includes('sub only')) return 'sub';
    if (lang.includes('dub') || lang.includes('dub only')) return 'dub';
    return 'both';
  }

  async getAnimeMetadata(id) {
    const anime = await this.getAnime(id);
    if (!anime) return null;

    return {
      id: anime.id,
      title: anime.title,
      type: anime.format,
      format: anime.format,
      format_short: anime.format,
      episodes: anime.episodeCount,
      duration: 0,
      status: anime.status,
      season: anime.startDate ? `${anime.startDate.year} Season` : 'Unknown',
      season_year: anime.startDate?.year,
      source: 'Cinubo',
      image: anime.image || '',
      popularity: 0,
      score: anime.rating || 0,
      score_stats: {},
      title_english: anime.title_english,
      title_romaji: anime.title_romaji,
      synonyms: anime.synonyms,
      isAdult: anime.isAdult
    };
  }

  async getAnimeWithRelations(id) {
    const anime = await this.getAnime(id);
    if (!anime) return null;

    return {
      ...anime,
      relations: [],
      staff: [],
      studios: []
    };
  }

  async getAnimeDetails(id) {
    return this.getAnime(id);
  }
}