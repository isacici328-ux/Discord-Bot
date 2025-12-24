require('dotenv').config();
const { REST, Routes } = require('discord.js');

const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

(async () => {
    try {
        const CLIENT_ID = process.env.CLIENT_ID;
        const GUILD_ID = '1448075704750182496'; // Votre ID de serveur

        console.log('🧹 Nettoyage TOTAL en cours...');

        // 1. Supprime les commandes Globales
        await rest.put(Routes.applicationCommands(CLIENT_ID), { body: [] });
        console.log('✅ Commandes globales supprimées.');

        // 2. Supprime les commandes spécifiques au Serveur (Guilde)
        await rest.put(Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID), { body: [] });
        console.log('✅ Commandes du serveur supprimées.');

        console.log('\n✨ Discord est maintenant totalement propre !');
        console.log('💡 IMPORTANT : Faites CTRL+R sur votre Discord pour voir le résultat.');
    } catch (error) {
        console.error('❌ Erreur lors du nettoyage :', error);
    }
})();