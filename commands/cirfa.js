'use strict';

const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    EmbedBuilder
} = require('discord.js');

// Rôles autorisés à utiliser la commande
const ROLES_CIRFA = [
    '1503124531391365203', // CIRFA (bot)
    '1504628622969798787', // Centre d'Information et de Recrutement des Forces Armées
    '1507547514264485969'  // CIRFA spécialité
];

// Fonction pour vérifier si le membre a un rôle CIRFA
function aRoleCIRFA(membre) {
    if (!membre) return false;
    return membre.roles.cache.some(role => ROLES_CIRFA.includes(role.id));
}

// ============================================================================
// PARTIE 1 : PROCÉDURE DE RECRUTEMENT
// ============================================================================

function creerEmbedsPartie1() {
    const embeds = [];

    // EMBED 1 : Introduction au CIRFA
    embeds.push(new EmbedBuilder()
        .setColor(0x2B3A55)
        .setTitle('PROCÉDURE DE RECRUTEMENT — CIRFA | DIVISION VANGUARD')
        .setDescription('Le Centre d\'Information et de Recrutement des Forces Armées (CIRFA) est chargé d\'accueillir, d\'informer et de recruter les nouveaux membres souhaitant rejoindre la Division Vanguard.\n\nCe document détaille l\'intégralité de la procédure de recrutement, de la prise de contact jusqu\'à l\'intégration du nouveau militaire.')
        .addFields(
            { name: 'Rôle du recruteur', value: 'Prendre en charge les candidats, réaliser l\'entretien oral, évaluer le profil et orienter le candidat vers les formations adaptées.', inline: false },
            { name: 'Objectif', value: 'Recruter des membres motivés, disciplinés et compatibles avec les valeurs de la Division : Excellence, Discipline, Cohésion.', inline: false }
        )
        .setFooter({ text: 'Division Vanguard — CIRFA — Partie 1/9' })
        .setTimestamp()
    );

    // EMBED 2 : Étape 1 — Prise de contact
    embeds.push(new EmbedBuilder()
        .setColor(0x2B3A55)
        .setTitle('ÉTAPE 1 — PRISE DE CONTACT')
        .setDescription('Lorsqu\'un candidat ouvre un ticket dans le salon de prise de rendez-vous, le recruteur doit initier la procédure.')
        .addFields(
            { name: 'Actions du recruteur', value: '1. Se présenter en indiquant son nom et son grade\n2. Expliquer qu\'il sera chargé de réaliser l\'entretien oral\n3. Demander les disponibilités du candidat\n4. Convenir d\'une date et d\'une heure pour l\'entretien', inline: false },
            { name: 'Message type', value: '« Bonjour, je me présente, [Nom], [Grade] au sein de la Division Vanguard. Je serai chargé de réaliser votre entretien oral dans le cadre de votre recrutement.\n\nQuelles sont vos disponibilités afin que nous puissions convenir d\'une date et d\'une heure pour procéder à votre entretien ? »', inline: false },
            { name: 'Lieu de l\'entretien', value: 'L\'entretien oral se déroule dans l\'un des salons vocaux de formation : Vocal-Formation-I ou Vocal-Formation-II.', inline: false }
        )
        .setFooter({ text: 'Division Vanguard — CIRFA — Partie 2/9' })
        .setTimestamp()
    );

    // EMBED 3 : Étape 2 — Choix du statut d'engagement
    embeds.push(new EmbedBuilder()
        .setColor(0x2B3A55)
        .setTitle('ÉTAPE 2 — CHOIX DU STATUT D\'ENGAGEMENT')
        .setDescription('Avant l\'entretien, le candidat doit choisir entre deux statuts. Le recruteur doit expliquer clairement les implications de chaque option.')
        .addFields(
            { name: 'ENGAGÉ VOLONTAIRE [EVI]', value: '• Aucune obligation de présence régulière\n• Peut participer aux opérations selon ses disponibilités\n• Idéal pour les membres avec un emploi du temps variable\n• Grade initial : Engagé Volontaire Initial [EVI]\n• Progression plus lente mais sans contrainte', inline: false },
            { name: 'SOLDAT [SDT]', value: '• Obligation de participation régulière aux opérations\n• Doit participer activement aux activités de la Division\n• Risque de renvoi après 1 à 2 semaines d\'inactivité (avec préavis)\n• Grade initial : Soldat [SDT]\n• Avantage : Progression plus rapide par le système de mérite', inline: false },
            { name: 'Responsabilité du recruteur', value: 'Le recruteur doit s\'assurer que le candidat comprend parfaitement les engagements liés à chaque statut avant de faire son choix. Ce choix est déterminant pour la suite du parcours.', inline: false }
        )
        .setFooter({ text: 'Division Vanguard — CIRFA — Partie 3/9' })
        .setTimestamp()
    );

    // EMBED 4 : Étape 3 — Entretien oral
    embeds.push(new EmbedBuilder()
        .setColor(0x2B3A55)
        .setTitle('ÉTAPE 3 — ENTRETIEN ORAL')
        .setDescription('Une fois le rendez-vous fixé, le recruteur pose les questions suivantes au candidat lors de l\'entretien vocal.')
        .addFields(
            { name: 'Questions d\'expérience', value: '1. Depuis combien de temps jouez-vous à BRM5 ?\n2. Quel est votre niveau actuel sur le jeu ?\n3. Connaissez-vous les différentes factions de BRM5 ?\n4. Avez-vous déjà participé à des opérations militaires sur le jeu ?', inline: false },
            { name: 'Questions de roleplay', value: '5. Avez-vous déjà pratiqué le Roleplay sur Roblox ?\n6. Avez-vous déjà été membre d\'un groupe militaire RP ?\n7. Avez-vous déjà occupé un poste à responsabilités dans un groupe ?', inline: false },
            { name: 'Questions de motivation', value: '8. Quelles sont vos disponibilités ? (jours et heures)\n9. Pourquoi souhaitez-vous rejoindre la Division Vanguard ?\n10. Quel statut avez-vous choisi : Engagé Volontaire ou Soldat ?', inline: false }
        )
        .setFooter({ text: 'Division Vanguard — CIRFA — Partie 4/9' })
        .setTimestamp()
    );

    // EMBED 5 : Étape 4 — Grille d'évaluation
    embeds.push(new EmbedBuilder()
        .setColor(0x2B3A55)
        .setTitle('ÉTAPE 4 — GRILLE D\'ÉVALUATION')
        .setDescription('Le recruteur remplit la grille d\'évaluation ci-dessous après l\'entretien. Cette grille est uniquement informative et ne constitue pas un critère d\'acceptation ou de refus.')
        .addFields(
            { name: 'Critères d\'évaluation (note sur 25)', value: '• Expérience sur BRM5 : __/5\n• Connaissance du jeu : __/5\n• Expérience en Roleplay : __/5\n• Expérience militaire RP : __/5\n• Connaissance des factions : __/5', inline: false },
            { name: 'Niveaux généraux', value: '• 20 à 25 : Très expérimenté\n• 15 à 19 : Expérimenté\n• 10 à 14 : Intermédiaire\n• 5 à 9 : Débutant\n• 0 à 4 : Nouveau joueur', inline: false },
            { name: 'Informations à consigner', value: '• Candidat : [Nom Discord]\n• Statut choisi : [EV / SDT]\n• Recruteur : [Nom du recruteur]\n• Grade du recruteur : [Grade]\n• Date de l\'entretien : [Date]\n• Commentaires du recruteur : [Observations]', inline: false },
            { name: 'Important', value: 'Tous les candidats peuvent poursuivre leur recrutement, peu importe leur score. La grille sert uniquement à adapter l\'accompagnement et les futures formations.', inline: false }
        )
        .setFooter({ text: 'Division Vanguard — CIRFA — Partie 5/9' })
        .setTimestamp()
    );

    // EMBED 6 : Étape 5 — Validation et intégration
    embeds.push(new EmbedBuilder()
        .setColor(0x2B3A55)
        .setTitle('ÉTAPE 5 — VALIDATION ET INTÉGRATION')
        .setDescription('Après l\'entretien, le recruteur fait un rapport à l\'État-Major dans le salon rapports-cirfa.')
        .addFields(
            { name: 'Processus de validation', value: '1. Le recruteur rédige un rapport complet sur le candidat\n2. L\'État-Major examine le rapport et valide ou non le recrutement\n3. Si accepté, le candidat est informé de son intégration', inline: false },
            { name: 'Attributions lors de l\'intégration', value: '• Attribution du rôle « Nouveaux Arrivants »\n• Attribution du grade correspondant au statut choisi (EVI ou SDT)\n• Accès aux salons de formation\n• Attribution d\'un mentor pour accompagner le nouveau membre', inline: false },
            { name: 'Formation initiale obligatoire', value: 'Avant de participer aux opérations, le nouveau membre doit compléter la formation initiale qui couvre :\n• Présentation de la Division (histoire, valeurs, structure)\n• Prise en main des outils Discord\n• Formation militaire de base (hiérarchie, protocoles)\n• Évaluation finale validant le grade de Soldat', inline: false }
        )
        .setFooter({ text: 'Division Vanguard — CIRFA — Partie 6/9' })
        .setTimestamp()
    );

    // EMBED 7 : Système de promotion par mérite
    embeds.push(new EmbedBuilder()
        .setColor(0x2B3A55)
        .setTitle('SYSTÈME DE PROMOTION PAR MÉRITE')
        .setDescription('Les promotions au sein de la Division Vanguard se font exclusivement par mérite, et non par ancienneté seule.')
        .addFields(
            { name: 'Pour les Soldats [SDT]', value: '1. Participation obligatoire : minimum 2 opérations pour être éligible à une promotion\n2. Rencontre avec l\'État-Major après les 2 OP pour évaluer :\n   • La performance lors des opérations\n   • Le comportement et l\'attitude\n   • La compréhension des protocoles\n   • La motivation et l\'engagement\n3. Décision de promotion par l\'État-Major\n4. Accès aux opérations de niveau supérieur', inline: false },
            { name: 'Pour les Engagés Volontaires [EVI]', value: '• Pas de contrainte de participation\n• Les promotions sont possibles mais plus lentes\n• Peuvent passer au statut Soldat à tout moment s\'ils souhaitent s\'engager davantage', inline: false },
            { name: 'Critères de promotion', value: '• Performance individuelle et collective\n• Respect de la hiérarchie et des protocoles\n• Assiduité et ponctualité\n• Esprit d\'équipe et cohésion\n• Motivation démontrée', inline: false }
        )
        .setFooter({ text: 'Division Vanguard — CIRFA — Partie 7/9' })
        .setTimestamp()
    );

    // EMBED 8 : Règles d'inactivité
    embeds.push(new EmbedBuilder()
        .setColor(0x2B3A55)
        .setTitle('RÈGLES D\'INACTIVITÉ — SOLDATS UNIQUEMENT')
        .setDescription('Les membres ayant choisi le statut Soldat sont soumis à des règles strictes de présence.')
        .addFields(
            { name: 'Échelle d\'avertissement', value: '• 1 semaine d\'inactivité : Premier avertissement envoyé en message privé\n• 2 semaines d\'inactivité : Second avertissement avec préavis de renvoi\n• Au-delà de 2 semaines : Renvoi possible de l\'unité', inline: false },
            { name: 'Modèle de préavis de renvoi', value: '« [PRÉAVIS DE RENVOI]\n\nBonjour [Nom],\n\nNous constatons que vous n\'avez pas participé aux activités de la Division Vanguard depuis [X] semaines.\n\nConformément au règlement, les membres ayant choisi le statut Soldat doivent maintenir une participation régulière.\n\nVous avez un délai de [48h/72h] pour justifier votre absence ou reprendre les activités.\n\nPassé ce délai, votre statut sera réévalué et vous pourriez être renvoyé de l\'unité.\n\nCordialement,\nL\'État-Major de la Division Vanguard »', inline: false },
            { name: 'Exceptions', value: 'Les absences justifiées (études, travail, raisons personnelles) doivent être communiquées au préalable via le salon des demandes de permission. Les membres en congé autorisé ne sont pas concernés par ces règles.', inline: false }
        )
        .setFooter({ text: 'Division Vanguard — CIRFA — Partie 8/9' })
        .setTimestamp()
    );

    // EMBED 9 : Professionnalisme et contact
    embeds.push(new EmbedBuilder()
        .setColor(0x2B3A55)
        .setTitle('PROFESSIONNALISME ET CONTACT')
        .setDescription('Le recruteur doit maintenir un comportement exemplaire durant toute la procédure.')
        .addFields(
            { name: 'Devoirs du recruteur', value: '• Rester professionnel, courtois et impartial\n• Prendre en compte les réponses du candidat pour déterminer son profil\n• Orienter le candidat vers les formations adaptées à son niveau\n• Expliquer clairement les responsabilités liées au statut choisi\n• Répondre à toutes les questions du candidat avec patience', inline: false },
            { name: 'Contact et support', value: 'En cas de question ou de problème durant le recrutement :\n• Salon de support : support\n• Ticket privé pour les demandes confidentielles\n• Mention d\'un membre de l\'État-Major en cas d\'urgence', inline: false }
        )
        .setFooter({ text: '« La victoire favorise ceux qui se préparent. » — Division Vanguard — CIRFA — Partie 9/9' })
        .setTimestamp()
    );

    return embeds;
}

