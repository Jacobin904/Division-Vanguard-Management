'use strict';

const {
    SlashCommandBuilder,
    EmbedBuilder,
    AttachmentBuilder,
    ChannelType,
    GuildPremiumTier
} = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('serverinfo')
        .setDescription('Génère un rapport complet et détaillé du serveur (Embed + Fichier texte)')
        .setDMPermission(false),

    async execute(interaction) {
        await interaction.deferReply();

        const guild = interaction.guild;
        
        // Forcer le fetch des membres pour des statistiques précises
        await guild.members.fetch();

        // ====================================================================
        // 1. COLLECTE DES DONNÉES
        // ====================================================================

        // Membres
        const totalMembres = guild.memberCount;
        const humains = guild.members.cache.filter(m => !m.user.bot).size;
        const bots = guild.members.cache.filter(m => m.user.bot).size;
        const enLigne = guild.members.cache.filter(m => m.presence?.status === 'online').size;
        const inactif = guild.members.cache.filter(m => m.presence?.status === 'idle').size;
        const nePasDeranger = guild.members.cache.filter(m => m.presence?.status === 'dnd').size;
        const horsLigne = guild.members.cache.filter(m => !m.presence || m.presence.status === 'offline').size;

        // Salons
        const categories = guild.channels.cache.filter(c => c.type === ChannelType.GuildCategory).size;
        const salonsTexte = guild.channels.cache.filter(c => c.type === ChannelType.GuildText).size;
        const salonsVocaux = guild.channels.cache.filter(c => c.type === ChannelType.GuildVoice).size;
        const salonsAnnonces = guild.channels.cache.filter(c => c.type === ChannelType.GuildAnnouncement).size;
        const salonsForum = guild.channels.cache.filter(c => c.type === ChannelType.GuildForum).size;
        const filsDiscussion = guild.channels.cache.filter(c => c.isThread()).size;
        const totalSalons = guild.channels.cache.size;

        // Rôles
        const totalRoles = guild.roles.cache.size - 1; // -1 pour @everyone
        const listeRoles = guild.roles.cache
            .filter(r => r.id !== guild.id)
            .sort((a, b) => b.position - a.position)
            .map(r => `- ${r.name} (ID: ${r.id})`)
            .join('\n');

        // Émojis et Stickers
        const emojisAnimes = guild.emojis.cache.filter(e => e.animated).size;
        const emojisStatiques = guild.emojis.cache.filter(e => !e.animated).size;
        const totalEmojis = guild.emojis.cache.size;
        const totalStickers = guild.stickers.cache.size;

        // Boosts
        const niveauBoost = guild.premiumTier;
        const nombreBoosts = guild.premiumSubscriptionCount || 0;
        let niveauBoostTexte = 'Aucun';
        if (niveauBoost === GuildPremiumTier.Tier1) niveauBoostTexte = 'Niveau 1';
        else if (niveauBoost === GuildPremiumTier.Tier2) niveauBoostTexte = 'Niveau 2';
        else if (niveauBoost === GuildPremiumTier.Tier3) niveauBoostTexte = 'Niveau 3';

        // Fonctionnalités
        const fonctionnalites = guild.features.length > 0 
            ? guild.features.map(f => `- ${f.replace(/_/g, ' ').toLowerCase()}`).join('\n') 
            : 'Aucune fonctionnalité spéciale activée.';

        // Dates
        const dateCreation = Math.floor(guild.createdTimestamp / 1000);
        const proprietaire = await guild.fetchOwner();

        // ====================================================================
        // 2. CONSTRUCTION DE L'EMBED
        // ====================================================================

        const embed = new EmbedBuilder()
            .setColor(0x2B3A55)
            .setTitle(`RAPPORT COMPLET — ${guild.name}`)
            .setThumbnail(guild.iconURL({ size: 256, dynamic: true }) || null)
            .setImage(guild.bannerURL({ size: 1024, dynamic: true }) || null)
            .addFields(
                {
                    name: '[INFORMATIONS GÉNÉRALES]',
                    value: [
                        `**Nom :** ${guild.name}`,
                        `**Identifiant :** ${guild.id}`,
                        `**Propriétaire :** ${proprietaire.user.tag} (${proprietaire.id})`,
                        `**Date de création :** <t:${dateCreation}:F> (<t:${dateCreation}:R>)`,
                        `**Description :** ${guild.description || 'Aucune description définie.'}`,
                        `**Niveau de vérification :** ${guild.verificationLevel}`,
                        `**Filtre de contenu :** ${guild.explicitContentFilter}`
                    ].join('\n'),
                    inline: false
                },
                {
                    name: '[STATISTIQUES DES MEMBRES]',
                    value: [
                        `**Total :** ${totalMembres}`,
                        `**Humains :** ${humains}`,
                        `**Bots :** ${bots}`,
                        `**En ligne :** ${enLigne}`,
                        `**Inactifs :** ${inactif}`,
                        `**Ne pas déranger :** ${nePasDeranger}`,
                        `**Hors ligne :** ${horsLigne}`
                    ].join('\n'),
                    inline: true
                },
                {
                    name: '[ARCHITECTURE DES SALONS]',
                    value: [
                        `**Total :** ${totalSalons}`,
                        `**Catégories :** ${categories}`,
                        `**Texte :** ${salonsTexte}`,
                        `**Vocaux :** ${salonsVocaux}`,
                        `**Annonces :** ${salonsAnnonces}`,
                        `**Forums :** ${salonsForum}`,
                        `**Fils de discussion :** ${filsDiscussion}`
                    ].join('\n'),
                    inline: true
                },
                {
                    name: '[RÔLES ET CONTENU]',
                    value: [
                        `**Nombre de rôles :** ${totalRoles}`,
                        `**Émojis totaux :** ${totalEmojis} (${emojisAnimes} animés, ${emojisStatiques} statiques)`,
                        `**Stickers :** ${totalStickers}`,
                        `**Niveau de boost :** ${niveauBoostTexte}`,
                        `**Nombre de boosts :** ${nombreBoosts}`
                    ].join('\n'),
                    inline: true
                }
            )
            .setFooter({ text: 'Division Vanguard — Rapport généré automatiquement' })
            .setTimestamp();

        // ====================================================================
        // 3. CONSTRUCTION DU FICHIER TEXTE DÉTAILLÉ
        // ====================================================================

        const rapportTexte = [
            '================================================================================',
            `RAPPORT COMPLET DU SERVEUR : ${guild.name}`,
            '================================================================================',
            '',
            '[INFORMATIONS GÉNÉRALES]',
            `Nom du serveur      : ${guild.name}`,
            `Identifiant (ID)    : ${guild.id}`,
            `Propriétaire        : ${proprietaire.user.tag} (ID: ${proprietaire.id})`,
            `Date de création    : ${new Date(guild.createdTimestamp).toLocaleString('fr-FR')}`,
            `Description         : ${guild.description || 'Aucune'}`,
            `Niveau vérification : ${guild.verificationLevel}`,
            `Filtre contenu      : ${guild.explicitContentFilter}`,
            '',
            '[STATISTIQUES DES MEMBRES]',
            `Total des membres   : ${totalMembres}`,
            `  - Humains         : ${humains}`,
            `  - Bots            : ${bots}`,
            `Statut en ligne     :`,
            `  - En ligne        : ${enLigne}`,
            `  - Inactif         : ${inactif}`,
            `  - Ne pas déranger : ${nePasDeranger}`,
            `  - Hors ligne      : ${horsLigne}`,
            '',
            '[ARCHITECTURE DES SALONS]',
            `Total des salons    : ${totalSalons}`,
            `  - Catégories      : ${categories}`,
            `  - Salons texte    : ${salonsTexte}`,
            `  - Salons vocaux   : ${salonsVocaux}`,
            `  - Salons annonces : ${salonsAnnonces}`,
            `  - Salons forum    : ${salonsForum}`,
            `  - Fils discussion : ${filsDiscussion}`,
            '',
            '[BOOSTS ET FONCTIONNALITÉS]',
            `Niveau de boost     : ${niveauBoostTexte}`,
            `Nombre de boosts    : ${nombreBoosts}`,
            `Fonctionnalités     :`,
            fonctionnalites,
            '',
            '[LISTE COMPLÈTE DES RÔLES]',
            listeRoles || 'Aucun rôle personnalisé.',
            '',
            '================================================================================',
            `Rapport généré le ${new Date().toISOString()}`,
            `Généré par : ${interaction.user.tag}`,
            '================================================================================'
        ].join('\n');

        const fichier = new AttachmentBuilder(
            Buffer.from(rapportTexte, 'utf8'),
            { name: `rapport-serveur-${guild.id}.txt` }
        );

        // ====================================================================
        // 4. ENVOI DE LA RÉPONSE
        // ====================================================================

        await interaction.editReply({
            content: `**Rapport complet généré pour ${guild.name}.**\nLe fichier texte détaillé est joint à ce message.`,
            embeds: [embed],
            files: [fichier]
        });
    }
};
