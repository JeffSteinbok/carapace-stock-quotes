# 🦞🐚 carapace-stock-quotes

Stock, ETF, and mutual fund quotes for [OpenClaw](https://github.com/JeffSteinbok/openclaw) — powered by Yahoo Finance with optional Finnhub fallback.

Built with [🦞🐚 Carapace](https://github.com/JeffSteinbok/carapace-plugin-sdk).

## Installation

```bash
npm install carapace-stock-quotes
```

## OpenClaw plugin

Add to your OpenClaw config:

```json
{
  "plugins": [
    {
      "package": "carapace-stock-quotes",
      "config": {
        "finnhubApiKey": "your-key-here"
      }
    }
  ]
}
```

### Config

| Field | Type | Required | Description |
|---|---|---|---|
| `finnhubApiKey` | string | No | Finnhub API key. When set, Finnhub is used as the primary data source (higher rate limits). Free key at [finnhub.io](https://finnhub.io). Without it, Yahoo Finance is used. |

### Tools

#### `stock_quote`

Get the latest quote for a single symbol.

| Parameter | Type | Description |
|---|---|---|
| `symbol` | string | Ticker symbol (e.g. `AAPL`, `QQQ`, `FXAIX`). Case-insensitive. |

**Example response:**
```json
{
  "symbol": "AAPL",
  "price": 189.30,
  "previous_close": 187.15,
  "change": 2.15,
  "change_percent": 1.15,
  "currency": "USD",
  "market_state": "REGULAR",
  "timezone": "America/New_York",
  "timestamp": "2026-05-10T20:00:00Z",
  "source": "yahoo_finance"
}
```

#### `stock_quotes`

Get quotes for multiple symbols in one call.

| Parameter | Type | Description |
|---|---|---|
| `symbols` | string[] | Array of ticker symbols. |

**Example response:**
```json
{
  "quotes": [
    { "symbol": "AAPL", "price": 189.30, "..." : "..." },
    { "symbol": "MSFT", "price": 420.50, "..." : "..." }
  ],
  "errors": null,
  "count": 2
}
```

Failed symbols are reported in `errors` without hiding the successful ones:
```json
{
  "quotes": [{ "symbol": "AAPL", "..." : "..." }],
  "errors": [{ "symbol": "BADTICKER", "error": "Symbol BADTICKER not found" }],
  "count": 1
}
```

## Standalone CLI `>_`

After building, link the CLI into your PATH:

```bash
npm link
```

Then use it from anywhere:

```bash
# Single quote
stock-quotes AAPL
stock-quotes quote AAPL

# Multiple quotes
stock-quotes quotes AAPL MSFT QQQ

# Raw JSON output
stock-quotes AAPL --json

# With Finnhub
STOCK_QUOTES_FINNHUB_API_KEY=your-key stock-quotes AAPL
```

### CLI config via environment variables

| Variable | Description |
|---|---|
| `STOCK_QUOTES_FINNHUB_API_KEY` | Finnhub API key |

## Data sources

| Source | Key required | Rate limit | Notes |
|---|---|---|---|
| Yahoo Finance | No | ~100 req/min | Default. Public API, may change without notice. |
| Finnhub | Yes (free) | 60 req/min | Used first when key is configured. More reliable. |

## Development

```bash
git clone https://github.com/JeffSteinbok/carapace-stock-quotes
cd carapace-stock-quotes
npm install
npm run build
npm test
```

### Deploying a local build to OpenClaw

Install your local build as a packed, managed plugin instead of pointing
`plugins.load.paths` at this checkout (which drags the dev `node_modules`
into OpenClaw's update snapshots):

```bash
npm run deploy              # build → pack to out/stock-quotes.tgz → print install command
npm run deploy -- --install # same, then run the install command
```

The install command is `openclaw plugins install npm-pack:<repo>/out/stock-quotes.tgz --force`.
OpenClaw installs the pack into its managed plugin root along with the
package's production `dependencies`. What goes in the pack is controlled by
`"files"` in `package.json`; the deploy script lists the packed files and
refuses to deploy if `src/`, `tests/` or `node_modules/` end up in it.

## License

MIT

## Releasing

Merge the version change in a PR, then run the **Release** workflow from
`main`. It runs CI and creates a draft GitHub release pointing at that commit.
Review the draft notes and publish the release to trigger **Publish package**.

Configure npm trusted publishing for `publish.yml` or supply a publish token
as `NPM_TOKEN`. The workflow attaches provenance in either case.