// ============================================================================
// PARTIE 2 : DÉROULEMENT EN JEU
// ============================================================================

function creerEmbedsPartie2() {
    const embeds = [];

    // EMBED 1 : Introduction au déroulement en jeu
    embeds.push(new EmbedBuilder()
        .setColor(0x3B4228)
        .setTitle('DÉROULEMENT EN JEU — DIVISION VANGUARD')
        .setDescription('Ce document détaille le fonctionnement des opérations militaires sur BRM5, de la préparation au débriefing. Chaque militaire doit maîtriser ces procédures pour garantir le succès des missions.')
        .addFields(
            { name: 'Objectif', value: 'Assurer des opérations immersives, coordonnées et efficaces, dans le respect de la hiérarchie et des protocoles militaires.', inline: false },
            { name: 'Principe fondamental', value: 'Toute opération suit un cycle précis : planification, briefing, exécution, débriefing, rapport. Chaque étape est essentielle à la réussite collective.', inline: false }
        )
        .setFooter({ text: 'Division Vanguard — Opérations — Partie 1/7' })
        .setTimestamp()
    );

    // EMBED 2 : Briefing avant opération
    embeds.push(new EmbedBuilder()
        .setColor(0x3B4228)
        .setTitle('LE BRIEFING AVANT OPÉRATION')
        .setDescription('Le briefing est la phase préparatoire essentielle avant toute opération. Il se déroule dans le salon vocal dédié.')
        .addFields(
            { name: 'Contenu du briefing', value: '• Présentation de la situation tactique\n• Objectifs de la mission (primaires et secondaires)\n• Déroulement prévu et phases de l\'opération\n• Règles d\'engagement (ROE)\n• Assignations spécifiques par équipe\n• Points de rassemblement et d\'extraction', inline: false },
            { name: 'Rôle du commandant d\'opération', value: 'Le commandant d\'opération (généralement un officier) dirige le briefing et s\'assure que chaque membre a compris sa mission. Les questions sont encouragées et doivent être traitées avant le début de l\'opération.', inline: false },
            { name: 'Préparation individuelle', value: 'Chaque militaire doit :\n• Vérifier son équipement avant le briefing\n• Arriver à l\'heure au point de rassemblement\n• Avoir pris connaissance du plan d\'opération\n• Être prêt à exécuter les ordres', inline: false }
        )
        .setFooter({ text: 'Division Vanguard — Opérations — Partie 2/7' })
        .setTimestamp()
    );

    // EMBED 3 : Déroulement de l'opération
    embeds.push(new EmbedBuilder()
        .setColor(0x3B4228)
        .setTitle('DÉROULEMENT DE L\'OPÉRATION')
        .setDescription('Pendant l\'opération, chaque membre doit respecter strictement les ordres et les protocoles établis.')
        .addFields(
            { name: 'Principes d\'exécution', value: '• Les ordres des supérieurs sont exécutoires immédiatement\n• Chaque membre reste à son poste et remplit sa mission\n• Toute initiative doit être communiquée au commandant\n• La discipline de feu et de mouvement est primordiale', inline: false },
            { name: 'Gestion des imprévus', value: '• Tout incident doit être signalé immédiatement au commandement\n• En cas de contact ennemi non prévu, appliquer les procédures d\'urgence\n• Ne jamais quitter sa position sans autorisation\n• Assurer la couverture mutuelle entre coéquipiers', inline: false },
            { name: 'Communication', value: 'La communication radio doit être claire, concise et respecter les protocoles. Utiliser les termes appropriés et éviter les discussions hors-sujet pendant l\'opération.', inline: false }
        )
        .setFooter({ text: 'Division Vanguard — Opérations — Partie 3/7' })
        .setTimestamp()
    );

    // EMBED 4 : Communication radio
    embeds.push(new EmbedBuilder()
        .setColor(0x3B4228)
        .setTitle('COMMUNICATION RADIO ET PROTOCOLES')
        .setDescription('La communication radio est le système nerveux de toute opération. Elle doit être maîtrisée par tous les militaires.')
        .addFields(
            { name: 'Règles de communication', value: '• Parler clairement et distinctement\n• Utiliser les indicatifs d\'appel attribués\n• Attendre son tour pour parler\n• Éviter les discussions parasites\n• Confirmer la réception des ordres par « Reçu » ou « Compris »', inline: false },
            { name: 'Termes essentiels', value: '• « Contact » : Ennemi repéré\n• « Bleu » : Forces amies\n• « Rouge » : Forces ennemies\n• « KIA » : Tué au combat\n• « WIA » : Blessé au combat\n• « Medevac » : Besoin d\'évacuation médicale\n• « RTB » : Retour à la base\n• « Mission accomplie » : Objectif atteint', inline: false },
            { name: 'Hiérarchie radio', value: 'Les communications suivent la chaîne de commandement. Les informations remontent du terrain vers le commandement, et les ordres descendent du commandement vers les unités.', inline: false }
        )
        .setFooter({ text: 'Division Vanguard — Opérations — Partie 4/7' })
        .setTimestamp()
    );

    // EMBED 5 : Débriefing et rapport
    embeds.push(new EmbedBuilder()
        .setColor(0x3B4228)
        .setTitle('DÉBRIEFING ET RAPPORT D\'APRÈS-ACTION')
        .setDescription('Après chaque opération, un débriefing est organisé pour évaluer la performance et tirer les leçons de la mission.')
        .addFields(
            { name: 'Déroulement du débriefing', value: '• Retour au calme et rassemblement des unités\n• Compte-rendu de chaque équipe\n• Analyse des points forts et des axes d\'amélioration\n• Questions et retours d\'expérience\n• Annonces pour les prochaines opérations', inline: false },
            { name: 'Rapport d\'après-action (AAR)', value: 'Chaque membre doit soumettre un rapport écrit dans le salon dédié. Ce rapport comprend :\n• Date et heure de l\'opération\n• Rôle tenu pendant la mission\n• Points positifs identifiés\n• Points à améliorer\n• Suggestions pour les futures opérations', inline: false },
            { name: 'Importance du rapport', value: 'Les rapports d\'après-action sont essentiels pour :\n• Évaluer les performances individuelles\n• Améliorer les tactiques et procédures\n• Préparer les futures opérations\n• Documenter l\'historique de la Division', inline: false }
        )
        .setFooter({ text: 'Division Vanguard — Opérations — Partie 5/7' })
        .setTimestamp()
    );

    // EMBED 6 : Progression en jeu
    embeds.push(new EmbedBuilder()
        .setColor(0x3B4228)
        .setTitle('PROGRESSION EN JEU ET SPÉCIALISATIONS')
        .setDescription('La progression au sein de la Division se fait par étapes, en fonction des performances et de l\'engagement de chaque membre.')
        .addFields(
            { name: 'Parcours de progression', value: '1. Formation initiale obligatoire\n2. Première opération en tant qu\'observateur ou soutien\n3. Participation active aux opérations régulières\n4. Évaluation par l\'État-Major\n5. Promotion et accès aux opérations de niveau supérieur\n6. Possibilité de se spécialiser', inline: false },
            { name: 'Spécialisations disponibles', value: 'Après avoir atteint un certain niveau, les membres peuvent se spécialiser :\n• Pilote : Transport et appui aérien\n• Forces Spéciales : Opérations à haut risque\n• Médecin : Soutien médical sur le terrain\n• Sniper Élite : Tir de précision\n• Opérateur Mission : Coordination tactique', inline: false },
            { name: 'Conditions d\'accès aux spécialisations', value: '• Grade minimum requis (variable selon la spécialité)\n• Avoir complété les formations de base\n• Réussir l\'examen spécifique de la spécialité\n• Faire preuve de leadership et de maturité', inline: false }
        )
        .setFooter({ text: 'Division Vanguard — Opérations — Partie 6/7' })
        .setTimestamp()
    );

    // EMBED 7 : Règles d'engagement
    embeds.push(new EmbedBuilder()
        .setColor(0x3B4228)
        .setTitle('RÈGLES D\'ENGAGEMENT ET CONDUITE')
        .setDescription('Les règles d\'engagement (ROE) définissent le cadre dans lequel les militaires peuvent utiliser la force pendant les opérations.')
        .addFields(
            { name: 'Principes fondamentaux', value: '• Ne tirer qu\'en cas de menace confirmée\n• Identifier clairement la cible avant d\'engager le combat\n• Respecter les civils et les infrastructures non-militaires\n• Ne jamais utiliser une force excessive\n• Rendre des comptes sur chaque engagement', inline: false },
            { name: 'Conduite exemplaire', value: '• Respect absolu des coéquipiers et des adversaires\n• Pas de comportement toxique ou irrespectueux\n• Pas de triche, de glitch ou d\'équipement non autorisé\n• Représenter dignement la Division Vanguard\n• Accepter les décisions du commandement', inline: false },
            { name: 'Sanctions en opération', value: 'Tout manquement aux règles d\'engagement ou à la conduite exemplaire entraîne des sanctions pouvant aller de l\'avertissement à l\'exclusion définitive, selon la gravité de la faute.', inline: false }
        )
        .setFooter({ text: '« Excellence, Discipline, Cohésion. » — Division Vanguard — Opérations — Partie 7/7' })
        .setTimestamp()
    );

    return embeds;
}

