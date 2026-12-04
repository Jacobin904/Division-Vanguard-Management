'use strict';

const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle
} = require('discord.js');

const SALONS = {
    REGLEMENTS: '1502110662065651872',
    ANNONCES: '1502322193655271566',
    FAQ: '1502321929984409739',
    PRESENTATION: '1502321927509770422',
    LIENS_UTILES: '1502321931410739312',
    PARTENARIAT: '1510805310812717229'
};

function creerBoutonsReglements() {
    return new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('reglement_chapitre_1').setLabel('Chapitre 1').setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId('reglement_chapitre_2').setLabel('Chapitre 2').setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId('reglement_chapitre_3').setLabel('Chapitre 3').setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId('reglement_chapitre_4').setLabel('Chapitre 4').setStyle(ButtonStyle.Primary),
        new ButtonBuilder().setCustomId('reglement_chapitre_5').setLabel('Chapitre 5').setStyle(ButtonStyle.Primary)
    );
}

function embedReglementsPrincipal() {
    return new EmbedBuilder()
        .setColor(0x2B3A55)
        .setTitle('RÈGLEMENT OFFICIEL — DIVISION VANGUARD')
        .setDescription('Veuillez lire attentivement l\'intégralité du règlement. Utilisez les boutons pour consulter chaque chapitre.')
        .addFields(
            { name: 'Chapitre 1 — Dispositions générales', value: 'Principes fondamentaux de conduite.', inline: false },
            { name: 'Chapitre 2 — Hiérarchie et discipline', value: 'Structure militaire et obéissance.', inline: false },
            { name: 'Chapitre 3 — Communication', value: 'Règles d\'utilisation des salons.', inline: false },
            { name: 'Chapitre 4 — Opérations et formation', value: 'Participation et parcours.', inline: false },
            { name: 'Chapitre 5 — Sanctions', value: 'Échelle disciplinaire.', inline: false }
        )
        .setFooter({ text: 'Division Vanguard — Règlement officiel' })
        .setTimestamp();
}

