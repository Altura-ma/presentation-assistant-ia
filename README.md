# Assistant de présentation IA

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
