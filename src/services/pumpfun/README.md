# Pump.fun with the Tapline TypeScript SDK

Use the Pump.fun client to read pump.fun's coins, trades, holders, wallets, profiles, callouts, fees, leaderboards, competitions, perps, predictions and card packs on Solana, its EVM chains and Hyperliquid.

[Package guide](../../../README.md) · [Pump.fun API reference](https://tapline.sh/docs?utm_source=typescript_client&utm_medium=referral&utm_campaign=developer_acquisition&utm_content=pumpfun_readme#/pumpfun)

## Get started

[Create a Tapline account](https://tapline.sh/sign-up?utm_source=typescript_client&utm_medium=referral&utm_campaign=developer_acquisition&utm_content=pumpfun_readme) and create an API key on the [API keys page](https://tapline.sh/dashboard?tab=api-keys&utm_source=typescript_client&utm_medium=referral&utm_campaign=developer_acquisition&utm_content=pumpfun_readme).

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

Every method is on `tapline.pumpfun`. Methods priced per N items charge that price for each started block of N.

| Area | Methods | Credits |
| --- | --- | --- |
| Coins | `coin`, `coins`, `coinsBatch`, `coinBoard`, `trendingCoins`, `hotCoin`, `liveCoins`, `similarCoins`, `coinSummary`, `coinPools`, `coinRecommendations`, `majorCoins`, `customPairCoins`, `quoteAssets`, `stocks`, `topTokenMints`, `topTokenMintChains`, `inMemoryCoin`, `approvedCreator`, `vanityCheck` | 1 each; `coinsBatch` 1 per 20 `mints`; `coinBoard` 1 per 75 `limit`; `coinSummary`, `coinRecommendations`, `quoteAssets`, `stocks`, `topTokenMintChains` 2; `majorCoins`, `customPairCoins` 3 |
| Coin trading and holders | `topTraderTrades`, `marketActivity`, `marketActivityBatch`, `tokenHolderCount`, `holderStats`, `coinHolderPnl`, `mintPositions`, `coinTopCallouts`, `coinClips`, `clipCounts`, `coinMayhemState`, `mayhemStats` | 1 each; `topTraderTrades` 2; `marketActivityBatch` 1 per 20 `mints` |
| Chain data | `chainCandles`, `chainPriceLine`, `chainTrades`, `chainTopHolders`, `coinFeeEvents`, `poolStats`, `tokenMetadataBatch`, `solPrice`, `globalParams` | 1 each; `tokenMetadataBatch` 1 per 20 `addresses` |
| Boards and feeds | `moversBoard`, `trendingBoard`, `homeFeed`, `newCalloutsFeed`, `newCalloutsCount`, `videoFeed`, `topClips`, `clipsBatch` | 1 each; `moversBoard`, `trendingBoard` 1 per 80 `limit`; `homeFeed` 3; `clipsBatch` 1 per 20 `clips` |
| Search | `searchCoins`, `searchRecentCoins`, `searchQuoteFacets`, `searchUsers`, `searchGroups`, `resolveIdentifiers`, `usernameExists` | 1 each; `searchRecentCoins`, `searchGroups` 2 |
| Calls | `exploreCalls`, `exploreCallsStats` | 2 |
| Perps | `perps`, `perpsNews`, `perpPriceLevels` | `perps` 1 per 75 `limit`; `perpsNews` 2 per 100 `limit`; `perpPriceLevels` 2 |
| Predictions | `predictions`, `predictionTopics`, `predictionEvent` | 2 each; `predictions` 2 per 75 `limit` |
| Callouts | `callout`, `calloutLikers`, `calloutQuotes`, `calloutReplies`, `calloutReposters`, `calloutTailers`, `replyThread`, `replyLikers`, `replyReposters` | 1 each; `calloutTailers` 2 |
| Users | `users`, `user`, `usersBatch`, `userOverview`, `userActivity`, `userBadges`, `profilePin`, `userAchievements`, `banStatus`, `userCreatedCoins`, `userCallouts`, `userCalloutReplies`, `userCoinCallout`, `calloutStats`, `calloutLeaderboardStats`, `userReposts`, `userTrades`, `userPositions`, `userPortfolio`, `portfolioSummary`, `portfolioValueChart`, `perpOrders`, `perpTrades`, `followers`, `followersCount`, `searchFollowers`, `following`, `followingCount`, `searchFollowing`, `topProfiles`, `verifiedProfiles` | 1 each; `usersBatch` 1 per 20 `addresses`; `userActivity`, `profilePin`, `userCallouts` 2; `userBadges` 2 per 20 `ids`; `userTrades` 1 per 150 `limit`; `userPositions` 1 per 20 `mints`; `followers`, `following` 1 per 100 `limit`; `verifiedProfiles` 1 per 20 `ids` |
| Wallets | `walletOverview`, `walletBalances`, `walletBalanceSummary`, `walletBalancesBatch`, `walletTrades`, `walletTransactions`, `walletPnlBatch`, `walletTokenPnl`, `walletReplay`, `walletScreening`, `walletCards` | 1 each; `walletOverview` 1 per 20 `wallets`; `walletBalances` 1 per 150 `size`; `walletBalancesBatch` 2 per 20 `wallets`; `walletPnlBatch` 1 per 20 `mints`; `walletReplay`, `walletCards` 2 |
| Fees and revenue | `creatorFees`, `creatorFeesTotal`, `creatorUnsweptFees`, `shareholderFees`, `shareholderFeeSeries`, `feeSharingTotals`, `holderRewards`, `referralFees`, `swapFeeRates`, `pumpTokenRevenue` | 2 each; `creatorFees`, `creatorFeesTotal`, `shareholderFees`, `feeSharingTotals` 1; `holderRewards` 8 per 250 `limit` |
| Leaderboards and groups | `pnlLeaderboard`, `pnlLeaderboardPositions`, `payoutsLeaderboard`, `groupPnlLeaderboard`, `groupMembers`, `groupMembersPnl`, `followSuggestions`, `onboardingSuggestions` | 1 each; `pnlLeaderboard`, `groupPnlLeaderboard` 2 |
| Competitions and mayhem | `competitions`, `competition`, `competitionHighlights`, `competitionEntry`, `competitionEntryHighlights`, `competitionEntryPositions`, `mayhemOverview`, `mayhemCoins`, `mayhemTopCoins`, `mayhemTopTraders`, `mayhemCoinTopTraders` | 1 each; `competitionEntryPositions` 2 per 100 `page_size` |
| Bounties | `bountyTasks`, `bountySubmissions`, `bountySubmissionCount`, `bountyFeedRecent`, `bountyFeedTrending`, `bountyRecentPayouts`, `bountyStats`, `bountyTopCoins`, `bountyTopEarners`, `bountyTopSpenders` | 1 each; `bountyFeedRecent` 1 per 40 `limit`; `bountyFeedTrending` 2 |
| Livestreams | `livestream`, `livestreamHistory`, `playlistMap` | 1 each; `playlistMap` 1 per 20 `mints` |
| Cards and packs | `cardListings`, `packs`, `packMachines` | 2 |
| Achievements | `achievementCatalog` | 1 |

## Read a coin and its summary

```ts
const mint = 'GYZ3toP3xAc7xgHfnGBc419ksvtX1w8oP6Tc2bVupump';
const coin = await tapline.pumpfun.coin({ mint });
const { summary } = await tapline.pumpfun.coinSummary({ mint });
console.log(coin.name, coin.usd_market_cap, summary?.text);
```

## Page through top-trader trades

```ts
let cursor: string | null | undefined;
do {
  const page = await tapline.pumpfun.topTraderTrades({ mint, limit: 100, cursor });
  for (const trade of page.trades) {
    console.log(trade.walletAddress, trade.isBuy, trade.amountUsd);
  }
  cursor = page.page?.nextCursor;
} while (cursor);
```

Pass `chain: 'hypercore'` and a perp name such as `'BTC'` to read Hyperliquid perp trades.

## Read the response

- Paged methods take the `cursor`, `nextCursor` or `next` value from the previous page. A malformed cursor fails with 422 and is not charged.
- pump.fun leaves out fields it has no value for, so read optional fields as optional.
- The API retired coin narratives, the raw coin batch and the trade batch; they answer 410 and are not in this client.

## Handle errors and check costs

Failed calls throw the errors described in the [package guide](../../../README.md#handle-errors). Validation errors are not charged.

The [Pump.fun API reference](https://tapline.sh/docs?utm_source=typescript_client&utm_medium=referral&utm_campaign=developer_acquisition&utm_content=pumpfun_readme#/pumpfun) lists the inputs, response fields, and credit cost for each method.
