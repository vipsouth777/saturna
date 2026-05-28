Slot Mini App (for Vercel)

How to deploy

1. Push the `miniapp/slot` folder to a Git repo (or include it in your Vercel project).
2. In Vercel, import the repo and set the root to `miniapp/slot` (build step not required for static).
3. After deploy, copy the deployment URL and set it as your BotFather Mini App URL.

How it works

- Frontend uses `Telegram.WebApp.sendData()` to send the bet value to the bot.
- The bot must handle `web_app_data` updates and process the bet (deduct/add credits).

Integration notes

- I added a server-side handler plugin `plugins/game/slot-web.js` to process WebApp data when the bot receives it.
- `data/credits.json` is used by the existing credit system; the plugin uses the same `credit.js` to update balances.
