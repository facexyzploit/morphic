import { tool } from 'ai'

import { getCoinGeckoSchemaForModel } from '@/lib/schema/coingecko'

const COINGECKO_API_BASE = 'https://api.coingecko.com/api/v3'

interface CoinPrice {
  [key: string]: {
    [currency: string]: number
  }
}

interface CoinInfo {
  id: string
  symbol: string
  name: string
  description: {
    en: string
  }
  market_data: {
    current_price: { [key: string]: number }
    market_cap: { [key: string]: number }
    total_volume: { [key: string]: number }
    price_change_percentage_24h: number
  }
  links: {
    homepage: string[]
    blockchain_site: string[]
  }
}

interface MarketData {
  id: string
  symbol: string
  name: string
  current_price: number
  market_cap: number
  market_cap_rank: number
  total_volume: number
  price_change_percentage_24h: number
  circulating_supply: number
  total_supply: number
  max_supply: number
}

interface TrendingCoin {
  item: {
    id: string
    name: string
    symbol: string
    market_cap_rank: number
    price_btc: number
  }
}

interface SearchResult {
  coins: Array<{
    id: string
    name: string
    symbol: string
    market_cap_rank: number
  }>
}

async function fetchCoinPrice(
  coinId: string,
  vsCurrency: string = 'usd'
): Promise<any> {
  try {
    const apiKey = process.env.COINGECKO_API_KEY
    const headers = apiKey ? { 'x-cg-demo-api-key': apiKey } : {}

    const response = await fetch(
      `${COINGECKO_API_BASE}/simple/price?ids=${coinId}&vs_currencies=${vsCurrency}&include_market_cap=true&include_24hr_vol=true&include_24hr_change=true`,
      { headers }
    )

    if (!response.ok) {
      throw new Error(`CoinGecko API error: ${response.statusText}`)
    }

    const data: CoinPrice = await response.json()

    if (!data[coinId]) {
      return {
        error: `Coin "${coinId}" not found. Please check the coin ID.`
      }
    }

    return {
      coin: coinId,
      currency: vsCurrency,
      price: data[coinId][vsCurrency],
      market_cap: data[coinId][`${vsCurrency}_market_cap`],
      volume_24h: data[coinId][`${vsCurrency}_24h_vol`],
      change_24h: data[coinId][`${vsCurrency}_24h_change`]
    }
  } catch (error) {
    console.error('CoinGecko price fetch error:', error)
    return { error: `Failed to fetch price data: ${error}` }
  }
}

async function fetchCoinInfo(coinId: string): Promise<any> {
  try {
    const apiKey = process.env.COINGECKO_API_KEY
    const headers = apiKey ? { 'x-cg-demo-api-key': apiKey } : {}

    const response = await fetch(
      `${COINGECKO_API_BASE}/coins/${coinId}?localization=false&tickers=false&community_data=false&developer_data=false`,
      { headers }
    )

    if (!response.ok) {
      throw new Error(`CoinGecko API error: ${response.statusText}`)
    }

    const data: CoinInfo = await response.json()

    return {
      id: data.id,
      symbol: data.symbol,
      name: data.name,
      description: data.description?.en?.slice(0, 500) || 'No description',
      current_price_usd: data.market_data?.current_price?.usd,
      market_cap_usd: data.market_data?.market_cap?.usd,
      total_volume_usd: data.market_data?.total_volume?.usd,
      price_change_24h: data.market_data?.price_change_percentage_24h,
      homepage: data.links?.homepage?.[0],
      blockchain_sites: data.links?.blockchain_site?.slice(0, 3)
    }
  } catch (error) {
    console.error('CoinGecko info fetch error:', error)
    return { error: `Failed to fetch coin info: ${error}` }
  }
}

