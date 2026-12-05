import os
import aiohttp
from aiohttp import web
import discord
from discord.ext import commands

TOKEN = os.environ["DISCORD_BOT_TOKEN"]
GUILD_ID = int(os.environ["DISCORD_GUILD_ID"])
AUTH_SECRET = os.environ.get("BOT_AUTH_SECRET", "change-me")
PORT = int(os.environ.get("BOT_HTTP_PORT", "8766"))

intents = discord.Intents.default()
intents.members = True
bot = commands.Bot(command_prefix="!", intents=intents)


async def handle_roles(request: web.Request) -> web.Response:
    if request.headers.get("Authorization") != f"Bearer {AUTH_SECRET}":
        return web.json_response({"error": "Unauthorized"}, status=401)
    user_id = int(request.match_info["user_id"])
    guild = bot.get_guild(GUILD_ID)
    if guild is None:
        return web.json_response({"roles": [], "inGuild": False})
    member = guild.get_member(user_id)
    if member is None:
        try:
            member = await guild.fetch_member(user_id)
        except discord.NotFound:
            return web.json_response({"roles": [], "inGuild": False})
    return web.json_response({
        "inGuild": True,
        "roles": [str(r.id) for r in member.roles],
        "displayName": member.display_name,
    })


@bot.event
async def on_ready():
    print(f"[AuthBot] Logged in as {bot.user} (Guild {GUILD_ID})")
    app = web.Application()
    app.router.add_get("/roles/{user_id}", handle_roles)
    runner = web.AppRunner(app)
    await runner.setup()
    site = web.TCPSite(runner, "0.0.0.0", PORT)
    await site.start()
    print(f"[AuthBot] Role API listening on :{PORT}")


if __name__ == "__main__":
    bot.run(TOKEN)
