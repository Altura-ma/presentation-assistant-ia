# Assistant de présentation IA

## Utilisation immédiate

1. Installer Node.js 22 ou supérieur, puis lancer `npm install` et `npm run dev` dans le dépôt.
2. Ouvrir http://127.0.0.1:5173/ dans Chrome.
3. Coller le lien Canva et cliquer **Connecter une copie Canva**. Chrome ouvre un profil local dédié. Se connecter à Canva dans cette fenêtre si nécessaire. L’éditeur doit être en français.
4. Le serveur duplique le design et ouvre sa projection. Saisir un texte unique de la copie et son remplacement pour vérifier la mise à jour en direct.

Le profil `.canva-profile/` reste sur la machine et contient la session Canva. Le serveur local pilote l’interface Canva avec Playwright. Les changements sont enregistrés dans la copie. Si le parcours Canva est indisponible, exporter la présentation en PDF et sélectionner **Ouvrir un PDF**.

### Mode PDF

1. Sélectionner **Ouvrir un PDF**.
2. Cliquer sur **Ouvrir la projection**. Déplacer cette fenêtre sur l’écran du public ou la partager en visio.
3. Activer le micro et autoriser son accès dans Chrome. Dire « slide suivante », « slide précédente » ou « slide 5 ». Les boutons et flèches du clavier restent disponibles dans le panneau de commande. Pour essayer le suivi du discours, cocher **Suivre les mots du discours** après une répétition.
4. Pour modifier la slide, saisir le texte initial et son remplacement, ou ajouter un texte visible. **Annuler la dernière modification** rétablit la version précédente.

La reconnaissance vocale du navigateur peut utiliser un service distant. Tester le micro avant la présentation. Le PDF reste dans la session du navigateur. Les corrections apparaissent dans la projection et sont perdues au rechargement. Le remplacement de texte PDF suppose que le texte soit extractible et utilise un fond blanc pour masquer le texte précédent. Les images et PDF scannés nécessitent un ajout visible.

Le suivi des mots compare la transcription aux mots distinctifs de la slide suivante. Il peut déclencher une transition au mauvais moment. La vérification automatique des sources et la connexion MCP restent à développer. Le pilotage Canva natif expérimental est décrit dans [le prototype Canva](docs/prototype-canva.md).

Assistant qui suit une présentation à l’oral, change les diapositives au rythme du discours et modifie leur contenu pendant le direct.

**Statut** — Premier test automatisé réussi sur une copie Canva. La commande a remplacé un chiffre dans le diaporama déjà projeté et vérifié le retour à la valeur initiale.

## Fonctionnement prévu

1. **Avant** — Charger une présentation, le déroulé et les documents de référence.
2. **Pendant** — Suivre le discours, avancer au bon moment et laisser l’orateur reprendre la main à tout instant.
3. **En cas d’oubli ou de contestation** — Ajouter le point oublié à la diapositive ou remplacer le chiffre affiché à partir d’une source. Selon le mode choisi, la modification attend une validation ou s’applique automatiquement.

Le premier prototype pilote Canva via le navigateur connecté de Codex. Restent à éprouver le déclenchement à partir du discours et le parcours en visioconférence.

Le moteur de session assure le suivi en direct. Une intégration MCP est envisagée pour relier ChatGPT, Codex et Claude Code à la préparation et au pilotage en direct.

- [Cadrage produit et plan du prototype](docs/cadrage.md)
- [Résultat et commande du prototype Canva](docs/prototype-canva.md)
- [Licence MIT](LICENSE)
