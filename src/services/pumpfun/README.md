# Pump.fun with the Tapline TypeScript SDK

Use the Pump.fun client to read pump.fun coins, trades, wallets, profiles, fees, competitions, perps and predictions.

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

Every method is on `tapline.pumpfun`. Each method's docstring and the API reference give its cost. A per-N price charges each started block of N returned results, at least one block.

| Area | Methods |
| --- | --- |
| Coins | `coin`, `coins`, `coinsBatch`, `coinBoard`, `trendingCoins`, `liveCoins`, `similarCoins`, `coinSummary`, `coinPools`, `coinRecommendations`, `majorCoins`, `customPairCoins`, `quoteAssets`, `stocks`, `topTokenMints`, `topTokenMintChains`, `inMemoryCoin`, `approvedCreator`, `vanityCheck` |
| Coin trading and holders | `topTraderTrades`, `marketActivity`, `marketActivityBatch`, `tokenHolderCount`, `holderStats`, `coinHolderPnl`, `mintPositions`, `coinTopCallouts`, `coinClips`, `clipCounts`, `coinMayhemState`, `mayhemStats` |
| Chain data | `chainCandles`, `chainPriceLine`, `chainTrades`, `chainTopHolders`, `coinFeeEvents`, `poolStats`, `solPrice`, `globalParams` |
| Boards and feeds | `moversBoard`, `trendingBoard`, `homeFeed`, `newCalloutsFeed`, `newCalloutsCount`, `videoFeed`, `topClips`, `clipsBatch` |
| Search | `searchCoins`, `searchRecentCoins`, `searchQuoteFacets`, `searchUsers`, `searchGroups`, `resolveIdentifiers`, `usernameExists` |
| Calls | `exploreCalls`, `exploreCallsStats` |
| Perps | `perps`, `perpsNews`, `perpPriceLevels` |
| Predictions | `predictions`, `predictionTopics`, `predictionEvent` |
| Callouts | `callout`, `calloutLikers`, `calloutQuotes`, `calloutReplies`, `calloutReposters`, `calloutTailers`, `replyThread`, `replyLikers`, `replyReposters` |
| Users | `users`, `user`, `usersBatch`, `userOverview`, `userActivity`, `userBadges`, `profilePin`, `userAchievements`, `banStatus`, `userCreatedCoins`, `userCallouts`, `userCalloutReplies`, `userCoinCallout`, `calloutStats`, `userReposts`, `userTrades`, `userPositions`, `userPortfolio`, `portfolioSummary`, `portfolioValueChart`, `perpOrders`, `perpTrades`, `followers`, `followersCount`, `searchFollowers`, `following`, `followingCount`, `searchFollowing`, `topProfiles`, `verifiedProfiles` |
| Wallets | `walletOverview`, `walletBalances`, `walletBalanceSummary`, `walletBalancesBatch`, `walletTrades`, `walletTransactions`, `walletPnlBatch`, `walletTokenPnl`, `walletReplay`, `walletScreening`, `walletCards` |
| Fees and revenue | `creatorFees`, `creatorUnsweptFees`, `shareholderFees`, `shareholderFeeSeries`, `holderRewards`, `referralFees`, `swapFeeRates`, `pumpTokenRevenue` |
| Leaderboards and groups | `pnlLeaderboard`, `pnlLeaderboardPositions`, `payoutsLeaderboard`, `groupPnlLeaderboard`, `groupMembers`, `groupMembersPnl`, `followSuggestions` |
| Competitions and mayhem | `competitions`, `competition`, `competitionHighlights`, `competitionEntry`, `competitionEntryHighlights`, `competitionEntryPositions`, `mayhemOverview`, `mayhemCoins`, `mayhemTopCoins`, `mayhemTopTraders`, `mayhemCoinTopTraders` |
| Bounties | `bountyTasks`, `bountySubmissions`, `bountySubmissionCount`, `bountyFeedRecent`, `bountyFeedTrending`, `bountyRecentPayouts`, `bountyStats`, `bountyTopCoins`, `bountyTopEarners`, `bountyTopSpenders` |
| Livestreams | `livestream`, `livestreamHistory`, `playlistMap` |
| Cards and packs | `cardListings`, `packs`, `packMachines` |
| Achievements | `achievementCatalog` |

Deprecated: `creatorFeesTotal` (use `creatorFees`), `feeSharingTotals` (use `shareholderFees`).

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

- Each method's docstring says how it pages.
- pump.fun leaves out fields it has no value for, so read optional fields as optional.
- The API retired `coinNarratives` (use `coinSummary`), `coinsRawBatch` (use `coinsBatch`), `tradesBatch` (use `chainTrades` with `wallets`), `tokenMetadataBatch` (use `coinsBatch` with `chain`), `hotCoin` (use `trendingBoard`: entries with `ih` true are hot), `onboardingSuggestions` (use `followSuggestions`) and `calloutLeaderboardStats` (use `calloutStats`). They answer 410 and are not in this client.

## Handle errors and check costs

Failed calls throw the errors described in the [package guide](../../../README.md#handle-errors). Validation errors are not charged.

The [Pump.fun API reference](https://tapline.sh/docs?utm_source=typescript_client&utm_medium=referral&utm_campaign=developer_acquisition&utm_content=pumpfun_readme#/pumpfun) lists the inputs, response fields, and credit cost for each method.
