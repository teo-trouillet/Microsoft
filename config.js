// Modifie ce fichier pour personnaliser le dashboard.
// Pour ajouter un onglet : ajoute une ligne dans tabs avec un id unique, un label et une icône.
// footer: true place un onglet en bas de la navigation (utilisé par Paramètres).
// Un onglet sans panel ni content reste vide, comme les onglets actuels.
// Exemple :
// { id: 'notes', label: 'Notes', icon: 'fichiers',
//   panel: { title: 'Mes notes', items: [{ label: 'Brouillons', text: 'Mes idées en cours.' }] },
//   content: { title: 'Notes', text: 'Bienvenue dans mes notes.' } },

window.dashboardConfig = {
    tabs: [
        { id: 'messages', label: 'Messages', icon: 'messages', panel: 'messages' },
        { id: 'accueil', label: 'Accueil', icon: 'accueil' },
        { id: 'applications', label: 'Applications', icon: 'applications' },
        { id: 'fichiers', label: 'Fichiers', icon: 'fichiers' },
        { id: 'calendrier', label: 'Calendrier', icon: 'calendrier' },
        { id: 'messages', label: 'Messages', icon: 'messages', panel: 'messages' },
        { id: 'taches', label: 'Tâches', icon: 'taches' },
        { id: 'parametres', label: 'Paramètres', icon: 'parametres', footer: true },
    ],

    // Les icônes disponibles sont définies dans icons.js.
    // Vous pouvez réutiliser leur nom dans chaque onglet.

    messages: {
        title: 'Conversation',
        account: { initials: 'TF', name: 'thomma folt (Vous)', online: true },
        labels: {
            unread: 'Non lus',
            meetings: 'Réunions',
            group: 'Récent',
            empty: 'Aucune conversation pour l’instant'
        },
        initialConversations: []
    }
};
