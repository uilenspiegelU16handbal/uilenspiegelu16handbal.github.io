// Franse vertaling voor Heren 1: vertaalt de zichtbare teksten op de pagina (NL -> FR).
// Werkt op de tekst die de app toont, zodat de schermen zelf niet aangepast moeten worden.

const WOORDEN = {
  // menu en algemeen
  'Home': 'Accueil', 'Ploegstats': 'Stats équipe', 'Kalender': 'Calendrier', 'Match volgen': 'Suivre le match',
  'Uitloggen': 'Déconnexion', 'Meer': 'Plus', 'Hoofdmenu': 'Menu principal', 'Spelers': 'Joueurs', 'Wedstrijden': 'Matchs',
  'Matchen': 'Matchs', 'Importeren': 'Importer', 'Accounts': 'Comptes', 'App installeren': "Installer l'app",
  'Laden…': 'Chargement…', 'Er ging iets mis': "Une erreur s'est produite", 'Terug': 'Retour', '← Home': '← Accueil',
  'Opslaan': 'Enregistrer', 'Sluiten': 'Fermer', 'Verwijderen': 'Supprimer', 'Overslaan': 'Passer', 'Onbekend': 'Inconnu',
  'Seizoen': 'Saison', 'Alle seizoenen': 'Toutes les saisons', 'vandaag': "aujourd'hui", 'Vandaag': "Aujourd'hui",
  '⇄ U16': '⇄ U16',
  // inloggen
  'Inloggen': 'Se connecter', 'Account aanmaken': 'Créer un compte', 'E-mailadres': 'Adresse e-mail', 'Wachtwoord': 'Mot de passe',
  'Nog geen account?': 'Pas encore de compte ?', 'Wachtwoord vergeten?': 'Mot de passe oublié ?', 'Wachtwoord vergeten': 'Mot de passe oublié',
  'Log in om de stats en uitslagen van de ploeg te bekijken.': "Connecte-toi pour voir les stats et les résultats de l'équipe.",
  'Maak een account aan met je e-mailadres. Daarna kies je wie je bent.': 'Crée un compte avec ton adresse e-mail. Ensuite, choisis qui tu es.',
  'Vul je e-mailadres in. Je krijgt een mail met een link om een nieuw wachtwoord te kiezen.': 'Entre ton adresse e-mail. Tu recevras un mail avec un lien pour choisir un nouveau mot de passe.',
  'Stuur mij een link': 'Envoie-moi un lien', 'Terug naar inloggen': 'Retour à la connexion', 'Kijk in je mailbox': 'Regarde ta boîte mail',
  'Nieuw wachtwoord': 'Nouveau mot de passe', 'Nog eens': 'Encore une fois', 'Bevestig je e-mailadres': 'Confirme ton adresse e-mail',
  'Stuur de mail opnieuw': 'Renvoyer le mail', 'Je e-mailadres': 'Ton adresse e-mail',
  'Geen mail gekregen na een paar minuten (kijk ook in je spam)?': 'Pas reçu de mail après quelques minutes (regarde aussi dans tes spams) ?',
  'Vraag je trainer om een nieuw wachtwoord voor je in te stellen.': 'Demande à ton entraîneur de te définir un nouveau mot de passe.',
  'Account aangemaakt. Bevestig je e-mailadres via de mail die je kreeg, en log daarna in.': 'Compte créé. Confirme ton adresse e-mail via le mail reçu, puis connecte-toi.',
  'De twee wachtwoorden zijn niet gelijk.': 'Les deux mots de passe ne sont pas identiques.',
  'Je wachtwoord is gewijzigd.': 'Ton mot de passe a été modifié.',
  'E-mailadres of wachtwoord klopt niet.': 'Adresse e-mail ou mot de passe incorrect.',
  'Er bestaat al een account met dit e-mailadres. Log in.': 'Un compte existe déjà avec cette adresse e-mail. Connecte-toi.',
  'Je wachtwoord moet minstens 6 tekens lang zijn.': 'Ton mot de passe doit contenir au moins 6 caractères.',
  'Te veel pogingen. Wacht even en probeer opnieuw.': 'Trop de tentatives. Attends un peu et réessaie.',
  'Je e-mailadres is nog niet bevestigd.': "Ton adresse e-mail n'est pas encore confirmée.",
  'Kies een ander wachtwoord dan je vorige.': "Choisis un autre mot de passe que l'ancien.",
  'Mail verstuurd. Kijk in je inbox (en spam).': 'Mail envoyé. Regarde ta boîte de réception (et tes spams).',
  'Je account bestaat niet meer. Maak een nieuw account aan.': "Ton compte n'existe plus. Crée un nouveau compte.",
  'Er werden net te veel mails verstuurd. Probeer later opnieuw, of vraag je trainer om een nieuw wachtwoord.': 'Trop de mails ont été envoyés. Réessaie plus tard, ou demande un nouveau mot de passe à ton entraîneur.',
  // speler kiezen
  'Bijna klaar': 'Presque fini', 'Wie ben jij?': 'Qui es-tu ?', 'Zoek je naam': 'Cherche ton nom', 'Ik sta er niet tussen': 'Je ne suis pas dans la liste',
  'Kies jezelf in de lijst. Daarna zie je je eigen rapporten en goals.': 'Choisis-toi dans la liste.',
  'Maak jezelf aan als speler. Je trainer ziet je dan meteen in de ploeg.': "Crée-toi comme joueur. Ton entraîneur te verra directement dans l'équipe.",
  'Voor- en achternaam': 'Prénom et nom', 'Rugnummer': 'Numéro', 'Dit ben ik, maak mij aan': "C'est moi, crée-moi",
  'Niemand gevonden. Sta je er niet tussen? Maak jezelf hieronder aan.': "Personne trouvé. Tu n'es pas dans la liste ? Crée-toi ci-dessous.",
  'Er staan nog geen spelers klaar om te kiezen.': "Il n'y a pas encore de joueurs à choisir.",
  'Naam of rugnummer': 'Nom ou numéro', 'Als je er een hebt': 'Si tu en as un',
  // home
  'Volgende match': 'Prochain match', 'topschutters en uitslagen': 'meilleurs buteurs et résultats', 'alle matchen': 'tous les matchs',
  'Alle matchen volgen': 'Suivre tous les matchs', 'als matchwatcher': 'comme observateur', 'Jij zit in de selectie.': 'Tu es dans la sélection.',
  'Bekijk de opstelling': 'Voir la composition', 'gewonnen': 'gagnés', 'gelijk': 'nuls', 'verloren': 'perdus',
  // ploegstats
  'Gespeeld': 'Joués', 'Klassement': 'Classement', 'Volledig klassement op Clubee': 'Classement complet sur Clubee', 'Ptn': 'Pts', 'Gewonnen': 'Gagnés', 'Goals voor': 'Buts pour', 'Goals tegen': 'Buts contre', 'Topschutters': 'Meilleurs buteurs',
  'Speler': 'Joueur', 'Goals': 'Buts', 'Gem.': 'Moy.', '7 m': '7 m', '2 min': '2 min', 'Live raak': 'Réussite live',
  'Nog geen spelers.': 'Pas encore de joueurs.', 'Uitslagen': 'Résultats', 'Nog geen gespeelde matchen.': 'Pas encore de matchs joués.',
  'Live raak: % schoten raak in de matchen die live gevolgd werden (aantal schoten tussen haakjes).': 'Réussite live : % de tirs marqués dans les matchs suivis en direct (nombre de tirs entre parenthèses).',
  // kalender
  'Alle matchen uit Clubee en de matchen die jullie zelf aanmaakten.': 'Tous les matchs de Clubee et ceux que vous avez créés vous-mêmes.',
  'Vorige maand': 'Mois précédent', 'Volgende maand': 'Mois suivant', 'Afgelast': 'Annulé',
  // matchwatcher / live
  'Matchwatcher': 'Observateur de match', 'Kies de wedstrijd die je gaat volgen.': 'Choisis le match que tu vas suivre.',
  'Er staan geen wedstrijden klaar voor deze week.': "Il n'y a pas de matchs prévus cette semaine.",
  'Wedstrijd staat er niet bij?': "Le match n'est pas dans la liste ?", 'Datum': 'Date', 'Tegenstander': 'Adversaire', 'Thuis/uit': 'Domicile/extérieur',
  'Thuis': 'Domicile', 'Uit': 'Extérieur', 'Aanmaken en starten': 'Créer et démarrer', 'Bv. Merksplas': 'Ex. Merksplas',
  'Die wedstrijd bestaat al: kies ze in de lijst.': 'Ce match existe déjà : choisis-le dans la liste.',
  '▶ Start': '▶ Démarrer', '2e helft': '2e mi-temps', 'Schot': 'Tir', 'GOAL': 'BUT', 'Tegengoal': 'But encaissé', 'Balverlies': 'Perte de balle',
  '↶ Ongedaan': '↶ Annuler', 'Verloop': 'Déroulement', 'Nog niets ingegeven. Start de klok en tik op een knop.': 'Rien encore. Démarre le chrono et appuie sur un bouton.',
  'Redding': 'Arrêt', 'Mis (naast/over/paal)': 'Raté (à côté/au-dessus/poteau)', '(gezien vanuit de schutter)': '(vu du tireur)',
  'Deze wedstrijd bestaat niet (meer).': "Ce match n'existe pas (plus).", 'Wedstrijd': 'Match', 'Deze actie verwijderen?': 'Supprimer cette action ?',
  'Wie schoot?': 'Qui a tiré ?', 'Tegengoal genoteerd': 'But encaissé noté', 'Wie verloor de bal?': 'Qui a perdu le ballon ?',
  'Niets om ongedaan te maken.': 'Rien à annuler.',
  '🧤 Keeper pakt': '🧤 Arrêt gardien', 'Goal tegenstander': 'But adversaire', 'Welke keeper staat in doel?': 'Quel gardien est dans le but ?', 'Er is nog geen speler met de positie': "Il n'y a encore aucun joueur avec la position", 'Doelman': 'Gardien', 'Vraag de trainer om de keeper(s) de positie Doelman te geven.': "Demande à l'entraîneur de donner la position Gardien au(x) gardien(s).",
  '🧤 Kies de keeper in doel': '🧤 Choisis le gardien dans le but', '🧤 In doel:': '🧤 Dans le but :', 'wissel': 'changer', 'Simpel': 'Simple', 'Uitgebreid': 'Détaillé', 'Goal / mis': 'But / raté', 'Gemist': 'Raté', 'Goal': 'But', 'Mis': 'Raté', 'Wie scoorde?': 'Qui a marqué ?', 'Wie miste?': 'Qui a raté ?',
  // matchstats
  '← Ploegstats': '← Stats équipe', 'Mijn stats': 'Mes stats', 'Positie': 'Position', 'waar schiet ik, als keeper: waar pak ik': "où je tire, comme gardien : où j'arrête", '📡 Match van vandaag': '📡 Match du jour',
  '📡 Volg de match live': '📡 Suivre le match en direct', 'Nog niet gestart': 'Pas encore commencé', 'Goals (officieel)': 'Buts (officiel)', 'Live: raak': 'Direct : réussite',
  'Als keeper gestopt': 'Arrêtés comme gardien', '🧤 Als keeper': '🧤 Comme gardien', 'Waar schiet ik?': 'Où est-ce que je tire ?', '(live gevolgde matchen)': '(matchs suivis en direct)',
  'Per match': 'Par match', 'Nog geen matchen met stats van jou.': 'Pas encore de matchs avec tes stats.', 'nog niets': 'rien encore',
  'Nog geen schoten van jou in live gevolgde matchen.': 'Pas encore de tirs de toi dans les matchs suivis en direct.',
  'Nog geen live gevolgde matchen in doel.': 'Pas encore de matchs suivis en direct dans le but.',
  'Gestopt / op doel per plek (gezien vanuit de schutter)': 'Arrêtés / cadrés par zone (vu du tireur)', 'Alle': 'Tous',
  'Nog geen plekken in het doel genoteerd (dat gebeurt in de uitgebreide versie van het live volgen).': 'Pas encore de zones notées (cela se fait dans la version détaillée du suivi en direct).',
  // startpagina trainer, match van vandaag, wedstrijden, spelers (Heren 1)
  '🤾 Match van vandaag': '🤾 Match du jour', 'Match van vandaag': 'Match du jour', '📊 Live statistieken': '📊 Stats en direct', 'Live statistieken': 'Stats en direct',
  '▶ Match volgen (zelf ingeven)': '▶ Suivre le match (noter soi-même)', 'Match volgen (zelf ingeven)': 'Suivre le match (noter soi-même)',
  'Er staat vandaag geen match in de kalender.': "Il n'y a pas de match aujourd'hui dans le calendrier.",
  'Andere match aanmaken (bv. een oefenmatch)': 'Créer un autre match (ex. un match amical)', 'Match aanmaken': 'Créer un match',
  'Aanmaken en volgen': 'Créer et suivre', 'Match aangemaakt': 'Match créé', 'Die match bestaat al.': 'Ce match existe déjà.',
  'Hoi coach 👋': 'Salut coach 👋', 'Hoi maker 👋': 'Salut créateur 👋', 'Speler/maker': 'Joueur/créateur', 'Trainer-account aanmaken': 'Créer un compte entraîneur', 'E-mailadres of gebruikersnaam': 'Adresse e-mail ou nom d\'utilisateur', 'Kies je eigen wachtwoord': 'Choisis ton propre mot de passe', '🔑 Kies je eigen wachtwoord': '🔑 Choisis ton propre mot de passe', 'Je logde in met een tijdelijk wachtwoord. Kies nu je eigen wachtwoord (minstens 6 tekens). Dit moet maar één keer.': 'Tu t\'es connecté avec un mot de passe temporaire. Choisis maintenant ton propre mot de passe (au moins 6 caractères). Une seule fois.', 'Je wachtwoord is gewijzigd. Voortaan log je hiermee in.': 'Ton mot de passe a été modifié.', 'Je logde in met een tijdelijk wachtwoord. Kies nu je eigen wachtwoord (minstens 6 tekens).': 'Tu t\'es connecté avec un mot de passe temporaire. Choisis maintenant ton propre mot de passe (au moins 6 caractères).', 'Tijdelijk wachtwoord': 'Mot de passe temporaire', 'Maak trainer': 'Nommer entraîneur', 'Geen trainer meer': 'Retirer entraîneur', '(Trainer)': '(Entraîneur)', 'uitslagen, live stats, verloop': 'résultats, stats en direct, déroulement',
  'Clubee of een lijst plakken': 'Clubee ou coller une liste', 'matchwatchers aanduiden': 'désigner les observateurs',
  'Ploegfoto wijzigen': 'Changer la photo', 'Andere ploegfoto': 'Autre photo', 'Ploegfoto toevoegen': "Ajouter une photo d'équipe",
  'Uploaden…': 'Envoi…', 'Ploegfoto opgeslagen': 'Photo enregistrée',
  'Vul per wedstrijd de goals van elke speler in.': 'Remplis les buts de chaque joueur par match.', 'Goals importeren': 'Importer les buts',
  'Nieuwe wedstrijd': 'Nouveau match', 'Toevoegen en goals invullen': 'Ajouter et remplir les buts', 'Uitslag': 'Résultat',
  'Nog geen wedstrijden.': 'Pas encore de matchs.', '← Alle wedstrijden': '← Tous les matchs', '▶ Zelf ingeven': '▶ Noter soi-même',
  'Pogingen (optioneel)': 'Tentatives (optionnel)', 'Laat een veld leeg als de speler niet meespeelde.': "Laisse vide si le joueur n'a pas joué.",
  'Goals opslaan': 'Enregistrer les buts', 'Wedstrijd verwijderen': 'Supprimer le match', 'Goals opgeslagen': 'Buts enregistrés',
  '🧤 Keepers:': '🧤 Gardiens :', 'Balverlies:': 'Perte de balle :', 'Goals/schoten': 'Buts/tirs',
  'Die wedstrijd bestaat al op deze datum.': 'Ce match existe déjà à cette date.',
  'Deze wedstrijd en alle goals ervan verwijderen?': 'Supprimer ce match et tous ses buts ?',
  'Naam': 'Nom', 'E-mail (om in te loggen)': 'E-mail (pour se connecter)', 'Positie(s)': 'Position(s)', '(maximum 2)': '(maximum 2)',
  'Lijst importeren': 'Importer une liste', '+ Speler toevoegen': '+ Ajouter un joueur', 'Nieuwe speler': 'Nouveau joueur',
  'Nog geen rugnummer': 'Pas encore de numéro', 'kan inloggen': 'peut se connecter', 'nog niet geregistreerd': 'pas encore inscrit',
  'geen e-mail': 'pas d\'e-mail', 'geen rugnummer': 'pas de numéro', 'Geen positie': 'Pas de position', 'Speler toegevoegd': 'Joueur ajouté',
  'Gardien': 'Gardien', 'Linkerhoek': 'Ailier gauche', 'Linkeropbouw': 'Arrière gauche', 'Spelverdeler': 'Demi-centre',
  'Rechteropbouw': 'Arrière droit', 'Rechterhoek': 'Ailier droit', 'Cirkelloper': 'Pivot', 'Midden': 'Centre', 'Cirkel': 'Pivot',
  '7 meter': '7 mètres', 'Tegenaanval': 'Contre-attaque', 'Thuis tegen': 'À domicile contre', 'Uit tegen': "À l'extérieur contre", 'Tijd aanpassen': 'Ajuster le temps', '📴 Geen verbinding': '📴 Pas de connexion', 'Opnieuw proberen': 'Réessayer', '▶ Verder volgen': '▶ Continuer à suivre',
  'Geen wifi of mobiele data. Een match volgen kan gewoon verder: alles wordt op dit toestel bewaard en vanzelf doorgestuurd zodra er weer verbinding is.': "Pas de wifi ni de données mobiles. Le suivi du match continue : tout est gardé sur cet appareil et envoyé automatiquement dès que la connexion revient.",
  'Er staat nog geen match op dit toestel. Open de match één keer met verbinding (bv. in de kleedkamer), daarna werkt ze ook zonder.': "Aucun match n'est encore sur cet appareil. Ouvre le match une fois avec connexion (ex. au vestiaire), ensuite il fonctionne aussi sans.",
  'Selectie bewaard op dit toestel; wordt doorgestuurd zodra er verbinding is': 'Sélection gardée sur cet appareil ; elle sera envoyée dès que la connexion revient', 'Einde van de match': 'Fin du match', 'Match afgelopen': 'Match terminé', 'Bekijk de stats': 'Voir les stats', '▶ Start 2e helft': '▶ Démarrer la 2e mi-temps', 'Einde 1e helft': 'Fin de la 1re mi-temps', 'Einde 1e helft · klok gepauzeerd': 'Fin de la 1re mi-temps · chrono en pause', 'tik op Start voor de 2e helft': 'touche Démarrer pour la 2e mi-temps', 'Minuut': 'Minute', 'Seconde': 'Seconde', 'Tijd zetten': 'Régler le temps', '−1 min': '−1 min', '+1 min': '+1 min', 'Tik om de tijd aan te passen': 'Touche pour ajuster le temps', '🧤 Redding · waar in het doel?': '🧤 Arrêt · où dans le but ?', 'Goal tegenstander · waar in het doel?': 'But adverse · où dans le but ?', 'Ons doel: gestopt / op doel per plek (gezien vanuit de schutter)': 'Notre but : arrêtés / cadrés par zone (vu du tireur)', '📊 Stats van de match bekijken': '📊 Voir les stats du match', '← Terug naar de match': '← Retour au match', 'Hele match': 'Match entier', '1e helft': '1re mi-temps', 'Schoten': 'Tirs', 'Gestopt door keeper': 'Arrêtés par le gardien', 'Gestopt door hun keeper': 'Arrêtés par leur gardien', 'Gestopt door onze keeper': 'Arrêtés par notre gardien',
  'Tegengoals': 'Buts encaissés', 'Reddingen keeper': 'Arrêts du gardien', '2 minuten': '2 minutes', 'Time-outs': 'Temps morts',
  '🧤 Keepers': '🧤 Gardiens', 'Keeper': 'Gardien', 'Reddingen': 'Arrêts', 'Op doel': 'Cadrés', '% gestopt': '% arrêtés',
  'Van waar wordt geschoten?': "D'où tire-t-on ?", 'Waar in het doel?': 'Où dans le but ?', 'Per speler': 'Par joueur',
  'Gestopt': 'Arrêtés', 'live': 'live', 'klok niet gestart': 'chrono pas démarré', 'Oranje = goal, grijs = gestopt of mis.': 'Orange = but, gris = arrêté ou raté.',
  'Gescoord / op doel (goal + redding), gezien vanuit de schutter.': 'Marqués / cadrés (but + arrêt), vu du tireur.', '⏱ Time-out': '⏱ Temps mort', 'Time-out': 'Temps mort', '👥 Kies de selectie': '👥 Choisis la sélection', '👥 Selectie:': '👥 Sélection :', 'wijzig': 'modifier', 'Selectie opslaan': 'Enregistrer la sélection', 'Kies eerst de selectie, daarna start de match.': "Choisis d'abord la sélection, ensuite le match commence.", 'Alles uit': 'Tout retirer', 'Selectie opgeslagen': 'Sélection enregistrée', 'Selectie': 'Sélection', '👥 Selectie': '👥 Sélection', 'Maximum 16 spelers in de selectie.': 'Maximum 16 joueurs dans la sélection.', 'Tik de spelers aan die op het wedstrijdblad staan (spelers + bank, maximum 16).': 'Touche les joueurs inscrits sur la feuille de match (joueurs + banc, maximum 16).', '▶ Hervat match': '▶ Reprendre le match', 'Nu al hervatten': 'Reprendre maintenant', 'Klaar!': 'Terminé !', 'Time-out (wij)': 'Temps mort (nous)', 'Time-out tegenstander': 'Temps mort adversaire',
  'Redding keeper genoteerd': 'Arrêt du gardien noté', 'Balverlies genoteerd': 'Perte de balle notée', 'Goal tegenstander genoteerd': 'But adverse noté', '· keeper': '· gardien', 'Laatste actie ongedaan gemaakt': 'Dernière action annulée',
};

