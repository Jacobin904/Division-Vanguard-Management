'use strict';

const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    ChannelType,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle
} = require('discord.js');

const fs = require('fs');
const path = require('path');

// ============================================================================
// CONFIGURATION
// ============================================================================

const CATEGORIE_TICKETS = '1502321956815609896';
const ROLE_STAFF = [
    '1502329914224017710', // Fondation
    '1502321921113460827', // Admin Interne
    '1502321894462980257', // Manager de Communauté
    '1502321920652345484'  // Directeur
];

const FICHIER_TICKETS = path.join(__dirname, '..', 'data', 'tickets.json');

// ============================================================================
// GESTION DE LA BASE DE DONNÉES DES TICKETS
// ============================================================================

function chargerTickets() {
    try {
        const dossier = path.dirname(FICHIER_TICKETS);
        if (!fs.existsSync(dossier)) {
            fs.mkdirSync(dossier, { recursive: true });
        }
        if (!fs.existsSync(FICHIER_TICKETS)) {
            fs.writeFileSync(FICHIER_TICKETS, JSON.stringify({ tickets: {}, compteur: 0 }, null, 2), 'utf8');
            return { tickets: {}, compteur: 0 };
        }
        return JSON.parse(fs.readFileSync(FICHIER_TICKETS, 'utf8'));
    } catch (erreur) {
        console.error('[TICKET] Erreur chargement BDD :', erreur.message);
        return { tickets: {}, compteur: 0 };
    }
}

function sauvegarderTickets(donnees) {
    try {
        const dossier = path.dirname(FICHIER_TICKETS);
        if (!fs.existsSync(dossier)) {
            fs.mkdirSync(dossier, { recursive: true });
        }
        fs.writeFileSync(FICHIER_TICKETS, JSON.stringify(donnees, null, 2), 'utf8');
    } catch (erreur) {
        console.error('[TICKET] Erreur sauvegarde BDD :', erreur.message);
    }
}

function estMembreStaff(membre) {
    if (!membre) return false;
    return membre.roles.cache.some(role => ROLE_STAFF.includes(role.id));
}

function obtenirGradeLePlusEleve(membre) {
    if (!membre) return 'Inconnu';

    const grades = [
        { id: '1502329914224017710', nom: 'Fondation' },
        { id: '1502321921113460827', nom: 'Admin Interne' },
        { id: '1502321894462980257', nom: 'Manager de Communauté' },
        { id: '1502321920652345484', nom: 'Directeur' }
    ];

    for (const grade of grades) {
        if (membre.roles.cache.has(grade.id)) {
            return grade.nom;
        }
    }

    return 'Membre du Staff';
}

// ============================================================================
// CRÉATION D'UN TICKET
// ============================================================================

