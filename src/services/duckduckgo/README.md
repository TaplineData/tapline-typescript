# DuckDuckGo with the Tapline TypeScript SDK

Use the DuckDuckGo client to read duckduckgo.com: web, image, video, news, shopping and place search, instant and AI answers, Hacker News search, and the weather, currency, crypto, stock and translation lookups DuckDuckGo shows beside its results.

[Package guide](../../../README.md) · [DuckDuckGo API reference](https://tapline.sh/docs?utm_source=typescript_client&utm_medium=referral&utm_campaign=developer_acquisition&utm_content=duckduckgo_readme#/duckduckgo)

## Get started

[Create a Tapline account](https://tapline.sh/sign-up?utm_source=typescript_client&utm_medium=referral&utm_campaign=developer_acquisition&utm_content=duckduckgo_readme) and create an API key on the [API keys page](https://tapline.sh/dashboard?tab=api-keys&utm_source=typescript_client&utm_medium=referral&utm_campaign=developer_acquisition&utm_content=duckduckgo_readme).

Install the package and save your key in `TAPLINE_API_KEY`:

```sh
npm install @tapline/client
export TAPLINE_API_KEY="your-api-key"
```

```ts
import { TaplineClient } from '@tapline/client';

const tapline = new TaplineClient({
  apiKey: process.env.TAPLINE_API_KEY,
});
```

If you omit `apiKey`, the client reads `TAPLINE_API_KEY` in Node.js. Keep the key on your server. Do not put it in browser code.

## What you can do

Paged methods cost their credits per page.

### Search

| Method | What it does | Inputs | Credits |
| --- | --- | --- | --- |
| `search` | Search the web | `query`, optional `region`, `safe_search`, `freshness`, `date_from`, `date_to`, `cursor` | 2 |
| `searchWithPlaces` | Search the web and list the local places around a point, in one call | `query`, `latitude`, `longitude`, optional `region`, `safe_search`, `freshness`, `date_from`, `date_to` | 3 |
| `searchImages` | Search images, up to 100 per page | `query`, optional `region`, `safe_search`, `freshness`, `size`, `color`, `type`, `layout`, `license`, `cursor` | 2 |
| `searchVideos` | Search videos, up to 60 per page | `query`, optional `region`, `safe_search`, `freshness`, `duration`, `cursor` | 1 |
| `searchNews` | Search news articles, up to 30 per page | `query`, optional `region`, `safe_search`, `freshness`, `source`, `cursor` | 1 |
| `newsArticles` | Search news and read each article's full text from its publisher | `query`, optional `region`, `safe_search`, `freshness`, `source`, `limit` | 3 per article read |
| `searchShopping` | Search products on sale | `query`, optional `cursor` | 2 |
| `listProductOffers` | List the merchants offering a product from a shopping search | `offers_id` | 1 |
| `searchPlaces` | Search places and businesses around a point or inside a map box | `query`, optional `latitude`, `longitude`, `bbox_top_left`, `bbox_bottom_right`, `strict_bbox` | 1 |
| `listSuggestions` | Suggest search completions for partial text | `query`, optional `region` | 1 |
| `getInstantAnswer` | Look up the instant answer for a query | `query`, optional `skip_disambiguation` | 1 |
| `getAiAnswer` | Get the AI-written answer to a question | `query` | 1 |
| `searchHackerNews` | Search Hacker News stories | `query` | 1 |

### Weather, money and translation

| Method | What it does | Inputs | Credits |
| --- | --- | --- | --- |
| `getWeather` | Get the weather and forecast for a place or a point | optional `place`, `latitude`, `longitude` | 3 |
| `convertCurrency` | Convert an amount between two currencies at the mid-market rate | `from`, `to`, optional `amount` | 1 |
| `convertCrypto` | Convert an amount of a cryptocurrency into another coin or currency | `from`, optional `to`, `amount` | 1 |
| `getStockQuote` | Get a stock's latest price and day range | `symbol` | 1 |
| `getStockIntraday` | Get a stock's minute-by-minute prices for the latest session | `symbol` | 1 |
| `getStockFundamentals` | Get a stock's market cap and average daily volume | `symbol` | 1 |
| `translate` | Translate text into another language, detecting the source language when `from` is omitted | `text`, `to`, optional `from` | 1 |

## Search the web and page through results

```ts
const filters = { query: 'breaking bad', region: 'uk-en', freshness: 'past_month' } as const;
let page = await tapline.duckduckgo.search(filters);
for (const result of page.results) console.log(result.position, result.title, result.url, result.domain);

while (page.pagination.next_cursor) {
  page = await tapline.duckduckgo.search({ ...filters, cursor: page.pagination.next_cursor });
  console.log(page.results.length);
}
```

Send the same query and filters with every page. A cursor is bound to the query it came from, and one sent with another query answers an uncharged 400 `invalid_cursor`. `pagination.completion` is `exhausted` on the last page.

Web search takes `-term` to exclude a word. DuckDuckGo answers quoted phrases and operators such as `site:`, `intitle:` and `filetype:` with a challenge, so the API refuses them with an uncharged 422 before calling DuckDuckGo.

Images page by 100, videos by 60 and news by 30, up to an offset of 1,000. The last page before that cap ends with `pagination.completion` set to `depth_limit`.

## Search news

```ts
const news = await tapline.duckduckgo.searchNews({ query: 'tesla', source: 'you', freshness: 'past_week' });
for (const article of news.results) console.log(article.title, article.source, article.published_at);

const read = await tapline.duckduckgo.newsArticles({ query: 'tesla', limit: 3 });
for (const article of read.results) console.log(article.title, article.text);
```

`freshness` works only with `source: 'you'`. DuckDuckGo's default Bing news source returns no articles for any freshness, so the API answers that combination with an uncharged 422.

`newsArticles` reads up to 5 of the top results in full and charges only the articles whose text it read.

## Find places

```ts
const places = await tapline.duckduckgo.searchPlaces({ query: 'coffee shops', latitude: 40.7128, longitude: -74.006 });
for (const place of places.results) console.log(place.name, place.address, place.rating);

const boxed = await tapline.duckduckgo.searchPlaces({
  query: 'coffee shops',
  bbox_top_left: '40.80,-74.02',
  bbox_bottom_right: '40.70,-73.93',
  strict_bbox: true,
});
```

`searchPlaces` needs a point (`latitude` and `longitude`) or a box (`bbox_top_left` and `bbox_bottom_right`, each `latitude,longitude`). DuckDuckGo ignores a place named in the query and searches around the caller's IP, so a call with neither answers an uncharged 422.

## Shop

```ts
const shop = await tapline.duckduckgo.searchShopping({ query: 'running shoes' });
for (const product of shop.results) {
  console.log(product.title, product.price?.text, product.merchant, product.url);
}

const offersId = shop.results[0]?.offers_id;
if (offersId) {
  const offers = await tapline.duckduckgo.listProductOffers({ offers_id: offersId });
  for (const offer of offers.offers) console.log(offer.merchant, offer.price?.text, offer.url);
}

const brand = shop.filters[0]?.options[0];
if (brand) {
  const filtered = await tapline.duckduckgo.searchShopping({ query: 'running shoes', cursor: brand.cursor });
}
```

Each filter option and sort option carries a `cursor` that applies it; pass it back with the same `query`. `pagination.page` counts pages and `estimated_total_pages` is DuckDuckGo's own estimate. Shopping queries are at most 100 characters.

## Look things up

```ts
const weather = await tapline.duckduckgo.getWeather({ place: 'paris, france' });
console.log(weather.location, weather.currentWeather.temperature);

const rate = await tapline.duckduckgo.convertCurrency({ from: 'GBP', to: 'JPY', amount: 250 });
console.log(rate.to[0]?.quotecurrency, rate.to[0]?.mid);

const quote = await tapline.duckduckgo.getStockQuote({ symbol: 'AAPL' });
console.log(quote.companyName, quote.latestPrice, quote.changePercent);
```

- `getWeather` takes a `place` or a `latitude` and `longitude`, not both. The forecast comes from Apple WeatherKit in metric units (`currentWeather.metadata.units` is `m`). A place DuckDuckGo geocodes to somewhere unrelated answers 404; send coordinates instead.
- On `convertCurrency`, `to[].mid` is the converted amount, not the rate. On `convertCrypto`, `quotes[].price` is the price of the whole `amount`.

## Read the response

- Fields are snake_case, except on weather and stock answers, which keep DuckDuckGo's own names such as `currentWeather` and `latestPrice`.
- On web search, `results` holds the organic results in order. The ads, news, images, videos, products, knowledge panel and AI answer DuckDuckGo shows beside them have their own fields, and `result_order` lists the blocks in DuckDuckGo's order.
- An ad's or product's `url` is the page it opens, and `tracking_url` is DuckDuckGo's redirect.
- Fields DuckDuckGo left empty in every answer we captured are typed as optional strings and kept.

## Handle errors and check costs

Failed calls raise the errors described in the [package guide](../../../README.md#handle-errors). Validation errors are not charged. They cover malformed inputs, refused operators and filter combinations, and cursors this API did not issue. A lookup with no answer (an unknown stock symbol, a question with no answer) answers 404 `not_found` and is charged. A translation DuckDuckGo rejects (`translate`) answers 400 `invalid_request` and is charged. A lookup DuckDuckGo has retired answers 410 `endpoint_retired` and upstream failures answer 503; neither is charged.

The [DuckDuckGo API reference](https://tapline.sh/docs?utm_source=typescript_client&utm_medium=referral&utm_campaign=developer_acquisition&utm_content=duckduckgo_readme#/duckduckgo) lists the inputs, response fields, and credit cost for each method.
