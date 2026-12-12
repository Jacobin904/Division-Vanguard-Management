'use strict';

const {
    SlashCommandBuilder,
    PermissionFlagsBits,
    ChannelType,
    AttachmentBuilder,
    EmbedBuilder
} = require('discord.js');

// ============================================================================
// CONFIGURATION
// ============================================================================

const ROLES = {
    STAFF: [
        '1502329914224017710', // Fondation
        '1502321921113460827', // Administrateur
        '1502321894462980257', // Manager de Communauté (à supprimer)
        '1502321920652345484'  // Directeur (à supprimer)
    ],
    OFFICIER: [
        '1502321913169707089',
        '1502321912314073251',
        '1502321911433138387',
        '1502321910665580745',
        '1502321909596033156',
        '1502321908966887424',
        '1502321908182552647',
        '1502321907431637132',
        '1502321906353701025',
        '1569021434125357056',
        '1502321905212985475'
    ],
    SOUS_OFFICIER: [
        '1502321904026124438',
        '1502321903333806225',
        '1502321902020984842',
        '1502321900779737200',
        '1502321899751866550'
    ],
    MILITAIRE: [
        '1569022303034146886',
        '1502321898350972980',
        '1502321897147203654',
        '1569022882288378017',
        '1502321896212009001',
        '1502472415127666780'
    ],
    SPECIALITES: [
        '1502321914516078652',
        '1502321915962986516',
        '1502321916692926695',
        '1502321917535715328',
        '1502321918387425450',
        '1502321919662493758'
    ],
    CIRFA: [
        '1503124531391365203',
        '1507547514264485969',
        '1504628622969798787'
    ],
    NOUVEAUX_ARRIVANTS: '1503483501113249792',
    BOT: '1503484181735276605'
};

const TOUS_MILITAIRES = [
    ...ROLES.OFFICIER,
    ...ROLES.SOUS_OFFICIER,
    ...ROLES.MILITAIRE,
    ...ROLES.SPECIALITES
];

const HAUT_COMMANDMENT = [
    ...ROLES.STAFF.slice(0, 2), // Fondation + Administrateur seulement
    ...ROLES.OFFICIER.slice(0, 7)
];

// Rôles à déplacer tout en bas de la hiérarchie
const ROLES_A_SUPPRIMER = [
    '1502321894462980257', // Manager de Communauté
    '1502321920652345484'  // Directeur
];

// Fondateurs à vérifier
const FONDATEURS = [
    { id: '1281784488854159421', nom: 'jacobin904' },
    { id: '1416237976043786323', nom: 'Bibibopm' },
    { id: '1413301937067003914', nom: 'Felix' }
];

const ID_ROLE_FONDATION = '1502329914224017710';