function embedChapitre(num) {
    const chapitres = {
        1: {
            titre: 'Chapitre 1 — Dispositions générales',
            articles: [
                { nom: 'Article 1.1 — Respect mutuel', valeur: 'Tout membre doit respecter les autres, quel que soit leur grade. Insultes et harcèlement prohibés.' },
                { nom: 'Article 1.2 — Langue officielle', valeur: 'Le français est la langue officielle du serveur.' },
                { nom: 'Article 1.3 — Confidentialité', valeur: 'Les informations des salons privés ne doivent pas être divulguées.' }
            ]
        },
        2: {
            titre: 'Chapitre 2 — Hiérarchie et discipline',
            articles: [
                { nom: 'Article 2.1 — Respect de la hiérarchie', valeur: 'La structure hiérarchique doit être respectée en tout temps.' },
                { nom: 'Article 2.2 — Obéissance aux ordres', valeur: 'Les ordres légitimes des supérieurs sont exécutoires.' },
                { nom: 'Article 2.3 — Port de l\'uniforme', valeur: 'Obligatoire lors des opérations et cérémonies.' }
            ]
        },
        3: {
            titre: 'Chapitre 3 — Communication',
            articles: [
                { nom: 'Article 3.1 — Salons appropriés', valeur: 'Chaque salon a une fonction précise. Hors-sujet proscrit.' },
                { nom: 'Article 3.2 — Modération', valeur: 'Spam et publicité non autorisée interdits.' },
                { nom: 'Article 3.3 — Signalement', valeur: 'Tout manquement doit être signalé au staff.' }
            ]
        },
        4: {
            titre: 'Chapitre 4 — Opérations et formation',
            articles: [
                { nom: 'Article 4.1 — Participation', valeur: 'Les opérations sont obligatoires. Absences à justifier.' },
                { nom: 'Article 4.2 — Formation initiale', valeur: 'Parcours obligatoire avant participation aux opérations.' },
                { nom: 'Article 4.3 — Équipement', valeur: 'Équipements non autorisés et cheats : exclusion immédiate.' }
            ]
        },
        5: {
            titre: 'Chapitre 5 — Sanctions',
            articles: [
                { nom: 'Article 5.1 — Échelle', valeur: 'Avertissement verbal, écrit, mise à l\'écart, exclusion.' },
                { nom: 'Article 5.2 — Droit de recours', valeur: 'Appel possible auprès de l\'État-Major sous 72h.' },
                { nom: 'Article 5.3 — Circonstances aggravantes', valeur: 'Récidive et mauvaise foi aggravent les sanctions.' }
            ]
        }
    };

    const c = chapitres[num];
    const embed = new EmbedBuilder()
        .setColor(0x2B3A55)
        .setTitle(c.titre)
        .setFooter({ text: `Division Vanguard — ${c.titre}` })
        .setTimestamp();

    c.articles.forEach(a => embed.addFields({ name: a.nom, value: a.valeur, inline: false }));

    return embed;
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('message')
        .setDescription('Publier un message officiel (Admin uniquement)')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .setDMPermission(false)
        .addStringOption(opt =>
            opt.setName('option')
                .setDescription('Type de message')
                .setRequired(true)
                .addChoices(
                    { name: 'Règlements', value: 'reglements' },
                    { name: 'Annonces', value: 'annonces' },
                    { name: 'FAQ', value: 'faq' },
                    { name: 'Présentation', value: 'presentation' },
                    { name: 'Liens utiles', value: 'liens-utiles' },
                    { name: 'Partenariat', value: 'partenariat' }
                )
        ),

    async execute(interaction) {
        const option = interaction.options.getString('option');
        let embed, salonId, nomSalon, composants = [];

        switch (option) {
            case 'reglements':
                embed = embedReglementsPrincipal();
                salonId = SALONS.REGLEMENTS;
                nomSalon = 'règlements';
                composants = [creerBoutonsReglements()];
                break;
            case 'annonces':
                embed = new EmbedBuilder()
                    .setColor(0xE67E22)
                    .setTitle('CANAL D\'ANNONCES OFFICIELLES')
                    .setDescription('Salon réservé aux annonces officielles. Seuls les membres autorisés peuvent y publier.')
                    .setFooter({ text: 'Division Vanguard — Canal officiel' })
                    .setTimestamp();
                salonId = SALONS.ANNONCES;
                nomSalon = 'annonces';
                break;
            case 'faq':
                embed = new EmbedBuilder()
                    .setColor(0x3498DB)
                    .setTitle('FOIRE AUX QUESTIONS')
                    .setDescription('Réponses aux questions fréquentes des nouveaux membres.')
                    .addFields(
                        { name: 'Comment rejoindre ?', value: 'Posséder un compte Discord actif, avoir 16 ans minimum, disposer d\'un microphone, accepter le règlement.' },
                        { name: 'Conditions pour les opérations ?', value: 'Avoir complété la formation, posséder le grade de Soldat ou supérieur.' },
                        { name: 'Progression hiérarchique ?', value: 'Ancienneté, participation, comportement, examens de promotion.' }
                    )
                    .setFooter({ text: 'Division Vanguard — FAQ' })
                    .setTimestamp();
                salonId = SALONS.FAQ;
                nomSalon = 'FAQ';
                break;
            case 'presentation':
                embed = new EmbedBuilder()
                    .setColor(0x2E7D32)
                    .setTitle('PRÉSENTATION — DIVISION VANGUARD')
                    .setDescription('Unité militaire d\'élite francophone dédiée à la simulation tactique.')
                    .addFields(
                        { name: 'Notre vision', value: 'Créer une communauté soudée autour de la rigueur militaire et de la camaraderie.' },
                        { name: 'Nos valeurs', value: 'Discipline, cohésion, excellence, honneur, service.' },
                        { name: 'Nos activités', value: 'Opérations tactiques, formations, simulations, événements spéciaux.' }
                    )
                    .setFooter({ text: 'Division Vanguard — Présentation' })
                    .setTimestamp();
                salonId = SALONS.PRESENTATION;
                nomSalon = 'présentation';
                break;
            case 'liens-utiles':
                embed = new EmbedBuilder()
                    .setColor(0x9B59B6)
                    .setTitle('LIENS UTILES')
                    .setDescription('Ressources officielles de la Division Vanguard.')
                    .addFields(
                        { name: 'Ressources', value: '• Serveur Discord : discord.gg/division-vanguard\n• Site web : en développement' },
                        { name: 'Documents internes', value: '• Règlement : salon dédié\n• Guide recrue : salon formation' },
                        { name: 'Support', value: '• Salon de support pour questions générales\n• Tickets pour demandes confidentielles' }
                    )
                    .setFooter({ text: 'Division Vanguard — Ressources' })
                    .setTimestamp();
                salonId = SALONS.LIENS_UTILES;
                nomSalon = 'liens utiles';
                break;
            case 'partenariat':
                embed = new EmbedBuilder()
                    .setColor(0x7900FF)
                    .setTitle('PROGRAMME DE PARTENARIAT')
                    .setDescription('La Division Vanguard est ouverte aux partenariats avec d\'autres communautés francophones.')
                    .addFields(
                        { name: 'Conditions', value: '• Active depuis 3 mois minimum\n• 50 membres minimum\n• Règlement clair' },
                        { name: 'Avantages', value: '• Visibilité réciproque\n• Opérations conjointes\n• Échanges de membres' },
                        { name: 'Procédure', value: '1. Présentez votre unité\n2. Contactez l\'administration\n3. Réponse sous 7 jours' }
                    )
                    .setFooter({ text: 'Division Vanguard — Partenariat' })
                    .setTimestamp();
                salonId = SALONS.PARTENARIAT;
                nomSalon = 'partenariat';
                break;
        }

        const salon = interaction.guild.channels.cache.get(salonId);
        if (!salon) {
            return interaction.reply({
                content: `[ERREUR] Salon ${nomSalon} introuvable.`,
                ephemeral: true
            });
        }

        try {
            await salon.send({ embeds: [embed], components: composants });
            await interaction.reply({
                content: `[SUCCÈS] Message publié dans ${salon}.`,
                ephemeral: true
            });
        } catch (erreur) {
            await interaction.reply({
                content: `[ERREUR] ${erreur.message}`,
                ephemeral: true
            });
        }
    }
};
