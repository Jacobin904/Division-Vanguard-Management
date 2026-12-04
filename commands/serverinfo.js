'use strict';

const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    EmbedBuilder
} = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('serverinfo')
        .setDescription('Afficher les informations du serveur')
        .setDMPermission(false),

    async execute(interaction) {
        const guild = interaction.guild;
        await guild.members.fetch();

        const totalMembres = guild.memberCount;
        const humains = guild.members.cache.filter(m => !m.user.bot).size;
        const bots = guild.members.cache.filter(m => m.user.bot).size;
        const enLigne = guild.members.cache.filter(m => m.presence?.status === 'online').size;

        const salonsTexte = guild.channels.cache.filter(c => c.type === 0).size;
        const salonsVocaux = guild.channels.cache.filter(c => c.type === 2).size;
        const categories = guild.channels.cache.filter(c => c.type === 4).size;

        const roles = guild.roles.cache.size;
        const emojis = guild.emojis.cache.size;

        const embed = new EmbedBuilder()
            .setColor(0x2B3A55)
            .setTitle(`INFORMATIONS — ${guild.name}`)
            .setThumbnail(guild.iconURL({ size: 256 }) || null)
            .addFields(
                { name: 'Identifiant', value: guild.id, inline: true },
                { name: 'Propriétaire', value: `<@${guild.ownerId}>`, inline: true },
                { name: 'Créé le', value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:R>`, inline: true },
                { name: 'Membres', value: `Total : ${totalMembres}\nHumains : ${humains}\nBots : ${bots}`, inline: true },
                { name: 'Activité', value: `En ligne : ${enLigne}`, inline: true },
                { name: 'Boost', value: `Niveau ${guild.premiumTier}\n${guild.premiumSubscriptionCount || 0} boost(s)`, inline: true },
                { name: 'Salons', value: `Texte : ${salonsTexte}\nVocaux : ${salonsVocaux}\nCatégories : ${categories}`, inline: true },
                { name: 'Rôles', value: `${roles}`, inline: true },
                { name: 'Émojis', value: `${emojis}`, inline: true }
            )
            .setFooter({ text: 'Division Vanguard — Informations serveur' })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