// Structure attendue des salons (catégorie → salons)
const STRUCTURE_SALONS = {
    'information rp': [
        { nom: '📕┃règles-du-serveur', type: 'texte' },
        { nom: '📣┃annonces', type: 'annonces' },
        { nom: '🥇┃présentation', type: 'texte' },
        { nom: '📗┃lore-brm5-roblox', type: 'texte' },
        { nom: '📙┃faq', type: 'texte' },
        { nom: '🔗┃liens-utiles', type: 'texte' }
    ],
    'aide recrues': [
        { nom: '➕┃information', type: 'texte' },
        { nom: '📄┃prendre-rendez-vous', type: 'texte' },
        { nom: '🌍┃général-recrue', type: 'texte' },
        { nom: 'Vocal Formation I', type: 'vocal' },
        { nom: 'Vocal Formation II', type: 'vocal' }
    ],
    'communication generale': [
        { nom: '🌍┃général', type: 'texte' },
        { nom: '🌐┃hors-sujet', type: 'texte' },
        { nom: '🎟️┃partage-média-clips', type: 'texte' },
        { nom: '⭐┃félicitations', type: 'texte' },
        { nom: '❔┃suggestions', type: 'forum' },
        { nom: '🌞┃support', type: 'texte' },
        { nom: '🤝┃partenariat', type: 'texte' },
        { nom: '📡┃notre-pub', type: 'texte' }
    ],
    'operations militaires': [
        { nom: '📢┃ordres-opération', type: 'texte' },
        { nom: '📋┃planning-opérations', type: 'texte' },
        { nom: '📝┃rapports-mission', type: 'texte' },
        { nom: '📖┃protocole', type: 'forum' },
        { nom: '🎖️┃conseil-officiers', type: 'texte' }
    ],
    'unites speciales': [
        { nom: '🚁┃pilotes', type: 'texte' },
        { nom: '🎯┃forces-spéciales', type: 'texte' },
        { nom: '⚕️┃médecins', type: 'texte' },
        { nom: '🎯┃snipers-élite', type: 'texte' },
        { nom: '📡┃opérateurs-mission', type: 'texte' }
    ],
    'formation et entrainement': [
        { nom: '🎓┃académie-militaire', type: 'texte' },
        { nom: '🎭┃guides-tactiques', type: 'texte' },
        { nom: '🎮┃entraînement-brm5', type: 'texte' },
        { nom: '🖱️┃résultats-formation', type: 'texte' }
    ],
    'salons vocaux': [
        { nom: '🎙️┃vocal-général', type: 'vocal' },
        { nom: '🎙️┃vocal-administration', type: 'vocal' },
        { nom: '🎙️┃vocal-état-major', type: 'vocal' },
        { nom: '🎙️┃vocal-commandement', type: 'vocal' },
        { nom: '🎙️┃vocal-pilotes', type: 'vocal' },
        { nom: '🎙️┃vocal-forces-spéc', type: 'vocal' },
        { nom: '🎙️┃vocal-opérations', type: 'vocal' }
    ],
    'administration interne': [
        { nom: 'procédure-de-recrutement-cirfa', type: 'texte' },
        { nom: 'logs-bot', type: 'texte' },
        { nom: 'config-serveur', type: 'texte' },
        { nom: 'tickets-internes', type: 'texte' },
        { nom: 'uptime-robot', type: 'texte' }
    ],
    'etat major': [
        { nom: 'statistiques', type: 'texte' },
        { nom: 'documents-internes', type: 'texte' },
        { nom: 'discussions-état-major', type: 'texte' },
        { nom: 'registre-promotions', type: 'texte' },
        { nom: 'sanctions-disciplinaires', type: 'texte' },
        { nom: 'décisions-stratégiques', type: 'texte' },
        { nom: 'staff-général', type: 'texte' }
    ]
};

// ============================================================================
// FONCTIONS UTILITAIRES
// ============================================================================

function normaliser(texte) {
    return String(texte || '')
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();
}

function contient(texte, morceaux) {
    return morceaux.some((morceau) => texte.includes(normaliser(morceau)));
}

function unique(ids) {
    return [...new Set(ids.filter(Boolean))];
}

function estFil(salon) {
    return salon.isThread?.() ||
           salon.type === ChannelType.PublicThread ||
           salon.type === ChannelType.PrivateThread ||
           salon.type === ChannelType.AnnouncementThread;
}

function nomCategorie(salon, guild) {
    if (salon.type === ChannelType.GuildCategory) {
        return normaliser(salon.name);
    }
    if (!salon.parentId) return '';
    const parent = guild.channels.cache.get(salon.parentId);
    return normaliser(parent?.name || '');
}

function nomSalon(salon) {
    return normaliser(salon.name);
}

// ============================================================================
// REPOSITIONNEMENT DES RÔLES
// ============================================================================

async function repositionnerRoles(guild, rapport) {
    try {
        rapport.push('[ROLES] Début du repositionnement des rôles...');
        
        // Ordre des rôles à repositionner (du plus haut au plus bas)
        const ordreRoles = [
            '1502329914224017710', // Fondation
            '1502321921113460827', // Administrateur
            '1502321913169707089', // Général d'Armée
            '1502321912314073251', // Général de Corps d'Armée
            '1502321911433138387', // Général de Division
            '1502321910665580745'  // Général de Brigade
        ];

        const roles = guild.roles.cache;
        
        // Déplacer les rôles à supprimer tout en bas
        for (const roleId of ROLES_A_SUPPRIMER) {
            const role = roles.get(roleId);
            if (role) {
                try {
                    await role.setPosition(0);
                    rapport.push(`[ROLES] Rôle "${role.name}" déplacé tout en bas de la hiérarchie`);
                } catch (erreur) {
                    rapport.push(`[ROLES] Erreur déplacement "${role.name}" : ${erreur.message}`);
                }
            }
        }

        // Repositionner les rôles principaux
        let positionActuelle = 1;
        for (const roleId of ordreRoles) {
            const role = roles.get(roleId);
            if (role) {
                if (role.position !== positionActuelle) {
                    try {
                        await role.setPosition(positionActuelle);
                        rapport.push(`[ROLES] Rôle "${role.name}" repositionné à la position ${positionActuelle}`);
                    } catch (erreur) {
                        rapport.push(`[ROLES] Erreur repositionnement "${role.name}" : ${erreur.message}`);
                    }
                }
                positionActuelle++;
            }
        }
        rapport.push('[ROLES] Repositionnement des rôles terminé.');
    } catch (erreur) {
        rapport.push(`[ROLES] Erreur critique : ${erreur.message}`);
    }
}

