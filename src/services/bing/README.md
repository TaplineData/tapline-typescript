# Bing with the Tapline TypeScript SDK

Use the Bing client to read bing.com: web, image, video, news and shopping results, Copilot answers with their sources, places, products, and flight fares.

[Package guide](../../../README.md) · [Bing API reference](https://tapline.sh/docs?utm_source=typescript_client&utm_medium=referral&utm_campaign=developer_acquisition&utm_content=bing_readme#/bing)

## Get started

[Create a Tapline account](https://tapline.sh/sign-up?utm_source=typescript_client&utm_medium=referral&utm_campaign=developer_acquisition&utm_content=bing_readme) and create an API key on the [API keys page](https://tapline.sh/dashboard?tab=api-keys&utm_source=typescript_client&utm_medium=referral&utm_campaign=developer_acquisition&utm_content=bing_readme).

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

Most methods take a `market`, such as `en-us` (the default), `en-gb` or `de-de`. Bing then answers in that language from a location in that country.

Shopping, trending products, news search, top stories and news sections take only the markets where Bing has that page; each lists them in its `market` type.

| Method | Key inputs | Returns | Credits |
| --- | --- | --- | --- |
| `search` | `query`, `safe_search`, `freshness`, `cursor` | web results with the ads, AI summary, answers and cards Bing shows beside them | 4 |
| `relatedQuestions` | `query`, `safe_search`, `freshness` | the questions people also ask about a search, each with its answer | 8 |
| `articleSections` | `query`, `safe_search`, `freshness` | every section excerpt of the encyclopedia articles a search expands | 10 |
| `searchImages` | `query`, `size`, `color`, `type`, `layout`, `people`, `freshness`, `license`, `cursor` | image results | 5 |
| `visualSearch` | `image_url` | pages and images that match a picture | 4 |
| `searchVideos` | `query`, `duration`, `resolution`, `freshness`, `price`, `source`, `cursor` | video results | 5 |
| `searchShorts` | `query`, `safe_search` | short vertical videos | 2 |
| `searchNews` | `query`, `cursor` | news articles | 5 |
| `newsArticles` | `query`, `limit` | news articles with each one's full text from its publisher | 7 per article read |
| `topStories` | | today's top stories | 2 |
| `newsCategory` | `category` | the latest articles in a news section | 3 |
| `searchShopping` | `query`, `cursor` | products with prices and sellers | 3 |
| `trendingProducts` | | trending products | 2 |
| `product` | `offer_id`, `query` | a product's offers, images, description and price history | 5 |
| `productRatings` | `offer_id`, `query` | a product's ratings, reviews and specifications | 5 |
| `productDescription` | `offer_id`, `query` | a product's full description | 1 |
| `searchPlaces` | `query`, `cursor` | local businesses and places | 2 |
| `place` | `place_id`, `name` | one place's details | 3 |
| `placeReviews` | `place_id`, `name` | the review sites on a place's Reviews tab | 1 |
| `searchHotels` | `query`, `check_in`, `check_out`, `guests`, `cursor` | hotels with their nightly rates for a stay | 1 |
| `suggestions` | `query` | autocomplete suggestions | 1 |
| `dailyImages` | `offset`, `limit` | the homepage images, newest first | 1 |
| `copilot` | `query` | a Copilot answer in markdown with its sources | 9 |
| `flightPlaces` | `query` | routes and airport codes for a city or airport | 1 |
| `flightSearch` | `origin`, `destination`, `departure_date`, `return_date`, `cabin`, passengers | a `search_id` to poll | 5 |
| `flightResults` | `search_id` | itineraries and fare quotes | 5 |

Paged methods and every flight poll cost their credits per call.

## Search the web

```ts
const page = await tapline.bing.search({ query: 'best espresso machine', market: 'en-gb' });
for (const result of page.results) {
  console.log(result.position, result.title, result.url);
}
```

Queries take quotes and `-term`. Bing's phone search doesn't apply `site:`, so web, news, image, video and shorts searches refuse it with an uncharged 422, as web search does `inurl:`.

## Page through results

```ts
let cursor = '';
while (true) {
  const page = await tapline.bing.searchNews({ query: 'openai', cursor });
  for (const article of page.results) console.log(article.title, article.source);
  if (page.pagination.next_cursor === null) break;
  cursor = page.pagination.next_cursor;
}
```

Send the same query and filters with every page. A web search cursor lasts 30 minutes.

## Ask Copilot

```ts
const answer = await tapline.bing.copilot({ query: 'what is the capital of france' });
console.log(answer.markdown);
for (const source of answer.cited_sources) {
  console.log(source.citation_number, source.title, source.url);
}
```

## Read a product

```ts
const shopping = await tapline.bing.searchShopping({ query: 'laptop' });
const offerId = shopping.products[0]?.offer_id;
if (offerId) {
  const product = await tapline.bing.product({ offer_id: offerId, query: 'laptop' });
  for (const offer of product.offers) console.log(offer.seller, offer.price?.amount);
}
```

The product methods need the search the offer came from as `query`. For an offer from `trendingProducts`, pass its `title`.

## Read a place

```ts
const places = await tapline.bing.searchPlaces({ query: 'pizza chicago' });
const first = places.results[0];
if (first?.place_id && first.title) {
  const place = await tapline.bing.place({ place_id: first.place_id, name: first.title });
  console.log(place.address, place.phone, place.open_state);
}
```

`place` and `placeReviews` take the place's `title` as `name` beside its id.

## Search flights

```ts
const daysFromToday = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);
const started = await tapline.bing.flightSearch({
  origin: 'JFK',
  destination: 'LHR',
  departure_date: daysFromToday(45),
  return_date: daysFromToday(52),
});
let results = await tapline.bing.flightResults({ search_id: started.search_id });
while (results.results_are_partial) {
  await new Promise((resolve) => setTimeout(resolve, 12_000));
  results = await tapline.bing.flightResults({ search_id: started.search_id });
}

const offers = new Map(results.offers.map((offer) => [offer.offer_id, offer]));
for (const itinerary of results.legs[0]?.itineraries.slice(0, 5) ?? []) {
  const fare = itinerary.offer_ids.map((id) => offers.get(id)?.price).find(Boolean);
  console.log(itinerary.airlines, itinerary.departure_local_time, fare);
}
```

A `search_id` lasts 30 minutes from its last call. Most searches finish within 30 seconds. A party seats at most 9: adults plus children, with infants on a lap.

## Read the response

- Prices are `{ amount, currency }`. Counts are numbers, with Bing's own text in a `_text` sibling such as `rating_count_text`.
- Ad and merchant links are unwrapped from Bing's click trackers; the tracker itself is in `tracking_url` where Bing sends one.
- Web result `position` continues across cursor pages.
- A flight offer is a fare quote from one fare network (`skyscanner` or `kayak`). Bing gives no booking link and names no agent per offer; `providers` lists the agents each network searched. Itineraries reach their fares through `offer_ids`. A one-way search prices each itinerary in its `one_way_offer`.
- `copilot` returns the answer as `markdown` and as `blocks`. `cited_sources` are the numbered sources the answer shows; `retrieved_sources` is every page Bing's search step read.

## Handle errors and check costs

Failed calls throw the errors described in the [package guide](../../../README.md#handle-errors). Validation errors are not charged: an unknown enum value, a `site:` or `inurl:` operator the route refuses, a market Bing has no such page in, a malformed id or date, more infants than adults, more than 9 adults and children, or a cursor from another search. An unknown or expired `search_id` answers 400 `invalid_cursor` and is not charged. An unknown product or place, an image Bing finds nothing for, a question Copilot leaves unanswered, and a flight search still empty after 2 minutes answer 404 and are charged, as is a flight search Bing rejects (400 `invalid_request`).

The [Bing API reference](https://tapline.sh/docs?utm_source=typescript_client&utm_medium=referral&utm_campaign=developer_acquisition&utm_content=bing_readme#/bing) lists the inputs, response fields, and credit cost for each method.