async function creerTicket(interaction, type, raison) {
    await interaction.deferReply({ ephemeral: true });

    const guild = interaction.guild;
    const donnees = chargerTickets();

    // Vérifier si l'utilisateur a déjà un ticket ouvert
    const ticketExistant = Object.values(donnees.tickets).find(
        t => t.utilisateurId === interaction.user.id && t.statut === 'ouvert'
    );

    if (ticketExistant) {
        const salonExistant = guild.channels.cache.get(ticketExistant.salonId);
        if (salonExistant) {
            return interaction.editReply({
                content: `[INFORMATION] Vous avez déjà un ticket ouvert : ${salonExistant}.\nVeuillez utiliser ce salon pour continuer.`
            });
        } else {
            // Le salon n'existe plus, on nettoie
            delete donnees.tickets[ticketExistant.id];
            sauvegarderTickets(donnees);
        }
    }

    // Incrémenter le compteur
    donnees.compteur++;
    const numeroTicket = donnees.compteur;
    const idTicket = `T${numeroTicket.toString().padStart(4, '0')}`;

    try {
        // Créer le salon
        const nomSalon = `ticket-${idTicket.toLowerCase()}-${interaction.user.username}`.substring(0, 100);

        const salon = await guild.channels.create({
            name: nomSalon,
            type: ChannelType.GuildText,
            parent: CATEGORIE_TICKETS,
            topic: `Ticket ${idTicket} | Type : ${type} | Utilisateur : ${interaction.user.tag} (${interaction.user.id})`,
            permissionOverwrites: [
                {
                    id: guild.id,
                    deny: [PermissionFlagsBits.ViewChannel]
                },
                {
                    id: interaction.user.id,
                    allow: [
                        PermissionFlagsBits.ViewChannel,
                        PermissionFlagsBits.SendMessages,
                        PermissionFlagsBits.ReadMessageHistory,
                        PermissionFlagsBits.AttachFiles
                    ]
                },
                ...ROLE_STAFF.map(roleId => ({
                    id: roleId,
                    allow: [
                        PermissionFlagsBits.ViewChannel,
                        PermissionFlagsBits.SendMessages,
                        PermissionFlagsBits.ReadMessageHistory,
                        PermissionFlagsBits.ManageMessages,
                        PermissionFlagsBits.ManageThreads
                    ]
                }))
            ]
        });

        // Enregistrer le ticket
        donnees.tickets[idTicket] = {
            id: idTicket,
            salonId: salon.id,
            utilisateurId: interaction.user.id,
            utilisateurTag: interaction.user.tag,
            type: type,
            raison: raison,
            statut: 'ouvert',
            prisEnChargePar: null,
            dateCreation: new Date().toISOString()
        };
        sauvegarderTickets(donnees);

        // Embed de bienvenue
        const embed = new EmbedBuilder()
            .setColor(0x3498DB)
            .setTitle(`TICKET ${idTicket}`)
            .setDescription(`Bienvenue ${interaction.user}, votre ticket a été créé avec succès.`)
            .addFields(
                { name: 'Type de demande', value: type, inline: true },
                { name: 'Statut', value: 'En attente d\'un membre du staff', inline: true },
                { name: 'Raison', value: raison || 'Aucune raison fournie', inline: false }
            )
            .setFooter({ text: 'Division Vanguard — Système de tickets' })
            .setTimestamp();

        // Boutons d'action
        const boutons = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('ticket_prendre_en_charge')
                .setLabel('Prendre en charge')
                .setStyle(ButtonStyle.Success),
            new ButtonBuilder()
                .setCustomId('ticket_fermer')
                .setLabel('Fermer le ticket')
                .setStyle(ButtonStyle.Danger),
            new ButtonBuilder()
                .setCustomId('ticket_reouvrir')
                .setLabel('Réouvrir')
                .setStyle(ButtonStyle.Secondary)
                .setDisabled(true)
        );

        await salon.send({
            content: `${interaction.user} | <@&${ROLE_STAFF[0]}>`,
            embeds: [embed],
            components: [boutons]
        });

        await interaction.editReply({
            content: `[SUCCÈS] Votre ticket ${idTicket} a été créé avec succès.\nSalon : ${salon}`
        });

    } catch (erreur) {
        console.error('[TICKET] Erreur création :', erreur.message);
        await interaction.editReply({
            content: '[ERREUR] Impossible de créer le ticket. Veuillez réessayer ou contacter un administrateur.'
        });
    }
}

// ============================================================================
// PRISE EN CHARGE
// ============================================================================