// ============================================================================
// RENOMMAGE ET ORGANISATION DES SALONS
// ============================================================================

async function organiserSalons(guild, rapport) {
    try {
        rapport.push('[SALONS] Début de l\'organisation des salons...');
        
        await guild.channels.fetch();
        
        const categories = guild.channels.cache.filter(c => c.type === ChannelType.GuildCategory);
        const salons = guild.channels.cache.filter(c => !estFil(c) && c.type !== ChannelType.GuildCategory);
        
        // Liste de tous les noms de salons attendus
        const nomsAttendues = new Set();
        for (const catNom in STRUCTURE_SALONS) {
            for (const salon of STRUCTURE_SALONS[catNom]) {
                nomsAttendues.add(normaliser(salon.nom));
            }
        }
        
        // Déplacer les salons qui ne sont pas dans la liste attendue hors catégorie
        let salonsDeplaces = 0;
        for (const salon of salons.values()) {
            const nomNormalise = normaliser(salon.name);
            if (!nomsAttendues.has(nomNormalise)) {
                try {
                    await salon.setParent(null);
                    rapport.push(`[SALONS] Salon "${salon.name}" déplacé hors catégorie`);
                    salonsDeplaces++;
                } catch (erreur) {
                    rapport.push(`[SALONS] Erreur déplacement "${salon.name}" : ${erreur.message}`);
                }
            }
        }
        rapport.push(`[SALONS] ${salonsDeplaces} salon(s) déplacé(s) hors catégorie.`);
        
        // Renommer et organiser les salons dans leurs catégories
        for (const catNom in STRUCTURE_SALONS) {
            const categorie = categories.find(c => normaliser(c.name).includes(catNom));
            if (!categorie) {
                rapport.push(`[SALONS] Catégorie "${catNom}" introuvable, passage au suivant.`);
                continue;
            }
            
            for (const salonAttendu of STRUCTURE_SALONS[catNom]) {
                // Chercher un salon existant qui correspond
                const salonExistant = salons.find(s => {
                    const nomNorm = normaliser(s.name);
                    const nomAttenduNorm = normaliser(salonAttendu.nom);
                    return nomNorm === nomAttenduNorm || 
                           nomNorm.replace(/[|┃]/g, '').trim() === nomAttenduNorm.replace(/[|┃]/g, '').trim();
                });
                
                if (salonExistant) {
                    // Renommer si nécessaire
                    if (salonExistant.name !== salonAttendu.nom) {
                        try {
                            await salonExistant.setName(salonAttendu.nom);
                            rapport.push(`[SALONS] Salon renommé : "${salonExistant.name}" → "${salonAttendu.nom}"`);
                        } catch (erreur) {
                            rapport.push(`[SALONS] Erreur renommage "${salonAttendu.nom}" : ${erreur.message}`);
                        }
                    }
                    
                    // Déplacer dans la bonne catégorie si nécessaire
                    if (salonExistant.parentId !== categorie.id) {
                        try {
                            await salonExistant.setParent(categorie.id);
                            rapport.push(`[SALONS] Salon "${salonAttendu.nom}" déplacé dans "${categorie.name}"`);
                        } catch (erreur) {
                            rapport.push(`[SALONS] Erreur déplacement "${salonAttendu.nom}" : ${erreur.message}`);
                        }
                    }
                } else {
                    // Créer le salon manquant
                    try {
                        let type;
                        switch (salonAttendu.type) {
                            case 'vocal':
                                type = ChannelType.GuildVoice;
                                break;
                            case 'forum':
                                type = ChannelType.GuildForum;
                                break;
                            case 'annonces':
                                type = ChannelType.GuildAnnouncement;
                                break;
                            default:
                                type = ChannelType.GuildText;
                        }
                        
                        await guild.channels.create({
                            name: salonAttendu.nom,
                            type: type,
                            parent: categorie.id
                        });
                        rapport.push(`[SALONS] Salon créé : "${salonAttendu.nom}" dans "${categorie.name}"`);
                    } catch (erreur) {
                        rapport.push(`[SALONS] Erreur création "${salonAttendu.nom}" : ${erreur.message}`);
                    }
                }
            }
        }
        rapport.push('[SALONS] Organisation des salons terminée.');
    } catch (erreur) {
        rapport.push(`[SALONS] Erreur critique : ${erreur.message}`);
    }
}

