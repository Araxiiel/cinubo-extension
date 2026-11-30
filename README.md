# SeaAnime Cinubo Provider Extension

## Overview
This SeaAnime custom-source extension fetches anime from [Cinubo.com](https://cinubo.com) and integrates them into the SeaAnime application. Anime are sorted by language preference (sub/dub/both).

## Features
- Fetches anime listings from Cinubo.com catalog
- Sorts anime by language: `sub` > `dub` > `both`
- Supports search and pagination
- Returns AniList-compatible media objects
- Language detection from Cinubo's language fields

## Installation
1. Place the `manifest.json` file in your SeaAnime extensions directory
2. Or host the files on GitHub and add via the Extensions → Playground menu
3. Restart SeaAnime

## Usage
The extension provides the following methods:
- `listAnime(search, page, perPage)` - Search and list anime with pagination
- `getAnime(id)` - Get anime details by ID
- `getAnimeMetadata(id)` - Get anime metadata
- `getAnimeWithRelations(id)` - Get anime with relations (relations will be empty as Cinubo doesn't provide them)
- `getSettings()` - Returns provider settings

## Language Sorting
Anime are automatically sorted by their language field:
- `sub` - Subtitled versions prioritized
- `dub` - Dubbed versions
- `both` - Both available
- Unknown/default → `both`

## Development
- **TypeScript** source: `provider.ts`
- **Manifest**: `manifest.json`
- The `Provider` class implements SeaAnime's `CustomSource` abstract class
- Media objects follow AniList's JSON schemas

## API Limitations
- Cinubo.com doesn't have a documented public API
- This extension fetches the anime catalog page directly
- Some metadata (studios, relations, staff) may be limited
- Episode details and servers are not provided (this is a custom-source listing extension)