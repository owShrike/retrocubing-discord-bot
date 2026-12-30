const { formatResult } = require("./formatResult");

const WCA_RECORDS_URL =
  "https://www.worldcubeassociation.org/api/v1/competitions/live/records";
const RECORDS_LIMIT = 5;

const EVENT_NAMES = {
  222: "Cube 2x2x2",
  333: "Cube 3x3x3",
  444: "Cube 4x4x4",
  555: "Cube 5x5x5",
  666: "Cube 6x6x6",
  777: "Cube 7x7x7",
  "333bf": "3x3x3 à l'aveugle",
  "333fm": "3x3x3 résolution optimisée",
  "333oh": "3x3x3 à une main",
  "333ft": "3x3x3 avec les pieds",
  clock: "Clock",
  minx: "Mégaminx",
  pyram: "Pyraminx",
  skewb: "Skewb",
  sq1: "Square-1",
  "444bf": "4x4x4 à l'aveugle",
  "555bf": "5x5x5 à l'aveugle",
  "333mbf": "3x3x3 résolutions multiples à l'aveugle",
  "333mbo": "3x3x3 résolutions multiples à l'aveugle (à l'ancienne)",
  fto: "Octaminx (FTO)",
};

const COMMANDS = {
  nr: {
    description: "Affiche les 5 derniers records de France (NR).",
    title: "Derniers records de France (NR)",
    emptyLabel: "NR français",
    color: 0x0055a4,
    filter: (record) =>
      record.record_tag === "NR" && record.country_iso2 === "FR",
  },
  wr: {
    description: "Affiche les 5 derniers records du monde (WR).",
    title: "Derniers records du monde (WR)",
    emptyLabel: "WR",
    color: 0xf1c40f,
    filter: (record) => record.record_tag === "WR",
  },
  er: {
    description: "Affiche les 5 derniers records d'Europe (ER).",
    title: "Derniers records d'Europe (ER)",
    emptyLabel: "ER",
    color: 0x003399,
    filter: (record) => record.record_tag === "ER",
  },
};

const commandDefinitions = Object.entries(COMMANDS).map(
  ([name, command]) => ({
    name,
    description: command.description,
  })
);

function truncate(value, maxLength) {
  const text = String(value || "?");
  return text.length > maxLength
    ? `${text.slice(0, maxLength - 1)}…`
    : text;
}

async function fetchLiveRecords() {
  const response = await fetch(WCA_RECORDS_URL, {
    headers: {
      Accept: "application/json",
      "User-Agent": "retrocubing-discord-bot",
    },
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) {
    throw new Error(`Erreur API WCA : ${response.status}`);
  }

  const records = await response.json();
  if (!Array.isArray(records)) {
    throw new Error("Réponse invalide de l'API WCA : tableau attendu");
  }
  return records;
}

function selectLatestRecords(records, commandName) {
  const command = COMMANDS[commandName];
  if (!command) throw new Error(`Commande records inconnue : ${commandName}`);

  // L'API trie les records du plus récent au plus ancien au sein de chaque portée.
  return records.filter(command.filter).slice(0, RECORDS_LIMIT);
}

function buildRecordsEmbed(commandName, records) {
  const command = COMMANDS[commandName];
  if (!command) throw new Error(`Commande records inconnue : ${commandName}`);

  const latestRecords = selectLatestRecords(records, commandName);
  const embed = {
    title: command.title,
    color: command.color,
    footer: {
      text: "Records live provisoires · fenêtre WCA de 10 jours",
    },
  };

  if (latestRecords.length === 0) {
    embed.description = `Aucun ${command.emptyLabel} trouvé dans les records live des 10 derniers jours.`;
    return embed;
  }

  embed.fields = latestRecords.map((record, index) => {
    const eventName = EVENT_NAMES[record.event_id] || record.event_id;
    const resultType =
      record.record_type === "average" ? "Moyenne" : "Single";
    const result = formatResult(
      record.value,
      record.event_id,
      record.record_type
    );
    const competitionUrl = `https://www.worldcubeassociation.org/competitions/${encodeURIComponent(record.competition_id)}`;

    return {
      name: truncate(
        `${index + 1}. ${record.name} — ${result}`,
        256
      ),
      value: truncate(
        `${eventName} · ${resultType} · ${record.country_iso2}\n[${record.competition_name}](${competitionUrl})`,
        1024
      ),
    };
  });
  return embed;
}

async function registerCommands(client) {
  // create fait un upsert par nom : les autres commandes de l'application sont préservées.
  for (const command of commandDefinitions) {
    await client.application.commands.create(command);
  }
  console.log("Commandes records enregistrées : /nr, /wr, /er");
}

async function handleInteraction(interaction) {
  if (!interaction.isChatInputCommand()) return false;
  const commandName = interaction.commandName;
  if (!COMMANDS[commandName]) return false;

  try {
    await interaction.deferReply();
    const records = await fetchLiveRecords();
    await interaction.editReply({
      embeds: [buildRecordsEmbed(commandName, records)],
    });
  } catch (err) {
    console.error(`[records] /${commandName} :`, err);
    const response = {
      content:
        "❌ Impossible de récupérer les records WCA pour le moment. Réessaie dans quelques instants.",
      embeds: [],
    };
    if (interaction.deferred || interaction.replied) {
      await interaction.editReply(response);
    } else {
      await interaction.reply({ ...response, ephemeral: true });
    }
  }
  return true;
}

module.exports = {
  commandDefinitions,
  fetchLiveRecords,
  selectLatestRecords,
  buildRecordsEmbed,
  registerCommands,
  handleInteraction,
};