// ============================================================================
// VÉRIFICATION DES FONDATEURS
// ============================================================================

async function verifierFondateurs(guild, rapport) {
    try {
        rapport.push('[FONDATEURS] Début de la vérification des fondateurs...');
        
        const role = guild.roles.cache.get(ID_ROLE_FONDATION);
        if (!role) {
            rapport.push('[FONDATEURS] ERREUR : Rôle Fondation introuvable.');
            return;
        }

        let attribues = 0, dejaPossede = 0, erreurs = 0;

        for (const fondateur of FONDATEURS) {
            try {
                const membre = await guild.members.fetch(fondateur.id).catch(() => null);

                if (!membre) {
                    rapport.push(`[FONDATEURS] ${fondateur.nom} : INTROUVABLE`);
                    erreurs++;
                    continue;
                }

                if (membre.roles.cache.has(ID_ROLE_FONDATION)) {
                    rapport.push(`[FONDATEURS] ${membre.user.username} : DÉJÀ POSSEDE`);
                    dejaPossede++;
                } else {
                    await membre.roles.add(role, 'Attribution automatique par /fixperms');
                    rapport.push(`[FONDATEURS] ${membre.user.username} : ATTRIBUÉ`);
                    attribues++;
                }
            } catch (erreur) {
                rapport.push(`[FONDATEURS] ${fondateur.nom} : ERREUR - ${erreur.message}`);
                erreurs++;
            }
        }
        
        rapport.push(`[FONDATEURS] Vérification terminée. Attribués : ${attribues}, Déjà possédés : ${dejaPossede}, Erreurs : ${erreures}`);
    } catch (erreur) {
        rapport.push(`[FONDATEURS] Erreur critique : ${erreur.message}`);
    }
}

// ============================================================================
// CONSTRUCTEUR DE PERMISSIONS
// ============================================================================

function creerConstructeurOverwrites(guild) {
    const overwrites = new Map();

    function ajouter(roleId, allow = [], deny = []) {
        if (roleId === guild.id) {
            const role = guild.roles.everyone;
            if (!overwrites.has(role.id)) {
                overwrites.set(role.id, { id: role, allow: new Set(), deny: new Set() });
            }
            const overwrite = overwrites.get(role.id);
            for (const permission of allow) {
                overwrite.allow.add(permission);
                overwrite.deny.delete(permission);
            }
            for (const permission of deny) {
                overwrite.deny.add(permission);
                overwrite.allow.delete(permission);
            }
        } else {
            const role = guild.roles.cache.get(roleId);
            if (!role) return;

            if (!overwrites.has(role.id)) {
                overwrites.set(role.id, { id: role, allow: new Set(), deny: new Set() });
            }

            const overwrite = overwrites.get(role.id);
            for (const permission of allow) {
                overwrite.allow.add(permission);
                overwrite.deny.delete(permission);
            }
            for (const permission of deny) {
                overwrite.deny.add(permission);
                overwrite.allow.delete(permission);
            }
        }
    }

    function ajouterGroupe(ids, allow = [], deny = []) {
        for (const id of unique(ids)) {
            ajouter(id, allow, deny);
        }
    }

    function construire() {
        return [...overwrites.values()].map((overwrite) => ({
            id: overwrite.id,
            allow: [...overwrite.allow],
            deny: [...overwrite.deny]
        }));
    }

    return { ajouter, ajouterGroupe, construire };
}