const MAANDEN = { januari: 'janvier', februari: 'février', maart: 'mars', april: 'avril', mei: 'mai', juni: 'juin', juli: 'juillet',
  augustus: 'août', september: 'septembre', oktober: 'octobre', november: 'novembre', december: 'décembre' };
const DAGEN = { maandag: 'lundi', dinsdag: 'mardi', woensdag: 'mercredi', donderdag: 'jeudi', vrijdag: 'vendredi', zaterdag: 'samedi', zondag: 'dimanche',
  ma: 'lu', di: 'ma', wo: 'me', do: 'je', vr: 've', za: 'sa', zo: 'di' };
const KORT = { jan: 'janv.', feb: 'févr.', mrt: 'mars', apr: 'avr.', mei: 'mai', jun: 'juin', jul: 'juil.', aug: 'août', sep: 'sept.', okt: 'oct.', nov: 'nov.', dec: 'déc.' };
const hoofd = (bron, doel) => (/^[A-Z]/.test(bron) ? doel[0].toUpperCase() + doel.slice(1) : doel);
const maand = m => hoofd(m, MAANDEN[m.toLowerCase()] || KORT[m.toLowerCase()] || m);
const dag = d => hoofd(d, DAGEN[d.toLowerCase()] || d);
const MAAND_RE = [...Object.keys(MAANDEN), ...Object.keys(KORT)].join('|');
const DAG_RE = Object.keys(DAGEN).filter(d => d.length > 2).join('|');