async function prendreEnCharge(interaction) {
    await interaction.deferReply({ ephemeral: true });

    if (!estMembreStaff(interaction.member)) {
        return interaction.editReply({
            content: '[ERREUR] Vous devez être membre du staff pour prendre en charge un ticket.'
        });
    }

    const donnees = chargerTickets();
    const ticket = Object.values(donnees.tickets).find(t => t.salonId === interaction.channel.id);

    if (!ticket) {
        return interaction.editReply({
            content: '[ERREUR] Ce salon n\'est pas un ticket valide.'
        });
    }

    if (ticket.statut !== 'ouvert') {
        return interaction.editReply({
            content: '[ERREUR] Ce ticket n\'est pas en attente de prise en charge.'
        });
    }

    // Vérifier si déjà pris en charge
    if (ticket.prisEnChargePar) {
        const membreExistant = interaction.guild.members.cache.get(ticket.prisEnChargePar);
        const mention = membreExistant ? `<@${ticket.prisEnChargePar}>` : 'un autre membre du staff';

        return interaction.editReply({
            content: `[INFORMATION] Ce dossier est déjà suivi par ${mention}.\n\nSi vous souhaitez prendre le relais, contactez-le directement.`
        });
    }

    // Mettre à jour le ticket
    ticket.prisEnChargePar = interaction.user.id;
    ticket.datePriseEnCharge = new Date().toISOString();
    sauvegarderTickets(donnees);

    // Embed de prise en charge
    const embed = new EmbedBuilder()
        .setColor(0x2E7D32)
        .setTitle('TICKET PRIS EN CHARGE')
        .setDescription(`Ce ticket est maintenant pris en charge par ${interaction.user}.`)
        .addFields(
            { name: 'Responsable', value: `${interaction.user.tag}`, inline: true },
            { name: 'Grade', value: obtenirGradeLePlusEleve(interaction.member), inline: true },
            { name: 'Horodatage', value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: false }
        )
        .setFooter({ text: 'Division Vanguard — Système de tickets' })
        .setTimestamp();

    // Nouveaux boutons
    const boutons = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId('ticket_prendre_en_charge')
            .setLabel('Pris en charge')
            .setStyle(ButtonStyle.Success)
            .setDisabled(true),
        new ButtonBuilder()
            .setCustomId('ticket_fermer')
            .setLabel('Fermer le ticket')
            .setStyle(ButtonStyle.Danger),
        new ButtonBuilder()
            .setCustomId('ticket_reouvrir')
            .setLabel('Réouvrir')
            .setStyle(ButtonStyle.Secondary)
            .setDisabled(true)
    );

    try {
        // Modifier le message original
        const messages = await interaction.channel.messages.fetch({ limit: 10 });
        const messageOriginal = messages.find(m => m.embeds.some(e => e.title?.includes('TICKET')));

        if (messageOriginal) {
            await messageOriginal.edit({
                embeds: [embed],
                components: [boutons]
            });
        } else {
            await interaction.channel.send({ embeds: [embed], components: [boutons] });
        }

        await interaction.editReply({
            content: `[SUCCÈS] Vous avez pris en charge le ticket ${ticket.id}.`
        });

    } catch (erreur) {
        console.error('[TICKET] Erreur prise en charge :', erreur.message);
        await interaction.editReply({
            content: '[ERREUR] Impossible de mettre à jour le ticket.'
        });
    }
}

// ============================================================================
// FERMETURE
// ============================================================================