function staffComplet(builder) {
    builder.ajouterGroupe(ROLES.STAFF.slice(0, 2), [ // Fondation + Administrateur seulement
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.ManageMessages,
        PermissionFlagsBits.ManageThreads,
        PermissionFlagsBits.ManageChannels,
        PermissionFlagsBits.Connect,
        PermissionFlagsBits.Speak,
        PermissionFlagsBits.MuteMembers,
        PermissionFlagsBits.DeafenMembers,
        PermissionFlagsBits.MoveMembers
    ]);
}

function militairesLectureEcriture(builder) {
    builder.ajouterGroupe(TOUS_MILITAIRES, [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.Connect,
        PermissionFlagsBits.Speak
    ]);
}

function militairesLecture(builder) {
    builder.ajouterGroupe(TOUS_MILITAIRES, [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.Connect
    ], [
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.Speak
    ]);
}

// ============================================================================
// MODÈLES DE PERMISSIONS
// ============================================================================

function modeleStaffUniquement(guild) {
    const builder = creerConstructeurOverwrites(guild);
    builder.ajouter(guild.id, [], [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.Connect
    ]);
    staffComplet(builder);
    return builder.construire();
}

function modeleInformationRP(guild) {
    const builder = creerConstructeurOverwrites(guild);
    builder.ajouter(guild.id, [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.ReadMessageHistory
    ], [
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.SendMessagesInThreads,
        PermissionFlagsBits.CreatePublicThreads,
        PermissionFlagsBits.CreatePrivateThreads,
        PermissionFlagsBits.AddReactions
    ]);
    staffComplet(builder);
    return builder.construire();
}

function modeleAideRecrues(salon, guild) {
    const nom = nomSalon(salon);
    const accessibleNouveaux = contient(nom, [
        'prendre rendez vous',
        'information',
        'general recrue',
        'vocal formation'
    ]);

    const builder = creerConstructeurOverwrites(guild);
    builder.ajouter(guild.id, [], [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.Connect
    ]);
    staffComplet(builder);

    builder.ajouterGroupe(ROLES.CIRFA, [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.ManageMessages,
        PermissionFlagsBits.ManageThreads,
        PermissionFlagsBits.ManageChannels,
        PermissionFlagsBits.Connect,
        PermissionFlagsBits.Speak,
        PermissionFlagsBits.MuteMembers
    ]);

    if (accessibleNouveaux) {
        builder.ajouter(ROLES.NOUVEAUX_ARRIVANTS, [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.SendMessages,
            PermissionFlagsBits.ReadMessageHistory,
            PermissionFlagsBits.Connect,
            PermissionFlagsBits.Speak
        ]);
    }

    return builder.construire();
}

function modeleCommunicationGenerale(salon, guild) {
    const nom = nomSalon(salon);
    const lectureSeule = contient(nom, ['support', 'partenariat', 'notre pub']);
    const builder = creerConstructeurOverwrites(guild);

    if (lectureSeule) {
        builder.ajouter(guild.id, [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.ReadMessageHistory
        ], [
            PermissionFlagsBits.SendMessages,
            PermissionFlagsBits.SendMessagesInThreads,
            PermissionFlagsBits.CreatePublicThreads,
            PermissionFlagsBits.CreatePrivateThreads,
            PermissionFlagsBits.AddReactions
        ]);
    } else {
        builder.ajouter(guild.id, [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.SendMessages,
            PermissionFlagsBits.ReadMessageHistory,
            PermissionFlagsBits.UseApplicationCommands
        ]);
    }

    staffComplet(builder);
    return builder.construire();
}

function modeleOperationsMilitaires(salon, guild) {
    const nom = nomSalon(salon);
    const builder = creerConstructeurOverwrites(guild);
    builder.ajouter(guild.id, [], [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.Connect
    ]);
    staffComplet(builder);

    if (contient(nom, ['protocole'])) {
        militairesLecture(builder);
    } else {
        militairesLectureEcriture(builder);
    }

    return builder.construire();
}

function modeleEtatMajor(guild) {
    const builder = creerConstructeurOverwrites(guild);
    builder.ajouter(guild.id, [], [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.Connect
    ]);
    staffComplet(builder);
    builder.ajouterGroupe(HAUT_COMMANDMENT, [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.ManageMessages,
        PermissionFlagsBits.Connect,
        PermissionFlagsBits.Speak,
        PermissionFlagsBits.MuteMembers
    ]);
    return builder.construire();
}