const REGELS = [
  [/^⏱ Time-out (.+)$/, (_, w) => `⏱ Temps mort ${w}`],
  [/^Time-out (.+) · klok gepauzeerd$/, (_, w) => `Temps mort ${w} · chrono en pause`],
  [/^tegenstander (\d+)$/, (_, n) => `adversaire ${n}`],
  [/^(\d+) reddingen op (\d+) schoten op doel$/, (_, r, n) => `${r} arrêts sur ${n} tirs cadrés`],
  [/^op (\d+) schoten op doel$/, (_, n) => `sur ${n} tirs cadrés`],
  [/^(\d+) (goals|reddingen|missers)$/, (_, n, w) => `${n} ${{ goals: 'buts', reddingen: 'arrêts', missers: 'ratés' }[w]}`],
  [/^Klassement (.+)$/, (_, c) => `Classement ${c}`],
  [/^(\d+)e · (\d+) ptn$/, (_, n, p) => `${n}e · ${p} pts`],
  [/^(.+) · bijgewerkt (\d\d\/\d\d\/\d{4})$/, (_, r, d) => `${r} · mis à jour ${d}`],
  [/^● live · bijgewerkt (.+)$/, (_, w) => `● live · mis à jour ${w === 'zonet' ? "à l'instant" : w.replace('geleden', '').trim() + ' plus tôt'}`],
  [/^(\d+) spelers(.*)$/, (_, n, r) => `${n} joueurs${r.replace(/(\d+) zonder nummer/, '$1 sans numéro').replace(/(\d+) zonder rapport dit seizoen/, '$1 sans rapport cette saison')}`],
  [/^(\d+) matchen$/, (_, n) => `${n} matchs`],
  [/^(\d+) op (\d+) schoten( op doel)?$/, (_, a, b, d) => `${a} sur ${b} tirs${d ? ' cadrés' : ''}`],
  [/^goals op$/, () => 'buts sur'],
  [/^schoten · $/, () => 'tirs · '],
  [/^(.+) · Seizoen (\d{4}-\d{2,4})$/, (_, n, s) => `${n} · Saison ${s}`],
  [/^om (\d{1,2}[:.]\d{2}) · vandaag$/, (_, u) => `à ${u} · aujourd'hui`],
  [/^wie logde in, welke fouten$/, () => 'qui s\'est connecté, quelles erreurs'],
  [/^(\d+) matchen · (\d+) goals$/, (_, m, g) => `${m} matchs · ${g} buts`],
  [/^Hoi (.+)$/, (_, n) => `Salut ${n.replace(/^matchwatcher\b/, 'observateur')}`],
  [/^(\d\d\/\d\d\/\d{4}) · (thuis|uit)$/, (_, d, t) => `${d} · ${t === 'thuis' ? 'domicile' : 'extérieur'}`],
  [/^Seizoen (\d{4}-\d{2,4})$/, (_, s) => `Saison ${s}`],
  [new RegExp(`^(${DAG_RE}) (\\d+) (${MAAND_RE})$`, 'i'), (_, d, n, m) => `${dag(d)} ${n} ${maand(m)}`],
  [new RegExp(`^(${MAAND_RE}) (\\d{4})$`, 'i'), (_, m, j) => `${maand(m)} ${j}`],
  [new RegExp(`^(Geen m|M)atchen in (${MAAND_RE})$`, 'i'), (_, g, m) => `${g === 'M' ? 'Matchs' : 'Pas de matchs'} en ${maand(m)}`],
  [/^Thuis tegen (.+)$/, (_, t) => `À domicile contre ${t}`],
  [/^Uit bij (.+)$/, (_, t) => `À l'extérieur chez ${t}`],
  [/^Thuis tegen$/, () => 'À domicile contre'],
  [/^Uit bij$/, () => "À l'extérieur chez"],
  [/^om (\d{1,2}[:.]\d{2})$/, (_, u) => `à ${u}`],
  [/^([\d.]+) per match$/, (_, n) => `${n} par match`],
  [/^(\d+) gelijk · (\d+) verloren$/, (_, g, v) => `${g} nuls · ${v} perdus`],
  [/^📋 Bekijk de opstelling(.*)$/, (_, r) => `📋 Voir la composition${r}`],
  [/^Jij start als$/, () => 'Tu commences comme'],
];

