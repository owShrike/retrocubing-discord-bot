const { Client, GatewayIntentBits } = require("discord.js");
const config = require("./src/config");
const { scheduleFeature } = require("./src/scheduleFeature");
const challenges = require("./src/challenges");
const wca = require("./src/wca");
const records = require("./src/records");

const features = [challenges, wca];

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

client.once("clientReady", async () => {
  console.log(`Connecté en tant que ${client.user.tag}`);

  try {
    await records.registerCommands(client);
  } catch (err) {
    console.error("[records] Erreur lors de l'enregistrement des commandes :", err);
  }

  const channel = await client.channels.fetch(config.challenges.channelId);
  await channel.send("✅ Bot prêt. Test OK.");

  for (const feature of features) {
    scheduleFeature(client, feature, config.timezone);
  }
});

client.on("interactionCreate", async (interaction) => {
  try {
    await records.handleInteraction(interaction);
  } catch (err) {
    console.error("[records] Erreur lors du traitement de l'interaction :", err);
  }
});

client.login(config.discordToken);