function modeleUniteSpeciale(salon, guild) {
    const nom = nomSalon(salon);
    const builder = creerConstructeurOverwrites(guild);
    builder.ajouter(guild.id, [], [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.Connect
    ]);
    staffComplet(builder);

    let rolesAutorises = [];
    if (contient(nom, ['pilote', 'aerien'])) {
        rolesAutorises = ROLES.SPECIALITES.filter(id =>
            id === ROLES.SPECIALITES[0] || id === ROLES.SPECIALITES[1]
        );
    } else if (contient(nom, ['forces speciales', 'forces spec'])) {
        rolesAutorises = [ROLES.SPECIALITES[3]];
    } else if (contient(nom, ['medical', 'medecin'])) {
        rolesAutorises = [ROLES.SPECIALITES[4]];
    } else if (contient(nom, ['sniper'])) {
        rolesAutorises = [ROLES.SPECIALITES[5]];
    } else if (contient(nom, ['operateurs mission', 'operateur mission'])) {
        rolesAutorises = [ROLES.SPECIALITES[2]];
    }

    builder.ajouterGroupe(rolesAutorises, [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.Connect,
        PermissionFlagsBits.Speak
    ]);

    return builder.construire();
}

function modeleFormationEtEntrainement(salon, guild) {
    const nom = nomSalon(salon);
    const builder = creerConstructeurOverwrites(guild);
    builder.ajouter(guild.id, [], [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.Connect
    ]);
    staffComplet(builder);
    militairesLectureEcriture(builder);

    if (contient(nom, ['academie militaire', 'guides tactiques', 'entrainement brm5'])) {
        builder.ajouter(ROLES.NOUVEAUX_ARRIVANTS, [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.ReadMessageHistory
        ], [
            PermissionFlagsBits.SendMessages
        ]);
    }

    return builder.construire();
}

function modeleVocal(salon, guild) {
    const nom = nomSalon(salon);
    const builder = creerConstructeurOverwrites(guild);

    if (contient(nom, ['administration'])) {
        builder.ajouter(guild.id, [], [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.Connect
        ]);
        staffComplet(builder);
        return builder.construire();
    }

    if (contient(nom, ['etat major'])) {
        builder.ajouter(guild.id, [], [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.Connect
        ]);
        staffComplet(builder);
        builder.ajouterGroupe(HAUT_COMMANDMENT, [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.Connect,
            PermissionFlagsBits.Speak,
            PermissionFlagsBits.MuteMembers,
            PermissionFlagsBits.DeafenMembers
        ]);
        return builder.construire();
    }

    if (contient(nom, ['commandement'])) {
        builder.ajouter(guild.id, [], [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.Connect
        ]);
        staffComplet(builder);
        builder.ajouterGroupe(ROLES.OFFICIER, [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.Connect,
            PermissionFlagsBits.Speak
        ]);
        return builder.construire();
    }

    if (contient(nom, ['pilotes'])) {
        builder.ajouter(guild.id, [], [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.Connect
        ]);
        staffComplet(builder);
        builder.ajouterGroupe([ROLES.SPECIALITES[0], ROLES.SPECIALITES[1]], [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.Connect,
            PermissionFlagsBits.Speak
        ]);
        return builder.construire();
    }

    if (contient(nom, ['forces spec'])) {
        builder.ajouter(guild.id, [], [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.Connect
        ]);
        staffComplet(builder);
        builder.ajouterGroupe([ROLES.SPECIALITES[3]], [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.Connect,
            PermissionFlagsBits.Speak
        ]);
        return builder.construire();
    }

    if (contient(nom, ['operations'])) {
        builder.ajouter(guild.id, [], [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.Connect
        ]);
        staffComplet(builder);
        builder.ajouterGroupe(TOUS_MILITAIRES, [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.Connect,
            PermissionFlagsBits.Speak
        ]);
        return builder.construire();
    }

    builder.ajouter(guild.id, [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.Connect,
        PermissionFlagsBits.Speak
    ]);
    staffComplet(builder);
    return builder.construire();
}

