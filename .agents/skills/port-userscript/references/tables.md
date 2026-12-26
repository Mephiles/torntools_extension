# Tables

These are the fixed mappings the porting analysis needs. They mirror the extension's pages and connections; if `script-manager.ts` gains a page or
`api-fetcher.ts` gains an external platform alias, extend this file too.

## Page matches

`PAGE_MATCHES` maps the page names from `script-manager.ts` (`getPage()`) to userscript `@match` patterns:

| Page                        | Matches                                                      |
| --------------------------- | ------------------------------------------------------------ |
| `abroad-people`             | `https://*.torn.com/index.php?page=people*`                  |
| `attack`                    | `https://*.torn.com/page.php?sid=attack*`                    |
| `attacklog`                 | `https://*.torn.com/page.php?sid=attacklog*`                 |
| `auction`                   | `https://*.torn.com/amarket.php*`                            |
| `bank`                      | `https://*.torn.com/bank.php*`                               |
| `bazaar`                    | `https://*.torn.com/bazaar.php*`                             |
| `bigalgunshop`              | `https://*.torn.com/bigalgunshop.php*`                       |
| `blackjack`                 | `https://*.torn.com/page.php?sid=blackjack*`                 |
| `blackjackstatistics`       | `https://*.torn.com/page.php?sid=blackjackstatistics*`       |
| `bookie`                    | `https://*.torn.com/page.php?sid=bookie*`                    |
| `bounties`                  | `https://*.torn.com/bounties.php*`                           |
| `casino`                    | `https://*.torn.com/page.php?sid=casino*`                    |
| `chainreport`               | `https://*.torn.com/war.php?step=chainreport*`               |
| `city`                      | `https://*.torn.com/city.php*`                               |
| `companies`                 | `https://*.torn.com/companies.php*`                          |
| `crapsstats`                | `https://*.torn.com/page.php?sid=crapsstats*`                |
| `crimes-v1`                 | `https://*.torn.com/crimes.php*`                             |
| `crimes-v2`                 | `https://*.torn.com/page.php?sid=crimes*`                    |
| `displaycase`               | `https://*.torn.com/displaycase.php*`                        |
| `education`                 | `https://*.torn.com/page.php?sid=education*`                 |
| `elimination`               | `https://*.torn.com/page.php?sid=elimination*`               |
| `enemies`                   | `https://*.torn.com/page.php?sid=list&type=enemies*`         |
| `events`                    | `https://*.torn.com/events.php*`                             |
| `factions`                  | `https://*.torn.com/factions.php*`                           |
| `forums`                    | `https://*.torn.com/forums.php*`                             |
| `friends`                   | `https://*.torn.com/page.php?sid=list&type=friends*`         |
| `gym`                       | `https://*.torn.com/gym.php*`                                |
| `highlow`                   | `https://*.torn.com/page.php?sid=highlow*`                   |
| `highlowstats`              | `https://*.torn.com/page.php?sid=highlowstats*`              |
| `hof`                       | `https://*.torn.com/page.php?sid=halloffame*`                |
| `holdemstats`               | `https://*.torn.com/page.php?sid=holdemstats*`               |
| `home`                      | `https://*.torn.com/index.php*`                              |
| `hospital`                  | `https://*.torn.com/hospitalview.php*`                       |
| `hunting`                   | `https://*.torn.com/index.php?page=hunting*`                 |
| `item`                      | `https://*.torn.com/item.php*`                               |
| `itemmarket`                | `https://*.torn.com/page.php?sid=ItemMarket*`                |
| `itemuseparcel`             | `https://*.torn.com/itemuseparcel.php*`                      |
| `jail`                      | `https://*.torn.com/jailview.php*`                           |
| `joblist`                   | `https://*.torn.com/joblist.php*`                            |
| `kenostatistics`            | `https://*.torn.com/page.php?sid=kenostatistics*`            |
| `lottery`                   | `https://*.torn.com/page.php?sid=lottery*`                   |
| `messages`                  | `https://*.torn.com/messages.php*`                           |
| `missions`                  | `https://*.torn.com/page.php?sid=missions*`                  |
| `museum`                    | `https://*.torn.com/museum.php*`                             |
| `pawnshop`                  | `https://*.torn.com/shops.php?step=pawnshop*`                |
| `personalstats`             | `https://*.torn.com/personalstats.php*`                      |
| `poker`                     | `https://*.torn.com/page.php?sid=holdem*`                    |
| `poker-fullscreen`          | `https://*.torn.com/page.php?sid=holdemfull*`                |
| `points-market`             | `https://*.torn.com/pmarket.php*`                            |
| `preferences`               | `https://*.torn.com/preferences.php*`                        |
| `profiles`                  | `https://*.torn.com/profiles.php*`                           |
| `properties`                | `https://*.torn.com/properties.php*`                         |
| `racing`                    | `https://*.torn.com/page.php?sid=racing*`                    |
| `raidreport`                | `https://*.torn.com/war.php?step=raidreport*`                |
| `rankreport`                | `https://*.torn.com/war.php?step=rankreport*`                |
| `rehab`                     | `https://*.torn.com/index.php?page=rehab*`                   |
| `roulettestatistics`        | `https://*.torn.com/page.php?sid=roulettestatistics*`        |
| `russianroulettestatistics` | `https://*.torn.com/page.php?sid=russianroulettestatistics*` |
| `shops`                     | `https://*.torn.com/shops.php*`                              |
| `slotsstats`                | `https://*.torn.com/page.php?sid=slotsstats*`                |
| `stocks`                    | `https://*.torn.com/page.php?sid=stocks*`                    |
| `targets`                   | `https://*.torn.com/page.php?sid=list&type=targets*`         |
| `trade`                     | `https://*.torn.com/trade.php*`                              |
| `travel`                    | `https://*.torn.com/page.php?sid=travel*`                    |
| `userlist`                  | `https://*.torn.com/page.php?sid=UserList*`                  |
| `warreport`                 | `https://*.torn.com/war.php?step=warreport*`                 |

## External platform aliases

`settings.external.*` keys whose `FETCH_PLATFORMS` name does not match when lowercased:

| Setting key           | Platform               |
| --------------------- | ---------------------- |
| `playgroundtorntools` | `playground_torntools` |

## Injector registrations

| Capability           | Trigger                                           | Registration                           | Import path                                                    |
| -------------------- | ------------------------------------------------- | -------------------------------------- | -------------------------------------------------------------- |
| `fetch`              | `SCRIPT_INJECTOR.injectFetch`, `addFetchListener` | `registerFetchInjector()`              | `@userscripts/runtime/context/injectors/fetch`                 |
| `xhr`                | `SCRIPT_INJECTOR.injectXHR`, `addXHRListener`     | `registerXHRInjector()`                | `@userscripts/runtime/context/injectors/xhr`                   |
| `cityItemsMap`       | `SCRIPT_INJECTOR.injectCityItemsMap`              | `registerCityItemsMapInjector()`       | `@userscripts/runtime/context/injectors/city-items-map`        |
| `efficientRehab`     | `SCRIPT_INJECTOR.injectEfficientRehab`            | `registerEfficientRehabInjector()`     | `@userscripts/runtime/context/injectors/efficient-rehab`       |
| `noOutsideLinkAlert` | `SCRIPT_INJECTOR.injectNoOutsideLinkAlert`        | `registerNoOutsideLinkAlertInjector()` | `@userscripts/runtime/context/injectors/no-outside-link-alert` |

## Guard methods

Method names whose bodies decide whether a feature runs (used to detect forced overrides and `hasAPIData` requirements):

`isEnabled`, `precondition`, `requirements`.