// ============================================================================
// COMMANDE PRINCIPALE
// ============================================================================

module.exports = {
    data: new SlashCommandBuilder()
        .setName('cirfa')
        .setDescription('Envoyer les procédures du CIRFA (réservé aux recruteurs)')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .setDMPermission(false)
        .addSubcommand(sub =>
            sub.setName('partie1')
                .setDescription('Envoyer la Partie 1 : Procédure de recrutement')
        )
        .addSubcommand(sub =>
            sub.setName('partie2')
                .setDescription('Envoyer la Partie 2 : Déroulement en jeu')
        ),

    async execute(interaction) {
        // Vérification du rôle CIRFA
        if (!aRoleCIRFA(interaction.member)) {
            return interaction.reply({
                content: '[ERREUR] Vous devez posséder un rôle du CIRFA pour utiliser cette commande.',
                ephemeral: true
            });
        }

        const sousCommande = interaction.options.getSubcommand();

        await interaction.deferReply({ ephemeral: true });

        try {
            if (sousCommande === 'partie1') {
                const embeds = creerEmbedsPartie1();
                
                // Envoi des embeds un par un avec un petit délai
                for (let i = 0; i < embeds.length; i++) {
                    await interaction.channel.send({ embeds: [embeds[i]] });
                    // Petit délai pour éviter le rate limit
                    await new Promise(resolve => setTimeout(resolve, 500));
                }

                await interaction.editReply({
                    content: '[SUCCÈS] La Partie 1 (Procédure de recrutement) a été envoyée avec succès dans ce salon. 9 embeds publiés.'
                });
            }
            else if (sousCommande === 'partie2') {
                const embeds = creerEmbedsPartie2();
                
                // Envoi des embeds un par un avec un petit délai
                for (let i = 0; i < embeds.length; i++) {
                    await interaction.channel.send({ embeds: [embeds[i]] });
                    // Petit délai pour éviter le rate limit
                    await new Promise(resolve => setTimeout(resolve, 500));
                }

                await interaction.editReply({
                    content: '[SUCCÈS] La Partie 2 (Déroulement en jeu) a été envoyée avec succès dans ce salon. 7 embeds publiés.'
                });
            }
        } catch (erreur) {
            console.error('[CIRFA] Erreur lors de l\'envoi :', erreur.message);
            await interaction.editReply({
                content: '[ERREUR] Impossible d\'envoyer les embeds. Vérifiez les permissions du bot dans ce salon.'
            });
        }
    }
};
