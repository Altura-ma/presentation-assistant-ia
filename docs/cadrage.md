# Cadrage produit

**Statut** — Cadrage produit terminé. Premier remplacement automatisé vérifié en mode Présenter. Les critères chiffrés restent à éprouver en répétition.

## Problème

En présentant, l’orateur doit maintenir le fil de son discours, piloter les diapositives et réagir aux questions. Un oubli ou un chiffre contesté peut l’obliger à interrompre son explication pour chercher un passage ou une source.

**Fonction centrale** — Le contenu de la diapositive projetée change pendant le direct. Exemple : la source confirme 12 %, l’assistant remplace 18 % par 12 % dans la zone de texte visible du public. Il peut aussi ajouter un point oublié dans la diapositive. L’enregistrement dans le fichier Canva d’origine reste à décider séparément.

## Validation Canva

- **Observé le 17 décembre 2026** — Pendant une présentation Canva, une autre personne a modifié le même document. L’orateur a vu la modification apparaître dans la vue de présentation ouverte. Ce test valide la propagation d’une modification collaborative dans la configuration essayée.
- **Vérifié par commande le 17 décembre 2026** — Une commande a piloté le remplacement ciblé dans l’éditeur Canva d’une copie. Le remplacement et son inverse sont apparus sur la page 5 déjà projetée. [Résultat et commande](prototype-canva.md)
- **Intégration directe** — Éprouver le même remplacement avec l’API d’édition Canva. [API d’édition Canva](https://www.canva.dev/docs/apps/design-editing/)
- **Prototype fonctionnel** — Brancher le micro et les sources sur cette commande. Déclencher un remplacement à partir d’un chiffre contesté, en mode assisté puis en mode automatique. Tester ensuite l’ajout d’un point oublié et le passage des diapositives.

## Hypothèses du premier essai

- Premier essai en salle, contexte d’usage principal. Hypothèse de test : une présentation en français, un orateur et un micro principal. La validation en visioconférence reprend le même support et le même déroulé.
- Priorité à une copie Canva avec quelques champs de texte identifiables pour le test d’édition. Si l’écriture logicielle pendant la projection bloque, évaluer une présentation éditable dans l’assistant en conservant le même scénario d’essai.
- La transcription et les décisions de session tournent pendant la présentation. Le choix du moteur de transcription et du traitement local ou distant dépendra de la latence et des contraintes de confidentialité du premier usage.

## Autonomie par fonction

| Fonction | Désactivée | Assistée | Automatique |
| --- | --- | --- | --- |
| Passer les diapositives | Navigation manuelle. | Transition proposée à l’orateur. | Transition appliquée si le repère oral est clair. |
| Ajouter un point oublié | Aucun ajout proposé. | Ajout proposé en privé, appliqué après validation. | Ajout dans la diapositive si le texte a été préparé et autorisé. Les points ambigus restent à vérifier en privé. |
| Corriger un chiffre contesté | Aucune correction proposée. | Remplacement sourcé proposé en privé, appliqué après validation. | Remplacement dans la diapositive si une source préparée confirme le chiffre, l’unité et la période et si le champ à modifier est identifié. Si le doute persiste, signal privé. |

Le mode tout automatique active les trois réglages automatiques sur choix explicite. Le mode personnalisé permet de les combiner. Le prototype peut démarrer en mode assisté pour observer les propositions avant d’essayer le mode tout automatique. Une pause globale rend la main à l’orateur pendant la session.

## P0 · Essai personnel

| Capacité | Critère d’acceptation |
| --- | --- |
| Préparer une session | L’orateur sélectionne une copie de sa présentation Canva, fournit un déroulé et associe les éléments modifiables aux sources utiles. Les diapositives retenues contiennent au moins un chiffre remplaçable et une zone pour ajouter un point. |
| Suivre le discours | Le micro alimente la transcription. Le moteur propose ou applique une avance d’une seule diapositive selon le mode et la clarté de la transition. Une simple mention, une digression ou un extrait ambigu laisse la diapositive en place. |
| Régler l’autonomie | L’orateur peut activer le mode tout automatique ou changer chaque réglage séparément, y compris pendant une session. Désactiver une fonction annule ses propositions en attente. |
| Reprendre la main | L’orateur peut suspendre l’automatisation, avancer ou revenir immédiatement. Un changement manuel annule les transitions déjà proposées et le moteur se recale sur la diapositive réellement affichée. |
| Signaler un oubli | Au passage à une autre section, un point attendu sans mention détectée peut apparaître comme « à vérifier » côté orateur. L’orateur peut l’ignorer. |
| Réagir à un chiffre contesté | Si une intervention audible ou un signal manuel déclenche la vérification, le moteur rapproche le chiffre de sa source, de sa période et de son unité. Il propose un court texte avec référence précise ou affiche « source insuffisante » si les éléments se contredisent ou manquent. |
| Appliquer une modification en direct | Dans la diapositive déjà projetée, le chiffre corrigé prend la place du chiffre précédent et le point ajouté apparaît dans la mise en page. La modification suit le mode choisi et reste visible si l’orateur avance puis revient sur la diapositive. L’orateur peut rétablir le contenu précédent immédiatement. |
| Continuer après incident | En cas de perte du micro, du réseau ou de la transcription, les commandes manuelles restent utilisables. La reprise de l’automatisation se fait sur action de l’orateur. |

Pour l’essai, garder la transcription en mémoire pendant la session.

## Validation en salle et en visioconférence

| Contexte | Parcours à vérifier |
| --- | --- |
| En salle · premier essai | Projeter la sortie publique, suivre le micro de l’orateur et rejouer une question du public. Si le micro capte mal la question, tester la reformulation orale par l’orateur ou le déclenchement manuel. |
| En visio · deuxième essai | Partager la fenêtre publique et suivre le micro de l’orateur. Depuis un deuxième appareil connecté à l’appel, vérifier que le chiffre corrigé remplace le chiffre précédent dans la diapositive partagée et que les suggestions privées restent sur l’écran de l’orateur. |
| Questions à distance | Tester la captation du son des participants dans l’outil de visio retenu. Si elle est indisponible, vérifier qu’une reformulation orale ou un déclenchement manuel permet de lancer la vérification d’un chiffre. |

## Architecture à éprouver

`Audio → transcription → rapprochement avec le déroulé → proposition → contrôle de session → affichage`

Le contrôle de session connaît la diapositive affichée, ses éléments éditables, les réglages d’autonomie et les propositions en attente. Il vérifie la diapositive, l’élément cible et sa version avant d’appliquer la modification. Les changements sont enregistrés pour la session et réversibles par l’orateur. La même interface de session peut ensuite servir au lecteur et au connecteur MCP.

**MCP** — Préparer le déroulé et les sources, puis consulter la diapositive courante, suspendre l’automatisation ou demander un passage pendant le direct. Tester un premier client avant de reproduire le même parcours dans ChatGPT, Codex et Claude Code. Les commandes de chaque client passent par les mêmes réglages de session. Le moteur assure la boucle audio et les transitions en continu, y compris si aucun client MCP n’est ouvert. Pour ChatGPT, vérifier l’accès du compte aux serveurs personnalisés et le mode de connexion. Codex et Claude Code documentent les connexions locales et distantes. [ChatGPT](https://developers.openai.com/plugins/deploy/connect-chatgpt) · [Codex](https://learn.chatgpt.com/docs/extend/mcp?surface=cli) · [Claude Code](https://code.claude.com/docs/en/mcp)

## Mesures du premier essai

Après un premier essai sur quelques diapositives éditables, préparer trois répétitions de 8 à 12 diapositives, annoter les transitions attendues et jouer quelques interventions. Les cibles ci-dessous sont provisoires.

| Mesure | Cible initiale |
| --- | --- |
| Transitions déclenchées automatiquement | Au moins 90 % des transitions attendues sur l’ensemble des répétitions. |
| Rapidité des transitions réussies | Médiane ≤ 2 s depuis la fin du repère oral annoté. |
| Transitions automatiques erronées | Au plus une sur l’ensemble des répétitions. Relever les erreurs pendant les digressions et questions. |
| Traitement des interventions | Insérer un point préparé dans la diapositive, remplacer un chiffre vérifiable à son emplacement et conserver le contenu affiché si le chiffre est sans source. Relever le délai jusqu’à la modification visible. |
| Respect du mode | En mode assisté, la diapositive change après validation. En mode automatique, elle change dès que les conditions de la fonction sont remplies. Tester les deux modes avec une correction sourcée et un chiffre incertain. |
| Contrôle par l’orateur | Reprise manuelle effective sur chaque essai d’interruption audio ou réseau. Annulation immédiate du dernier ajout ou remplacement. |

Après les répétitions, essayer en conditions réelles et noter si l’orateur choisit de réutiliser l’outil sur les deux présentations suivantes.

## Roadmap

1. **Édition projetée** — Remplacement d’un chiffre et retour à la valeur initiale vérifiés sur une copie Canva. L’ajout de texte et l’intégration directe restent à éprouver.
2. **Direct** — Brancher le micro. Tester le suivi des transitions et les modifications déclenchées par le discours en mode assisté puis automatique. Éprouver pause, reprise manuelle, digressions et perte de transcription.
3. **Répétition complète** — Valider le parcours en salle, puis rejouer le test en visio avec un participant distant. Décider si les modifications de session doivent aussi être enregistrées dans le support d’origine.
4. **Intégration et diffusion** — Valider un premier client MCP, puis étendre aux autres. Envisager une bêta publiable après plusieurs usages personnels. Tester l’intérêt pour une offre hébergée si des utilisateurs veulent s’en servir régulièrement.
