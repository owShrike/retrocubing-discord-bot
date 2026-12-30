# retrocubing-discord-bot
Bot discord Retrocubing ! Lié au monde du Rubik's cube !

## Fonctionnalités

- **Défis du jour** (`src/challenges/`) : envoie 3 défis tirés de `json/challenges.json`, tous les jours à 18h30 par défaut (`CRON`).
- **Compétitions WCA** (`src/wca/`) : vérifie toutes les 30 min par défaut (`WCA_CRON`) si de nouvelles compétitions sont disponibles en France et les poste dans `WCA_CHANNEL_ID` (ou `CHANNEL_ID` si non défini).
- **Records WCA en direct** (`src/records/`) : les commandes slash `/nr`, `/wr` et `/er` affichent jusqu'à 5 records live. `/nr` est limité aux compétiteurs français (`country_iso2 = FR`). Il s'agit de records provisoires dans la fenêtre de 10 jours fournie par l'API WCA.

Les commandes slash sont globales et enregistrées au démarrage du bot. Leur apparition ou leurs modifications peuvent prendre jusqu'à une heure côté Discord.