function detecterModele(salon, guild) {
    const categorie = nomCategorie(salon, guild);
    const nom = nomSalon(salon);

    if (nom === 'moderator only') {
        return { nom: 'Moderator-only', overwrites: modeleStaffUniquement(guild) };
    }
    if (categorie.includes('information rp')) {
        return { nom: 'Information RP', overwrites: modeleInformationRP(guild) };
    }
    if (categorie.includes('aide recrues') || categorie.includes('aide recrue')) {
        return { nom: 'Aide Recrues', overwrites: modeleAideRecrues(salon, guild) };
    }
    if (categorie.includes('communication generale')) {
        return { nom: 'Communication Générale', overwrites: modeleCommunicationGenerale(salon, guild) };
    }
    if (categorie.includes('operations militaires')) {
        return { nom: 'Opérations Militaires', overwrites: modeleOperationsMilitaires(salon, guild) };
    }
    if (categorie.includes('administration interne')) {
        return { nom: 'Administration Interne', overwrites: modeleStaffUniquement(guild) };
    }
    if (categorie.includes('etat major')) {
        return { nom: 'État-Major', overwrites: modeleEtatMajor(guild) };
    }
    if (categorie.includes('unites speciales')) {
        return { nom: 'Unités Spéciales', overwrites: modeleUniteSpeciale(salon, guild) };
    }
    if (categorie.includes('formation et entrainement')) {
        return { nom: 'Formation et Entraînement', overwrites: modeleFormationEtEntrainement(salon, guild) };
    }
    if (salon.type === ChannelType.GuildVoice || salon.type === ChannelType.GuildStageVoice) {
        return { nom: 'Vocal', overwrites: modeleVocal(salon, guild) };
    }
    if (salon.type === ChannelType.GuildCategory && categorie.includes('salons vocaux')) {
        return { nom: 'Catégorie vocale publique', overwrites: modeleVocal(salon, guild) };
    }

    return { nom: 'Sécurisation par défaut', overwrites: modeleStaffUniquement(guild) };
}

// ============================================================================
// APPLICATION DES PERMISSIONS
// ============================================================================

async function appliquerPermissions(guild, rapport) {
    try {
        rapport.push('[PERMISSIONS] Début de l\'application des permissions...');
        
        await guild.roles.fetch();
        await guild.channels.fetch();

        const statistiques = new Map();
        let reussis = 0, ignores = 0, erreursCount = 0;

        const salons = guild.channels.cache
            .filter((salon) => !estFil(salon))
            .sort((a, b) => {
                const positionA = a.position ?? 0;
                const positionB = b.position ?? 0;
                return positionA - positionB;
            });

        for (const salon of salons.values()) {
            if (!salon.permissionOverwrites || typeof salon.permissionOverwrites.set !== 'function') {
                ignores++;
                rapport.push(`[PERMISSIONS] IGNORÉ : ${salon.name || salon.id}`);
                continue;
            }

            const modele = detecterModele(salon, guild);

            try {
                await salon.permissionOverwrites.set(
                    modele.overwrites,
                    'Application du protocole de permissions par /fixperms'
                );

                reussis++;

                if (!statistiques.has(modele.nom)) {
                    statistiques.set(modele.nom, { reussis: 0, erreurs: 0 });
                }
                statistiques.get(modele.nom).reussis++;

                rapport.push(`[PERMISSIONS] SUCCÈS : ${salon.name} — ${modele.nom}`);

                await new Promise((resolve) => setTimeout(resolve, 250));
            } catch (erreur) {
                if (!statistiques.has(modele.nom)) {
                    statistiques.set(modele.nom, { reussis: 0, erreurs: 0 });
                }
                statistiques.get(modele.nom).erreurs++;
                erreursCount++;

                rapport.push(`[PERMISSIONS] ERREUR : ${salon.name} — ${modele.nom} — ${erreur.message}`);
            }
        }

        rapport.push('');
        rapport.push('[PERMISSIONS] RÉSUMÉ');
        rapport.push(`Salons traités avec succès : ${reussis}`);
        rapport.push(`Salons ignorés : ${ignores}`);
        rapport.push(`Erreurs rencontrées : ${erreursCount}`);
        rapport.push('');
        rapport.push('DÉTAILS PAR MODÈLE');
        for (const [nom, stats] of statistiques.entries()) {
            rapport.push(`${nom} : ${stats.reussis} succès, ${stats.erreurs} erreur(s)`);
        }
        
        rapport.push('[PERMISSIONS] Application des permissions terminée.');
    } catch (erreur) {
        rapport.push(`[PERMISSIONS] Erreur critique : ${erreur.message}`);
    }
}

