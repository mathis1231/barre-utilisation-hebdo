# Barre d'utilisation hebdomadaire

Mod Claude Code qui affiche en permanence, au-dessus du champ de saisie, une barre de progression de ton utilisation hebdomadaire de Claude (la limite sur 7 jours glissants de l'abonnement), avec le pourcentage utilisé et le temps restant avant la réinitialisation. La barre est verte sous 70 %, orange jusqu'à 90 %, rouge au-delà.

## Installation

Dans une session Claude Code, à l'invite :

```
/plugin install weekly-usage-bar --marketplace mathis1231/barre-utilisation-hebdo
```

Depuis un terminal :

```bash
claude plugin install weekly-usage-bar --marketplace mathis1231/barre-utilisation-hebdo
```

Dans l'application desktop, où `/plugin` ne fonctionne pas : clique sur + à côté du champ de saisie, puis Plugins, Add marketplace avec `mathis1231/barre-utilisation-hebdo`, puis Add plugin.

Le dépôt est privé : l'installation demande un accès en lecture au dépôt et un identifiant git pour github.com sur la machine (clé SSH, ou `gh auth login` puis `gh auth setup-git`).
