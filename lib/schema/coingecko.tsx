import { DeepPartial } from 'ai'
import { z } from 'zod'

export const coinGeckoSchema = z.object({
  action: z
    .enum([
      'get_price',
      'get_coin_info',
      'get_market_data',
      'get_trending',
      'search_coins'
    ])
    .describe(
      'The action to perform: get_price (current price), get_coin_info (detailed info), get_market_data (market stats), get_trending (trending coins), search_coins (search for coins)'
    ),
  coin_id: z
    .string()
    .optional()
    .describe(
      'The CoinGecko coin ID (e.g., "bitcoin", "ethereum"). Required for get_price, get_coin_info, and get_market_data'
    ),
  vs_currency: z
    .string()
    .optional()
    .describe(
      'The target currency for price data (e.g., "usd", "eur"). Default is "usd"'
    ),
  query: z
    .string()
    .optional()
    .describe('Search query for finding coins. Required for search_coins action')
})

// Strict schema with all fields required where applicable
export const strictCoinGeckoSchema = z.object({
  action: z
    .enum([
      'get_price',
      'get_coin_info',
      'get_market_data',
      'get_trending',
      'search_coins'
    ])
    .describe(
      'The action to perform: get_price (current price), get_coin_info (detailed info), get_market_data (market stats), get_trending (trending coins), search_coins (search for coins)'
    ),
  coin_id: z
    .string()
    .describe(
      'The CoinGecko coin ID (e.g., "bitcoin", "ethereum"). Required for get_price, get_coin_info, and get_market_data'
    ),
  vs_currency: z
    .string()
    .describe(
      'The target currency for price data (e.g., "usd", "eur"). Default is "usd"'
    ),
  query: z
    .string()
    .describe('Search query for finding coins. Required for search_coins action')
})

/**
 * Returns the appropriate CoinGecko schema based on the full model name.
 * Uses the strict schema for OpenAI models starting with 'o'.
 */
export function getCoinGeckoSchemaForModel(fullModel: string) {
  const [provider, modelName] = fullModel?.split(':') ?? []
  const useStrictSchema =
    (provider === 'openai' || provider === 'azure') &&
    modelName?.startsWith('o')
  return useStrictSchema ? strictCoinGeckoSchema : coinGeckoSchema
}

export type PartialCoinGeckoInquiry = DeepPartial<typeof coinGeckoSchema>