async function fermerTicket(interaction) {
    await interaction.deferReply({ ephemeral: true });

    if (!estMembreStaff(interaction.member)) {
        return interaction.editReply({
            content: '[ERREUR] Vous devez être membre du staff pour fermer un ticket.'
        });
    }

    const donnees = chargerTickets();
    const ticket = Object.values(donnees.tickets).find(t => t.salonId === interaction.channel.id);

    if (!ticket) {
        return interaction.editReply({
            content: '[ERREUR] Ce salon n\'est pas un ticket valide.'
        });
    }

    if (ticket.statut === 'ferme') {
        return interaction.editReply({
            content: '[ERREUR] Ce ticket est déjà fermé.'
        });
    }

    // Mettre à jour le ticket
    ticket.statut = 'ferme';
    ticket.dateFermeture = new Date().toISOString();
    ticket.fermePar = interaction.user.id;
    sauvegarderTickets(donnees);

    // Embed de fermeture
    const embed = new EmbedBuilder()
        .setColor(0xE74C3C)
        .setTitle('TICKET FERMÉ')
        .setDescription(`Ce ticket a été fermé par ${interaction.user}.`)
        .addFields(
            { name: 'Fermé par', value: `${interaction.user.tag}`, inline: true },
            { name: 'Horodatage', value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: true },
            { name: 'Résumé', value: `**Type :** ${ticket.type}\n**Utilisateur :** <@${ticket.utilisateurId}>\n**Responsable :** ${ticket.prisEnChargePar ? `<@${ticket.prisEnChargePar}>` : 'Non pris en charge'}`, inline: false }
        )
        .setFooter({ text: 'Division Vanguard — Système de tickets' })
        .setTimestamp();

    // Boutons
    const boutons = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId('ticket_prendre_en_charge')
            .setLabel('Prendre en charge')
            .setStyle(ButtonStyle.Success)
            .setDisabled(true),
        new ButtonBuilder()
            .setCustomId('ticket_fermer')
            .setLabel('Fermé')
            .setStyle(ButtonStyle.Danger)
            .setDisabled(true),
        new ButtonBuilder()
            .setCustomId('ticket_reouvrir')
            .setLabel('Réouvrir')
            .setStyle(ButtonStyle.Secondary)
    );

    try {
        await interaction.channel.send({ embeds: [embed], components: [boutons] });

        await interaction.editReply({
            content: `[SUCCÈS] Le ticket ${ticket.id} a été fermé. Le salon sera supprimé dans 10 secondes.`
        });

        // Supprimer le salon après 10 secondes
        setTimeout(async () => {
            try {
                const salon = interaction.guild.channels.cache.get(ticket.salonId);
                if (salon) {
                    await salon.delete(`Ticket ${ticket.id} fermé par ${interaction.user.tag}`);
                }
            } catch (erreur) {
                console.error('[TICKET] Erreur suppression salon :', erreur.message);
            }
        }, 10000);

    } catch (erreur) {
        console.error('[TICKET] Erreur fermeture :', erreur.message);
        await interaction.editReply({
            content: '[ERREUR] Impossible de fermer le ticket.'
        });
    }
}

// ============================================================================
// RÉOUVERTURE
// ============================================================================

async function reouvrirTicket(interaction) {
    await interaction.deferReply({ ephemeral: true });

    if (!estMembreStaff(interaction.member)) {
        return interaction.editReply({
            content: '[ERREUR] Vous devez être membre du staff pour réouvrir un ticket.'
        });
    }

    const donnees = chargerTickets();
    const ticket = Object.values(donnees.tickets).find(t => t.salonId === interaction.channel.id);

    if (!ticket) {
        return interaction.editReply({
            content: '[ERREUR] Ce salon n\'est pas un ticket valide.'
        });
    }

    if (ticket.statut !== 'ferme') {
        return interaction.editReply({
            content: '[ERREUR] Ce ticket n\'est pas fermé.'
        });
    }

    // Mettre à jour le ticket
    ticket.statut = 'ouvert';
    ticket.prisEnChargePar = null;
    delete ticket.dateFermeture;
    delete ticket.fermePar;
    sauvegarderTickets(donnees);

    // Embed de réouverture
    const embed = new EmbedBuilder()
        .setColor(0x3498DB)
        .setTitle('TICKET RÉOUVERT')
        .setDescription(`Ce ticket a été réouvert par ${interaction.user}.`)
        .addFields(
            { name: 'Réouvert par', value: `${interaction.user.tag}`, inline: true },
            { name: 'Horodatage', value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: true }
        )
        .setFooter({ text: 'Division Vanguard — Système de tickets' })
        .setTimestamp();

    // Boutons
    const boutons = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId('ticket_prendre_en_charge')
            .setLabel('Prendre en charge')
            .setStyle(ButtonStyle.Success),
        new ButtonBuilder()
            .setCustomId('ticket_fermer')
            .setLabel('Fermer le ticket')
            .setStyle(ButtonStyle.Danger),
        new ButtonBuilder()
            .setCustomId('ticket_reouvrir')
            .setLabel('Réouvrir')
            .setStyle(ButtonStyle.Secondary)
            .setDisabled(true)
    );

    try {
        await interaction.channel.send({ embeds: [embed], components: [boutons] });

        await interaction.editReply({
            content: `[SUCCÈS] Le ticket ${ticket.id} a été réouvert.`
        });

    } catch (erreur) {
        console.error('[TICKET] Erreur réouverture :', erreur.message);
        await interaction.editReply({
            content: '[ERREUR] Impossible de réouvrir le ticket.'
        });
    }
}

