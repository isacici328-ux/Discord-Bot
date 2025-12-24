const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('demande')
        .setDescription('Créer une nouvelle demande de transport/service')
        .addStringOption(opt => opt.setName('client').setDescription('Nom du client ou entreprise').setRequired(true))
        .addStringOption(opt => opt.setName('details').setDescription('Détails de la mission').setRequired(true)),

    async execute(interaction) {
        const clientName = interaction.options.getString('client');
        const details = interaction.options.getString('details');
        const data = this.readData();

        const newRequest = {
            id: Math.floor(1000 + Math.random() * 9000),
            clientName,
            details,
            statut: '⏳ En attente',
            user: interaction.user.tag
        };

        data.deliveries.push(newRequest);
        this.writeData(data);

        const embed = new EmbedBuilder()
            .setTitle("✅ Demande Enregistrée")
            .setColor("#2ecc71")
            .addFields(
                { name: "ID Dossier", value: `#${newRequest.id}`, inline: true },
                { name: "Client", value: clientName, inline: true },
                { name: "Mission", value: details }
            )
            .setFooter({ text: "Secours Express - Logistique" });

        await interaction.reply({ embeds: [embed] });
    }
};