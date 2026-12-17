# Dashboard

Ouvrez `index.html` dans le navigateur. Pour changer les onglets, modifiez uniquement `config.js` :

- `id` : identifiant unique, sans espace.
- `label` : nom affiché au survol de l’icône.
- `icon` : nom d’une icône disponible dans `icons.js`.
- `footer: true` : place l’onglet tout en bas de la navigation, avec une séparation.
- L’ordre des lignes dans `tabs` est l’ordre de la navigation.

Pour ajouter un onglet vide, ajoutez par exemple :

```js
{ id: 'notes', label: 'Notes', icon: 'fichiers' },
```

Pour lui donner un panneau gauche et un contenu droit :

```js
{
    id: 'notes', label: 'Notes', icon: 'fichiers',
    panel: { title: 'Mes notes', items: [{ label: 'Brouillons', text: 'Mes idées en cours.' }] },
    content: { title: 'Notes', text: 'Bienvenue dans mes notes.' }
},
```

Le panneau Messages utilise `panel: 'messages'`. Ses textes et son profil se modifient dans `config.js`, sous `messages`. Les chemins SVG sont rangés dans `icons.js`; l’interface Messages dans `messages.js` et `messages.css`.

Dans Messages, on peut saisir un destinataire et envoyer des messages depuis le champ en bas du fil. Les conversations sont enregistrées dans le navigateur (`localStorage`) ; aucun service de messagerie externe n’est connecté.
