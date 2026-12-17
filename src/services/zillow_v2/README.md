# Zillow v2 with the Tapline TypeScript SDK

Use the Zillow v2 client (`zillowV2`) to read US homes for sale, for rent and recently sold on Zillow, with their price and tax records, agents, schools, value history and comparables.

[Package guide](../../../README.md) · [Zillow API reference](https://tapline.sh/docs?utm_source=typescript_client&utm_medium=referral&utm_campaign=developer_acquisition&utm_content=zillow_v2_readme#/zillow)

## Get started

[Create a Tapline account](https://tapline.sh/sign-up?utm_source=typescript_client&utm_medium=referral&utm_campaign=developer_acquisition&utm_content=zillow_v2_readme) and create an API key on the [API keys page](https://tapline.sh/dashboard?tab=api-keys&utm_source=typescript_client&utm_medium=referral&utm_campaign=developer_acquisition&utm_content=zillow_v2_readme).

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

The property methods take `zpid`, Zillow's property id. It is the number before `_zpid` in a home's Zillow URL.

**Homes**

| Method | Key inputs | Credits | Returns |
| --- | --- | --- | --- |
| `searchHomes` | `location` or `region_id`, `status`, `sort`, the filters, `cursor` | 3 | up to 41 homes per page with price, facts, address, photos and broker, plus the region searched |
| `searchHomesByBounds` | `north`, `south`, `east`, `west`, the `searchHomes` filters, `cursor` | 3 | a page of the homes inside a map box |
| `searchHomesByPolygon` | `polygon`, the `searchHomes` filters, `cursor` | 3 | a page of the homes inside a polygon you draw |
| `searchHomesByRadius` | `latitude`, `longitude`, `radius_miles`, the filters, `cursor` | 3 | a page of the homes inside a circle, with each home's distance |
| `searchHomesInBulk` | `location`, `region_id` or a map box, the filters, `limit` | 2 to 5 | up to about 500 homes as light map pins |
| `searchHomesByMls` | `mls_id`, `status`, `home_types` | 3 | the homes that match an MLS number anywhere in the US |
| `searchHomesByUrl` | `url`, `cursor` | 3 | one page of a Zillow search page URL |
| `searchHomesByPrompt` | `prompt`, `latitude`, `longitude`, `cursor` | 3 | a page of homes for a plain-language search |
| `parseSearchPrompt` | `prompt`, `latitude`, `longitude` | 3 | the place and search filters read from a plain-language search |
| `listMapHomes` | `zip` or a map box or point, `status` | 3 | the off-market or listed homes drawn on a small map area |
| `listFeedHomes` | `status`, `since`, `limit`, `cursor` | 2 | the homes that changed in one listing status since a time, newest first, from Zillow's daily status sitemap |

**Properties**

| Method | Key inputs | Credits | Returns |
| --- | --- | --- | --- |
| `getProperty` | `zpid` | 3 | one home: status, price, Zestimates, facts and features, photos, listing agent and Zillow's home insights |
| `getPropertyByAddress` | `address` | 3 | one home by street address, in the `getProperty` shape |
| `getPropertyByUrl` | `url` | 3 | one home by its Zillow URL, in the `getProperty` shape |
| `listPropertiesByZpids` | `zpids` (up to 25) | 3 | up to 25 homes in the `getProperty` shape, in the order sent |
| `getPropertyRecords` | `zpid` | 2 | the home's price history with agents, last sale, tax history, listing and buyer attribution, schools and nearby homes |
| `getPropertyHistory` | `zpid`, `metric`, `period` | 2 | one series: Zestimate, rent Zestimate, value change, listing price, tax paid or assessed value |
| `listComparables` | `zpid` | 2 | the comparable homes behind the Zestimate |
| `listSimilarHomes` | `zpid`, `status` | 2 | the homes for sale or rent shown as similar |
| `listNearbyHomes` | `zpid`, `limit` | 2 | the nearest homes, of any status |
| `getPropertyPayment` | `zpid`, `down_payment`, `credit_score` | 2 | the estimated monthly payment |
| `getPropertyScores` | `zpid` | 2 | Walk Score, Transit Score and Bike Score |
| `getRentEstimate` | `street`, `city`, `state`, `zip`, `bedrooms` | 3 | the estimated monthly rent with comparable rentals nearby |
| `estimateHomeValueAtPoint` | `latitude`, `longitude` | 3 | the value and rent estimates of the home nearest a point, with its distance and the other homes within 55 m |
| `searchLocations` | `query`, `type`, `limit` | 1 | regions and addresses matching partly typed text, with region ids and zpids |
| `matchAddresses` | `addresses` (up to 50) | 2 | one zpid match per address, in input order |

**Buildings**

| Method | Key inputs | Credits | Returns |
| --- | --- | --- | --- |
| `getBuilding` | `lot_id` | 2 | one apartment building or community with its units |
| `findBuildingsByAddress` | `address` | 2 | the apartment buildings and communities at an address, with their `lot_id` |
| `listSimilarBuildings` | `lot_id` | 2 | the rental buildings shown as similar |

**Agents and lenders**

| Method | Key inputs | Credits | Returns |
| --- | --- | --- | --- |
| `searchAgents` | `location`, `name`, the agent filters, `cursor` | 2 | 15 agents per page |
| `getAgent` | `screen_name` | 2 | an agent's profile |
| `listAgentListings` | `encoded_zuid`, `status`, `cursor` | 2 | an agent's homes for sale, for rent or sold |
| `listAgentReviews` | `encoded_zuid`, `sort`, `service`, `cursor` | 2 | the reviews of any real estate professional |
| `searchLenders` | `location`, `lender_name`, `sort`, `cursor` | 3 | 20 mortgage lenders per page |
| `getLender` | `screen_name` | 3 | a lender's profile |
| `listLenderReviews` | `lender_id`, `cursor` | 3 | a lender's reviews, newest first |

**Markets and rates**

| Method | Key inputs | Credits | Returns |
| --- | --- | --- | --- |
| `getHomeValues` | `location` or `region_id` | 3 | a region's home value index, rent index and market stats |
| `getHomeValueHistory` | `location` or `region_id`, `home_type` | 3 | a region's monthly home value index history |
| `getRentalMarket` | `location`, `bedrooms`, `property_types` | 3 | rent trends for a city, ZIP code or state |
| `getMortgageRates` | `programs`, `state`, `credit_score`, `days` | 3 | current mortgage rates, or their history, per loan program |
| `getRegionBoundary` | `region_id` | 3 | a state's, county's, city's, ZIP code's or neighborhood's boundary as a GeoJSON MultiPolygon |

Methods that take a `cursor` cost their credits per page. `matchAddresses` costs 2 credits per address. `searchHomesInBulk` costs 1 credit plus 1 per 128 homes returned: 2 up to 128 homes, 3 up to 256, 4 up to 384 and 5 up to 512. Pass `limit` to cap the homes and the cost. An empty answer is free.

## Search homes and page through them

```ts
let cursor = '';
do {
  const page = await tapline.zillowV2.searchHomes({
    location: 'Austin, TX',
    status: 'for_sale',
    min_beds: 3,
    max_price: 600000,
    cursor,
  });
  for (const listing of page.items) {
    console.log(listing.zpid, listing.formatted_price, listing.address?.display, listing.bedrooms);
  }
  cursor = page.pagination.next_cursor ?? '';
} while (cursor);
```

Send the same location and filters with every cursor. Zillow serves 20 pages of 41 homes at most. `pagination.completion` is `depth_limit` on page 20 and `exhausted` on a true last page, so narrow the filters when `total_results` is above 820.

`location` takes what you would type into Zillow, such as `Austin, TX`, `94110` or `Brooklyn`, and `region` in the answer says which region Zillow matched. To search one exact region, pass a `searchLocations` region's `region_id` and `region_type`.

## Read a property

```ts
const home = await tapline.zillowV2.getProperty({ zpid: 15067360 });
console.log(home.home_status, home.price, home.zestimate, home.rent_zestimate);
console.log(home.address?.street_address, home.bedrooms, home.bathrooms, home.living_area_sqft);
console.log(home.attribution_info?.agent_name, home.attribution_info?.broker_name);
```

Every `zpid` in a response is a string, so pass a search result's as `Number(listing.zpid)`.

## Read its price and tax records

```ts
const records = await tapline.zillowV2.getPropertyRecords({ zpid: 15067360 });
console.log(records.last_sold_price, records.sold_at);
for (const event of records.price_history ?? []) {
  console.log(event.date, event.event, event.price, event.seller_agent?.name, event.buyer_agent?.name);
}
for (const tax of records.tax_history ?? []) console.log(tax.date, tax.tax_paid, tax.value);
for (const school of records.schools ?? []) console.log(school.name, school.level, school.rating, school.is_assigned);
```

## Read the response

- Every field name is snake_case, such as `formatted_price`, `home_status` and `living_area_sqft`.
- In search results, `price` is a number and `formatted_price` Zillow's text for it. `is_price_disclosed` is false when the listing asks you to request the price.
- Rental buildings in search have `is_building` set, a coordinate key in `zpid` instead of a property id, and their rents by bedroom count in `units`.
- Dates and times are ISO 8601 strings: `sold_at`, `price_history[].date`, `tax_history[].date` and the `date` of history points. A tax entry's `date` is the start of its tax year.
- In states that keep sale prices private, such as Texas, a sold home's search `price`, its `Sold` events and `last_sold_price` are null.
- `getProperty` returns the price history Zillow's page carries, which is empty for many homes. `getPropertyRecords` returns every event with its buyer's and seller's agent.
- `schools` lists each school once. `is_assigned` marks the ones the home is zoned for, and `reso_facts` holds the MLS's school assignment (`elementary_school`, `middle_or_junior_school`, `high_school`) when the listing names one.
- `getPropertyHistory` with `metric: 'tax_assessment'` returns two series, `Land` and `Structure`.
- `node_id` is Zillow's GraphQL id for the property, not a zpid.

## Handle errors and check costs

Failed calls throw the errors described in the [package guide](../../../README.md#handle-errors), including 401 `unauthenticated`, 402 `insufficient_credits`, 403 `forbidden`, 429 `rate_limited` and 500 `internal_error`. Validation errors answer 422 `invalid_request` and are not charged: a `zpid` that is not a Zillow property id, an unknown enum value, a minimum above its maximum, or a `limit` above 12 on `searchLocations`. A cursor this API did not issue, or one past the last page, answers 400 `invalid_cursor` and is not charged. A zpid Zillow has no home for answers 404 `not_found` and is not charged; `getPropertyHistory` and `listComparables` answer some unknown zpids with an empty `series` or `items` instead. On `searchHomes`, a `location` Zillow cannot match to a region, or matches only to a custom area such as `Bay Area`, answers 404 and is not charged. When Zillow blocks every proxy attempt, is down or answers a page without its data, the call answers 503 (`upstream_blocked`, `upstream_unavailable` or `upstream_response_invalid`) and is not charged; retry it.

The [Zillow API reference](https://tapline.sh/docs?utm_source=typescript_client&utm_medium=referral&utm_campaign=developer_acquisition&utm_content=zillow_v2_readme#/zillow) lists the inputs, response fields, and credit cost for each method.