async function fetchMarketData(
  coinId: string,
  vsCurrency: string = 'usd'
): Promise<any> {
  try {
    const apiKey = process.env.COINGECKO_API_KEY
    const headers = apiKey ? { 'x-cg-demo-api-key': apiKey } : {}

    const response = await fetch(
      `${COINGECKO_API_BASE}/coins/markets?vs_currency=${vsCurrency}&ids=${coinId}&order=market_cap_desc&per_page=1&page=1`,
      { headers }
    )

    if (!response.ok) {
      throw new Error(`CoinGecko API error: ${response.statusText}`)
    }

    const data: MarketData[] = await response.json()

    if (!data || data.length === 0) {
      return {
        error: `Market data for "${coinId}" not found.`
      }
    }

    const coin = data[0]
    return {
      id: coin.id,
      symbol: coin.symbol,
      name: coin.name,
      current_price: coin.current_price,
      market_cap: coin.market_cap,
      market_cap_rank: coin.market_cap_rank,
      total_volume: coin.total_volume,
      price_change_percentage_24h: coin.price_change_percentage_24h,
      circulating_supply: coin.circulating_supply,
      total_supply: coin.total_supply,
      max_supply: coin.max_supply
    }
  } catch (error) {
    console.error('CoinGecko market data fetch error:', error)
    return { error: `Failed to fetch market data: ${error}` }
  }
}

async function fetchTrendingCoins(): Promise<any> {
  try {
    const apiKey = process.env.COINGECKO_API_KEY
    const headers = apiKey ? { 'x-cg-demo-api-key': apiKey } : {}

    const response = await fetch(`${COINGECKO_API_BASE}/search/trending`, {
      headers
    })

    if (!response.ok) {
      throw new Error(`CoinGecko API error: ${response.statusText}`)
    }

    const data: { coins: TrendingCoin[] } = await response.json()

    return {
      trending_coins: data.coins.slice(0, 7).map((coin: TrendingCoin) => ({
        id: coin.item.id,
        name: coin.item.name,
        symbol: coin.item.symbol,
        market_cap_rank: coin.item.market_cap_rank,
        price_btc: coin.item.price_btc
      }))
    }
  } catch (error) {
    console.error('CoinGecko trending fetch error:', error)
    return { error: `Failed to fetch trending coins: ${error}` }
  }
}

async function searchCoins(query: string): Promise<any> {
  try {
    const apiKey = process.env.COINGECKO_API_KEY
    const headers = apiKey ? { 'x-cg-demo-api-key': apiKey } : {}

    const response = await fetch(
      `${COINGECKO_API_BASE}/search?query=${encodeURIComponent(query)}`,
      { headers }
    )

    if (!response.ok) {
      throw new Error(`CoinGecko API error: ${response.statusText}`)
    }

    const data: SearchResult = await response.json()

    return {
      results: data.coins.slice(0, 10).map(coin => ({
        id: coin.id,
        name: coin.name,
        symbol: coin.symbol,
        market_cap_rank: coin.market_cap_rank
      }))
    }
  } catch (error) {
    console.error('CoinGecko search error:', error)
    return { error: `Failed to search coins: ${error}` }
  }
}

/**
 * Creates a CoinGecko tool with the appropriate schema for the given model.
 */
export function createCoinGeckoTool(fullModel: string) {
  return tool({
    description:
      'Get cryptocurrency data from CoinGecko including prices, market data, trending coins, and coin information',
    parameters: getCoinGeckoSchemaForModel(fullModel),
    execute: async ({ action, coin_id, vs_currency = 'usd', query }) => {
      console.log(`CoinGecko action: ${action}`)

      switch (action) {
        case 'get_price':
          if (!coin_id) {
            return { error: 'coin_id is required for get_price action' }
          }
          return await fetchCoinPrice(coin_id, vs_currency)

        case 'get_coin_info':
          if (!coin_id) {
            return { error: 'coin_id is required for get_coin_info action' }
          }
          return await fetchCoinInfo(coin_id)

        case 'get_market_data':
          if (!coin_id) {
            return { error: 'coin_id is required for get_market_data action' }
          }
          return await fetchMarketData(coin_id, vs_currency)

        case 'get_trending':
          return await fetchTrendingCoins()

        case 'search_coins':
          if (!query) {
            return { error: 'query is required for search_coins action' }
          }
          return await searchCoins(query)

        default:
          return { error: `Unknown action: ${action}` }
      }
    }
  })
}

// Default export for backward compatibility
export const coinGeckoTool = createCoinGeckoTool('openai:gpt-4o-mini')