// ============================================================================
// COMMANDE PRINCIPALE
// ============================================================================

module.exports = {
    data: new SlashCommandBuilder()
        .setName('fixperms')
        .setDescription('Réinitialisation complète : rôles, salons, permissions et fondateurs')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .setDMPermission(false)
        .addSubcommand(sub =>
            sub.setName('tout')
                .setDescription('Exécuter toutes les opérations (rôles + salons + permissions + fondateurs)')
        )
        .addSubcommand(sub =>
            sub.setName('roles')
                .setDescription('Repositionner les rôles et déplacer les rôles à supprimer en bas')
        )
        .addSubcommand(sub =>
            sub.setName('salons')
                .setDescription('Renommer, créer et organiser les salons selon la structure attendue')
        )
        .addSubcommand(sub =>
            sub.setName('permissions')
                .setDescription('Appliquer les permissions sur tous les salons')
        )
        .addSubcommand(sub =>
            sub.setName('fondateurs')
                .setDescription('Vérifier et attribuer le rôle Fondation aux membres désignés')
        ),

    async execute(interaction) {
        if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
            return interaction.reply({
                content: '[ERREUR] Vous devez posséder la permission Administrateur pour exécuter cette commande.',
                ephemeral: true
            });
        }

        const sousCommande = interaction.options.getSubcommand();
        const guild = interaction.guild;
        const botMember = guild.members.me;

        if (!botMember.permissions.has(PermissionFlagsBits.Administrator)) {
            return interaction.reply({
                content: '[ERREUR] Le bot doit posséder la permission Administrateur.',
                ephemeral: true
            });
        }

        await interaction.reply({
            content: '[EN COURS] Exécution de la commande /fixperms...'
        });

        const rapport = [];
        rapport.push('================================================================');
        rapport.push('DIVISION VANGUARD — RAPPORT FIXPERMS');
        rapport.push(`Commande : /fixperms ${sousCommande}`);
        rapport.push(`Date : ${new Date().toISOString()}`);
        rapport.push(`Exécuté par : ${interaction.user.tag}`);
        rapport.push('================================================================');
        rapport.push('');

        try {
            if (sousCommande === 'tout' || sousCommande === 'roles') {
                await repositionnerRoles(guild, rapport);
                rapport.push('');
            }

            if (sousCommande === 'tout' || sousCommande === 'salons') {
                await organiserSalons(guild, rapport);
                rapport.push('');
            }

            if (sousCommande === 'tout' || sousCommande === 'permissions') {
                await appliquerPermissions(guild, rapport);
                rapport.push('');
            }

            if (sousCommande === 'tout' || sousCommande === 'fondateurs') {
                await verifierFondateurs(guild, rapport);
                rapport.push('');
            }

            rapport.push('================================================================');
            rapport.push('FIN DU RAPPORT');
            rapport.push('================================================================');

            const fichier = new AttachmentBuilder(
                Buffer.from(rapport.join('\n'), 'utf8'),
                { name: `rapport-fixperms-${guild.id}-${Date.now()}.txt` }
            );

            const embed = new EmbedBuilder()
                .setColor(0x2B3A55)
                .setTitle('FIXPERMS — OPÉRATION TERMINÉE')
                .setDescription(`La commande \`/fixperms ${sousCommande}\` a été exécutée avec succès.\n\nConsultez le fichier joint pour le rapport détaillé.`)
                .addFields(
                    { name: 'Sous-commande', value: sousCommande, inline: true },
                    { name: 'Exécuté par', value: interaction.user.tag, inline: true },
                    { name: 'Date', value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: true }
                )
                .setFooter({ text: 'Division Vanguard — Fixperms' })
                .setTimestamp();

            await interaction.editReply({
                content: '[SUCCÈS] Opération terminée. Rapport détaillé ci-joint.',
                embeds: [embed],
                files: [fichier]
            });

        } catch (erreur) {
            console.error('[FIXPERMS] Erreur critique :', erreur.message);
            await interaction.editReply({
                content: `[ERREUR] ${erreur.message}`
            });
        }
    }
};
