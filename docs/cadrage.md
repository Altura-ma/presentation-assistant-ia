# Cadrage produit

**Statut** — Cadrage du prototype. Les critères chiffrés restent à éprouver en répétition.

## Problème

En présentant, l’orateur doit maintenir le fil de son discours, piloter les diapositives et réagir aux questions. Un oubli ou un chiffre contesté peut l’obliger à interrompre son explication pour chercher un passage ou une source.

## Hypothèses du premier essai

- Premier essai en salle, contexte d’usage principal. Hypothèse de test : une présentation en français, un orateur et un micro principal. La validation en visioconférence reprend le même support et le même déroulé.
- Un lecteur de PDF dédié permet de tester le suivi avec un PDF existant ou un export Canva, PowerPoint ou Google Slides. Canva est la priorité pour l’intégration native à étudier, surtout si les animations ou vidéos comptent. Canva documente déjà l’export PDF via son API. [Documentation Canva](https://www.canva.dev/docs/apps/rest-apis/reference/exports/create-design-export-job/)
- La transcription et les décisions de session tournent pendant la présentation. Le choix du moteur de transcription et du traitement local ou distant dépendra de la latence et des contraintes de confidentialité du premier usage.

## Autonomie par fonction

| Fonction | Désactivée | Assistée | Automatique |
| --- | --- | --- | --- |
| Passer les diapositives | Navigation manuelle. | Transition proposée à l’orateur. | Transition appliquée si le repère oral est clair. |
| Rappeler un oubli | Aucun rappel. | Point à vérifier dans la liste privée consultée par l’orateur. | Rappel privé immédiat. Un ajout public est possible si le texte a été préparé et autorisé. |
| Corriger un chiffre contesté | Aucun encart proposé. | Correction sourcée à valider. | Encart affiché si une source préparée confirme le chiffre, l’unité et la période. Si le doute persiste, signal privé. |

Le mode tout automatique active les trois réglages automatiques sur choix explicite. Le mode personnalisé permet de les combiner. Le prototype peut démarrer en mode assisté pour observer les propositions avant d’essayer le mode tout automatique. Une pause globale rend la main à l’orateur pendant la session.

## P0 · Essai personnel

| Capacité | Critère d’acceptation |
| --- | --- |
| Préparer une session | L’orateur ouvre un PDF et fournit un déroulé qui associe titres, idées attendues et repères de transition aux diapositives. Il peut joindre une source pour tester une correction chiffrée. |
| Suivre le discours | Le micro alimente la transcription. Le moteur propose ou applique une avance d’une seule diapositive selon le mode et la clarté de la transition. Une simple mention, une digression ou un extrait ambigu laisse la diapositive en place. |
| Régler l’autonomie | L’orateur peut activer le mode tout automatique ou changer chaque réglage séparément, y compris pendant une session. Désactiver une fonction annule ses propositions en attente. |
| Reprendre la main | L’orateur peut suspendre l’automatisation, avancer ou revenir immédiatement. Un changement manuel annule les transitions déjà proposées et le moteur se recale sur la diapositive réellement affichée. |
| Signaler un oubli | Au passage à une autre section, un point attendu sans mention détectée peut apparaître comme « à vérifier » côté orateur. L’orateur peut l’ignorer. |
| Réagir à un chiffre contesté | Si une intervention audible ou un signal manuel déclenche la vérification, le moteur rapproche le chiffre de sa source, de sa période et de son unité. Il propose un court texte avec référence précise ou affiche « source insuffisante » si les éléments se contredisent ou manquent. |
| Afficher un ajout ou une correction en direct | L’encart s’affiche après validation ou selon les conditions du mode automatique. L’orateur peut le retirer immédiatement. Le fichier importé sert de référence pour toute la session. |
| Continuer après incident | En cas de perte du micro, du réseau ou de la transcription, les commandes manuelles restent utilisables. La reprise de l’automatisation se fait sur action de l’orateur. |

Pour l’essai, garder la transcription en mémoire pendant la session.

## Validation en salle et en visioconférence

| Contexte | Parcours à vérifier |
| --- | --- |
| En salle · premier essai | Projeter la sortie publique, suivre le micro de l’orateur et rejouer une question du public. Si le micro capte mal la question, tester la reformulation orale par l’orateur ou le déclenchement manuel. |
| En visio · deuxième essai | Partager la fenêtre publique et suivre le micro de l’orateur. Depuis un deuxième appareil connecté à l’appel, vérifier que les transitions et encarts publics sont visibles et que les suggestions privées restent sur l’écran de l’orateur. |
| Questions à distance | Tester la captation du son des participants dans l’outil de visio retenu. Si elle est indisponible, vérifier qu’une reformulation orale ou un déclenchement manuel permet de lancer la vérification d’un chiffre. |

## Architecture à éprouver

`Audio → transcription → rapprochement avec le déroulé → proposition → contrôle de session → affichage`

Le contrôle de session connaît la diapositive affichée, les réglages d’autonomie et les propositions en attente. Il vérifie qu’une proposition correspond toujours à la diapositive courante et au réglage actif avant de l’appliquer. La même interface de session peut ensuite servir au lecteur et au connecteur MCP.

**MCP** — Préparer le déroulé et les sources, puis consulter la diapositive courante, suspendre l’automatisation ou demander un passage pendant le direct. Tester un premier client avant de reproduire le même parcours dans ChatGPT, Codex et Claude Code. Les commandes de chaque client passent par les mêmes réglages de session. Le moteur assure la boucle audio et les transitions en continu, y compris si aucun client MCP n’est ouvert. Pour ChatGPT, vérifier l’accès du compte aux serveurs personnalisés et le mode de connexion. Codex et Claude Code documentent les connexions locales et distantes. [ChatGPT](https://developers.openai.com/plugins/deploy/connect-chatgpt) · [Codex](https://learn.chatgpt.com/docs/extend/mcp?surface=cli) · [Claude Code](https://code.claude.com/docs/en/mcp)

## Mesures du premier essai

Préparer trois répétitions d’un PDF de 8 à 12 diapositives, annoter les transitions attendues et jouer quelques interventions. Les cibles ci-dessous sont provisoires.

| Mesure | Cible initiale |
| --- | --- |
| Transitions déclenchées automatiquement | Au moins 90 % des transitions attendues sur l’ensemble des répétitions. |
| Rapidité des transitions réussies | Médiane ≤ 2 s depuis la fin du repère oral annoté. |
| Transitions automatiques erronées | Au plus une sur l’ensemble des répétitions. Relever les erreurs pendant les digressions et questions. |
| Traitement des interventions | Tester un oubli, un chiffre vérifiable et un chiffre sans source. Le chiffre vérifiable donne une référence précise. Le chiffre sans source reste signalé comme incertain. |
| Respect du mode | Chaque encart public est validé en mode assisté ou respecte les conditions du mode automatique. Tester une correction sourcée et un chiffre incertain dans les deux modes. |
| Contrôle par l’orateur | Reprise manuelle effective sur chaque essai d’interruption audio ou réseau. Retrait immédiat de l’encart affiché. |

Après les répétitions, essayer en conditions réelles et noter si l’orateur choisit de réutiliser l’outil sur les deux présentations suivantes.

## Roadmap

1. **Répétition annotée** — Choisir un vrai support, relever les repères oraux et tester l’alignement sur un enregistrement de répétition.
2. **Direct** — Brancher le micro et le lecteur. Éprouver pause, reprise manuelle, digressions et perte de transcription.
3. **Assistance éditoriale** — Tester les rappels et encarts sourcés en mode assisté, puis activer le mode tout automatique en répétition. Valider le parcours en salle, puis rejouer le test en visio avec un participant distant. Évaluer les modifications persistantes et la faisabilité du pilotage Canva natif.
4. **Intégration et diffusion** — Valider un premier client MCP, puis étendre aux autres. Envisager une bêta publiable après plusieurs usages personnels. Tester l’intérêt pour une offre hébergée si des utilisateurs veulent s’en servir régulièrement.