// ============================================================================
// GESTION DES BOUTONS
// ============================================================================

async function handleButton(interaction, client) {
    const customId = interaction.customId;

    switch (customId) {
        case 'ticket_prendre_en_charge':
            await prendreEnCharge(interaction);
            break;
        case 'ticket_fermer':
            await fermerTicket(interaction);
            break;
        case 'ticket_reouvrir':
            await reouvrirTicket(interaction);
            break;
        default:
            console.warn(`[TICKET] Bouton inconnu : ${customId}`);
    }
}

// ============================================================================
// COMMANDE PRINCIPALE
// ============================================================================

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ticket')
        .setDescription('Système de gestion des tickets')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
        .setDMPermission(false)
        .addSubcommand(sub =>
            sub.setName('creer')
                .setDescription('Créer un nouveau ticket')
                .addStringOption(opt =>
                    opt.setName('type')
                        .setDescription('Type de ticket')
                        .setRequired(true)
                        .addChoices(
                            { name: 'Support', value: 'Support' },
                            { name: 'Rendez-vous', value: 'Rendez-vous' },
                            { name: 'Signalement', value: 'Signalement' },
                            { name: 'Question', value: 'Question' },
                            { name: 'Autre', value: 'Autre' }
                        )
                )
                .addStringOption(opt =>
                    opt.setName('raison')
                        .setDescription('Raison du ticket')
                        .setRequired(false)
                )
        )
        .addSubcommand(sub =>
            sub.setName('fermer')
                .setDescription('Fermer le ticket actuel')
        )
        .addSubcommand(sub =>
            sub.setName('statut')
                .setDescription('Voir le statut de vos tickets')
        ),

    async execute(interaction, client) {
        const sousCommande = interaction.options.getSubcommand();

        switch (sousCommande) {
            case 'creer': {
                const type = interaction.options.getString('type');
                const raison = interaction.options.getString('raison');
                await creerTicket(interaction, type, raison);
                break;
            }

            case 'fermer': {
                if (!estMembreStaff(interaction.member)) {
                    return interaction.reply({
                        content: '[ERREUR] Vous devez être membre du staff pour fermer un ticket.',
                        ephemeral: true
                    });
                }
                await fermerTicket(interaction);
                break;
            }

            case 'statut': {
                const donnees = chargerTickets();
                const ticketsUtilisateur = Object.values(donnees.tickets).filter(
                    t => t.utilisateurId === interaction.user.id
                );

                if (ticketsUtilisateur.length === 0) {
                    return interaction.reply({
                        content: '[INFORMATION] Vous n\'avez aucun ticket.',
                        ephemeral: true
                    });
                }

                const embed = new EmbedBuilder()
                    .setColor(0x3498DB)
                    .setTitle('VOS TICKETS')
                    .setDescription(`Vous avez ${ticketsUtilisateur.length} ticket(s).`)
                    .setFooter({ text: 'Division Vanguard — Système de tickets' })
                    .setTimestamp();

                ticketsUtilisateur.forEach(ticket => {
                    const statut = ticket.statut === 'ouvert' ? '🟢 Ouvert' : '🔴 Fermé';
                    const salon = interaction.guild.channels.cache.get(ticket.salonId);
                    const mentionSalon = salon ? salon.toString() : 'Salon supprimé';

                    embed.addFields({
                        name: `${ticket.id} — ${ticket.type}`,
                        value: `**Statut :** ${statut}\n**Salon :** ${mentionSalon}\n**Créé le :** <t:${Math.floor(new Date(ticket.dateCreation).getTime() / 1000)}:R>`,
                        inline: false
                    });
                });

                await interaction.reply({ embeds: [embed], ephemeral: true });
                break;
            }
        }
    },

    handleButton,

    async handleModal(interaction, client) {
        console.log('[TICKET] Modal reçu :', interaction.customId);
    },

    async handleSelectMenu(interaction, client) {
        console.log('[TICKET] Menu reçu :', interaction.customId);
    }
};
