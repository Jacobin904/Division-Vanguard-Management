'use strict';

const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    EmbedBuilder
} = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('clear')
        .setDescription('Supprimer des messages dans un salon')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
        .setDMPermission(false)
        .addIntegerOption(opt =>
            opt.setName('nombre')
                .setDescription('Nombre de messages (1-100)')
                .setRequired(true)
                .setMinValue(1)
                .setMaxValue(100)
        )
        .addChannelOption(opt =>
            opt.setName('salon')
                .setDescription('Salon cible (défaut : actuel)')
                .setRequired(false)
        ),

    async execute(interaction) {
        const nombre = interaction.options.getInteger('nombre');
        const salon = interaction.options.getChannel('salon') || interaction.channel;

        await interaction.reply({
            content: `[EN COURS] Suppression de ${nombre} message(s)...`
        });

        try {
            const messages = await salon.messages.fetch({ limit: nombre });
            const recents = messages.filter(m => Date.now() - m.createdTimestamp < 14 * 24 * 60 * 60 * 1000);

            if (recents.size === 0) {
                return interaction.editReply({
                    content: '[ATTENTION] Aucun message récent (moins de 14 jours) trouvé.'
                });
            }

            if (recents.size === 1) {
                await recents.first().delete().catch(() => {});
            } else {
                await salon.bulkDelete(recents, true);
            }

            const embed = new EmbedBuilder()
                .setColor(0x2E7D32)
                .setTitle('NETTOYAGE EFFECTUÉ')
                .addFields(
                    { name: 'Salon', value: `${salon}`, inline: true },
                    { name: 'Supprimés', value: `${recents.size}`, inline: true },
                    { name: 'Modérateur', value: `${interaction.user}`, inline: true }
                )
                .setTimestamp();

            const msg = await salon.send({ embeds: [embed] });
            await interaction.editReply({
                content: `[SUCCÈS] ${recents.size} message(s) supprimé(s).`
            });

            setTimeout(() => msg.delete().catch(() => {}), 10000);

        } catch (erreur) {
            console.error('[CLEAR] Erreur :', erreur.message);
            await interaction.editReply({
                content: `[ERREUR] ${erreur.message}`
            });
        }
    }
};
