require('dotenv').config();
const { 
    Client, GatewayIntentBits, Collection, REST, Routes, 
    EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, Events 
} = require('discord.js');
const fs = require('fs');
const path = require('path');

const client = new Client({ 
    intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent] 
});

client.commands = new Collection();

// --- GESTION DES DONNÉES ---
const readData = () => {
    const filePath = path.join(__dirname, 'data.json');
    if (!fs.existsSync(filePath)) fs.writeFileSync(filePath, JSON.stringify({ deliveries: [] }, null, 4));
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
};

const writeData = (data) => {
    fs.writeFileSync(path.join(__dirname, 'data.json'), JSON.stringify(data, null, 4));
};

// --- CHARGEMENT DYNAMIQUE DES COMMANDES ---
const commands = [];
const commandsPath = path.join(__dirname, 'commands');

if (!fs.existsSync(commandsPath)) fs.mkdirSync(commandsPath);

const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));
for (const file of commandFiles) {
    const command = require(path.join(commandsPath, file));
    if (command.data && command.execute) {
        command.readData = readData;
        command.writeData = writeData;
        client.commands.set(command.data.name, command);
        commands.push(command.data.toJSON());
    }
}

// --- MISE À JOUR DU TABLEAU DE BORD (DASHBOARD) ---
async function updateDashboard() {
    const ID_SALON = '1448079122927714314'; 
    try {
        const channel = await client.channels.fetch(ID_SALON).catch(() => null);
        if (!channel) return;

        const data = readData();
        const embed = new EmbedBuilder()
            .setTitle("📊 TABLEAU DE BORD LOGISTIQUE")
            .setDescription("Suivi en temps réel des activités de Secours Express.")
            .setColor('#3498db')
            .setTimestamp();

        if (!data.deliveries || data.deliveries.length === 0) {
            embed.addFields({ name: "État", value: "✅ Aucune activité en cours." });
        } else {
            // Affiche les 10 dernières activités
            data.deliveries.slice(-10).reverse().forEach(d => {
                embed.addFields({ 
                    name: `📦 ID: ${d.id}`, 
                    value: `**Client:** ${d.clientName}\n**Statut:** ${d.statut}`, 
                    inline: true 
                });
            });
        }

        const messages = await channel.messages.fetch({ limit: 10 });
        const oldTable = messages.find(m => m.author.id === client.user.id && m.embeds[0]?.title === "📊 TABLEAU DE BORD LOGISTIQUE");

        if (oldTable) await oldTable.edit({ embeds: [embed] });
        else await channel.send({ embeds: [embed] });
    } catch (e) { console.log("Erreur Dashboard:", e.message); }
}

client.once(Events.ClientReady, async (c) => {
    console.log(`🚀 Secours Express en ligne : ${c.user.tag}`);
    await updateDashboard();
    
    const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
    try {
        await rest.put(Routes.applicationCommands(process.env.CLIENT_ID), { body: commands });
        console.log(`✨ ${commands.length} commandes synchronisées.`);
    } catch (err) { console.error(err); }
});

client.on(Events.InteractionCreate, async interaction => {
    if (!interaction.isChatInputCommand()) return;
    const command = client.commands.get(interaction.commandName);
    if (!command) return;

    try { 
        await command.execute(interaction);
        setTimeout(() => updateDashboard(), 2000);
    } catch (e) { console.error(e); }
});

client.login(process.env.DISCORD_TOKEN);