// Vertaalt één stuk tekst; wat niet gekend is, blijft ongewijzigd. Spaties rond de tekst blijven behouden.
export function vertaal(tekst) {
  if (!tekst) return tekst;
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(tekst);
  const kern = m[2].replace(/\s+/g, ' ');
  if (!kern) return tekst;
  if (Object.prototype.hasOwnProperty.call(WOORDEN, kern)) return m[1] + WOORDEN[kern] + m[3];
  for (const [re, f] of REGELS) if (re.test(kern)) return m[1] + kern.replace(re, f) + m[3];
  if (kern.length === 2 && DAGEN[kern.toLowerCase()]) return m[1] + dag(kern) + m[3];          // dagnamen in de kalender
  return tekst;
}

const ATTR = ['placeholder', 'title', 'aria-label', 'alt'];
const OVERSLAAN = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'svg']);

// Al vertaalde tekst niet opnieuw vertalen ("ma" -> "lu", maar "ma" is ook Frans voor dinsdag)
const vertaald = new WeakMap();
function vertaalBoom(knoop) {
  if (knoop.nodeType === 3) {
    if (vertaald.get(knoop) === knoop.nodeValue) return;
    const n = vertaal(knoop.nodeValue);
    if (n !== knoop.nodeValue) knoop.nodeValue = n;
    vertaald.set(knoop, n);
    return;
  }
  if (knoop.nodeType !== 1 || OVERSLAAN.has(knoop.nodeName)) return;
  if (knoop.getAttribute('translate') === 'no' && knoop !== document.documentElement) return;   // bv. ploegnamen
  for (const a of ATTR) if (knoop.hasAttribute(a)) {
    const v = knoop.getAttribute(a), n = vertaal(v);
    if (n !== v) knoop.setAttribute(a, n);
  }
  if (knoop.nodeName === 'INPUT' && /^(button|submit)$/.test(knoop.type) && knoop.value) knoop.value = vertaal(knoop.value);
  for (const kind of knoop.childNodes) vertaalBoom(kind);
}

export function startVertaling() {
  document.documentElement.lang = 'fr';
  // De browser (bv. Google Translate) mag er niet nog eens overheen vertalen: die maakt van "Cas" "Case"
  document.documentElement.setAttribute('translate', 'no');
  document.documentElement.classList.add('notranslate');
  const meta = document.createElement('meta');
  meta.name = 'google'; meta.content = 'notranslate';
  document.head.appendChild(meta);
  vertaalBoom(document.body);
  new MutationObserver(lijst => {
    for (const m of lijst) {
      if (m.type === 'characterData') vertaalBoom(m.target);
      else m.addedNodes.forEach(vertaalBoom);
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
  // Meldingen via alert/confirm ook vertalen
  const [a, c] = [window.alert, window.confirm];
  window.alert = t => a.call(window, vertaal(String(t)));
  window.confirm = t => c.call(window, vertaal(String(t)));
}
