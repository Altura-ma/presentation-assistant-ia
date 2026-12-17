# Prototype Canva · remplacer un chiffre en direct

## Résultat du 17 décembre 2026

Test effectué sur une copie de la présentation Canva fournie pour l’essai. La page 5 était ouverte en mode Présenter dans un deuxième onglet Chrome. La commande a remplacé une occurrence de la valeur numérique dans l’éditeur. Le nouveau chiffre est apparu sur la page 5 déjà projetée, sans rechargement demandé par la commande. Le remplacement inverse a rétabli la valeur de départ et s’est propagé dans la même projection.

Le délai observé entre le clic automatisé et la vérification à l’écran était d’environ 1,2 s à l’aller et 0,4 s au retour. Ces deux mesures incluent l’exécution de la commande et la lecture à l’écran.

Cette preuve utilise la commande **Chercher et remplacer du texte** de Canva, pilotée par le navigateur connecté de Codex. L’écriture via l’API officielle et le déclenchement à partir du micro sont des jalons distincts.

## Rejouer le test

1. Dupliquer un design Canva. Ouvrir la copie dans deux onglets du même profil Chrome, avec l’éditeur en français.
2. Dans le deuxième onglet, sélectionner la page cible et lancer **Présenter** en plein écran. Choisir un nombre unique dans toute la copie et visible dans la slide. La commande prend le nombre et l’unité séparément.
3. Récupérer les identifiants du navigateur et des onglets depuis le navigateur connecté de Codex. Les identifiants de design figurent juste après `/design/` dans les URL Canva.
4. Générer la commande avec Node.js, puis exécuter le JavaScript produit dans l’outil navigateur de Codex. Le script Node prépare la commande. Le navigateur authentifié l’exécute.

```bash
node prototype/canva-replace-number.mjs \
  --browser CHROME_ID \
  --editor-tab EDITOR_TAB_ID \
  --projection-tab PRESENTATION_TAB_ID \
  --original-id ORIGINAL_DESIGN_ID \
  --copy-id COPY_DESIGN_ID \
  --page 5 --before '18' --after '12' --unit '%'
```

La commande vérifie les deux onglets, la page projetée, la valeur affichée et l’unicité du résultat Canva avant de modifier la copie. Elle renvoie les valeurs avant et après ainsi que le délai observé. Pour rétablir le chiffre initial, inverser `--before` et `--after`. En cas de propagation incertaine, vérifier l’état de l’éditeur et de la projection avant de rejouer la commande.
