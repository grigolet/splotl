# Accounts (live at afterburst.cloud since 2026-12-31, without Google)

What it is for: progress that follows a player to another phone, and records of the online fights and the Challenge. About 100 players, mostly friends. Nobody needs an account: without one the game works as before.

## Where things run
Everything runs on the server the game already uses. One Node program hands out the page, runs the online fights (`server/rooms.js`) and keeps the accounts (`server/accounts.js`). The book is one SQLite file, which Node 22 can read without extra software. Railway is not needed; a daily copy of the file could go there later.

| Start setting | Meaning |
|---|---|
| `DB` | where the book lies, for example `~/.local/share/splotl-data/splotl.db`. Without it accounts are off. It must never lie in the folder of the game: that one is replaced at every update |
| `GOOGLE_CLIENT_ID` | from the Google console. Without it there is no Google button |

A copy of the book is made at every start and once a day, one file per weekday, beside the book. All copies are on the same machine.

## Signing in
- **Without anything**: "Make an account" in Options. The browser gets a cookie that page scripts cannot read. The player sees a code of 16 characters once; it opens the account on another device. A new code closes the old one.
- **Google**: asks only for the basic identity. The server checks Google's signature, that the word was made for this game, and that it is not too old. It keeps Google's number for the person, not the e-mail address.
- **Not built**: Facebook (Meta asks for more checks of the operator), e-mail (needs a service that sends mail). An e-mail login can be added beside the others: one more row in `logins`.

## Progress
The browser keeps its own copy and always plays with that. After a change it sends the copy at most every 8 seconds and never during a fight. Every copy has a number, and the browser says which number its copy grew from.
- Only the device changed: the server takes it.
- Only the server changed: the device takes it.
- Both changed (for example a flight on one phone, play at home on another): the player sees both with XP, heroes and coins and picks one. The server keeps the last six copies.

## Records
- **Online fights**: written by the server, because the server plays the fight. Fights with only one account, or against oneself, do not count.
- **Challenge**: sent by the browser, so it could be made up. Good enough among friends.

## Still to do
1. A Google client for https://afterburst.cloud (`GOOGLE_CLIENT_ID`). Until then: an account with one tap, and a code for other devices.
2. Copies of the book on a second machine.

What is kept is written in the box in Options: name, progress, records. "Delete account" removes all of it.

## Checks
`node checks/accounts.js` (server: forged Google words, codes, clashes, records of a real room, deleting) and `python checks/accounts.py` (two phones).
