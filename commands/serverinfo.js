'use strict';

const {
    SlashCommandBuilder,
    EmbedBuilder,
    ChannelType,
    GuildPremiumTier
} = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('serverinfo')
        .setDescription('Affiche les informations détaillées du serveur')
        .setDMPermission(false),

    async execute(interaction) {
        await interaction.deferReply();

        const guild = interaction.guild;

        // Forcer le fetch des membres pour avoir des stats précises
        await guild.members.fetch();

        // Statistiques des membres
        const totalMembres = guild.memberCount;
        const humains = guild.members.cache.filter(m => !m.user.bot).size;
        const bots = guild.members.cache.filter(m => m.user.bot).size;
        
        const enLigne = guild.members.cache.filter(m => m.presence?.status === 'online').size;
        const inactif = guild.members.cache.filter(m => m.presence?.status === 'idle').size;
        const nePasDéranger = guild.members.cache.filter(m => m.presence?.status === 'dnd').size;
        const horsLigne = guild.members.cache.filter(m => !m.presence || m.presence.status === 'offline').size;

        // Statistiques des salons
        const salonsTexte = guild.channels.cache.filter(c => c.type === ChannelType.GuildText).size;
        const salonsVocaux = guild.channels.cache.filter(c => c.type === ChannelType.GuildVoice).size;
        const categories = guild.channels.cache.filter(c => c.type === ChannelType.GuildCategory).size;
        const salonsAnnonces = guild.channels.cache.filter(c => c.type === ChannelType.GuildAnnouncement).size;
        const totalSalons = guild.channels.cache.size;

        // Statistiques des rôles
        const totalRoles = guild.roles.cache.size - 1; // -1 pour @everyone
        
        // Statistiques des émojis et stickers
        const totalEmojis = guild.emojis.cache.size;
        const totalStickers = guild.stickers.cache.size;

        // Information sur le boost
        const niveauBoost = guild.premiumTier;
        const nombreBoosts = guild.premiumSubscriptionCount || 0;
        
        let niveauBoostTexte = 'Aucun';
        if (niveauBoost === GuildPremiumTier.Tier1) niveauBoostTexte = 'Niveau 1';
        else if (niveauBoost === GuildPremiumTier.Tier2) niveauBoostTexte = 'Niveau 2';
        else if (niveauBoost === GuildPremiumTier.Tier3) niveauBoostTexte = 'Niveau 3';

        // Dates
        const dateCreation = Math.floor(guild.createdTimestamp / 1000);

        // Propriétaire
        const proprietaire = await guild.fetchOwner();

        // Construction de l'embed
        const embed = new EmbedBuilder()
            .setColor(0x2B3A55)
            .setTitle(`RAPPORT COMPLET — ${guild.name}`)
            .setThumbnail(guild.iconURL({ size: 256, dynamic: true }) || null)
            .setImage(guild.bannerURL({ size: 1024, dynamic: true }) || null)
            .addFields(
                {
                    name: 'INFORMATIONS GÉNÉRALES',
                    value: [
                        `**Nom du serveur :** ${guild.name}`,
                        `**Identifiant :** ${guild.id}`,
                        `**Propriétaire :** ${proprietaire.user.tag} (${proprietaire.id})`,
                        `**Date de création :** <t:${dateCreation}:F> (<t:${dateCreation}:R>)`,
                        `**Description :** ${guild.description || 'Aucune description définie'}`
                    ].join('\n'),
                    inline: false
                },
                {
                    name: `MEMBRES (${totalMembres})`,
                    value: [
                        `**Total :** ${totalMembres}`,
                        `**Humains :** ${humains}`,
                        `**Bots :** ${bots}`,
                        `**En ligne :** ${enLigne}`,
                        `**Inactifs :** ${inactif}`,
                        `**Ne pas déranger :** ${nePasDéranger}`,
                        `**Hors ligne :** ${horsLigne}`
                    ].join('\n'),
                    inline: true
                },
                {
                    name: `SALONS (${totalSalons})`,
                    value: [
                        `**Catégories :** ${categories}`,
                        `**Texte :** ${salonsTexte}`,
                        `**Vocaux :** ${salonsVocaux}`,
                        `**Annonces :** ${salonsAnnonces}`,
                        `**Total :** ${totalSalons}`
                    ].join('\n'),
                    inline: true
                },
                {
                    name: 'AUTRES STATISTIQUES',
                    value: [
                        `**Rôles :** ${totalRoles}`,
                        `**Émojis :** ${totalEmojis}`,
                        `**Stickers :** ${totalStickers}`,
                        `**Niveau de boost :** ${niveauBoostTexte}`,
                        `**Nombre de boosts :** ${nombreBoosts}`
                    ].join('\n'),
                    inline: true
                }
            )
            .setFooter({ text: 'Division Vanguard — Rapport serveur' })
            .setTimestamp();

        await interaction.editReply({ embeds: [embed] });
    }
};
