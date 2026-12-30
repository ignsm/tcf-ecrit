// Writing tips. "Officiel" = from the FEI candidate guide and sample task;
// the rest are practical preparation habits, not exam rules.

export interface GuideSection {
  id: string;
  title: string;
  summary: string;
  time?: string;
  /** Text steps: a short label and a French model sentence. */
  structure?: { step: string; fr: string }[];
  tips: string[];
  phrases?: { label: string; items: string[] }[];
  /** Sample text within the word limit. For T3 the parts are separated by a blank line. */
  sample?: { prompt: string; text: string };
}

export const GUIDE: GuideSection[] = [
  {
    id: 'all',
    title: 'Général',
    summary: 'Limite, temps, relecture',
    tips: [
      'Officiel : hors limite, hors sujet, copié sur la consigne ou appris par cœur : « A1 non atteint » possible.',
      'Officiel : on évalue la langue, la cohérence et l’adéquation à la situation.',
      'Objectif en mots : T1 90–110, T2 135–145, T3 environ 50 + environ 100.',
      'Temps : 10 + 20 + 30 minutes, dans l’ordre.',
      'Relis en trois passes : les verbes, les accords, les articles et prépositions.',
    ],
    phrases: [
      { label: 'Ordre', items: ['Tout d’abord,…', 'Ensuite,…', 'De plus,…', 'Par ailleurs,…', 'Enfin,…'] },
      { label: 'Cause et conséquence', items: ['parce que…', 'puisque…', 'grâce à… / à cause de…', 'c’est pourquoi…', 'par conséquent,…', 'si bien que…'] },
      { label: 'Opposition', items: ['mais…', 'cependant,…', 'en revanche,…', 'pourtant,…', 'alors que…', 'bien que + subjonctif'] },
      {
        label: 'Structures B2',
        items: [
          'Il faut que nous réfléchissions à…',
          'Si j’avais le choix, je choisirais…',
          'Ce qui me plaît, c’est…',
          'C’est un sujet dont on parle beaucoup.',
          'Bien que ce soit difficile,…',
          'En arrivant, j’ai remarqué que…',
        ],
      },
    ],
  },
  {
    id: 'T1',
    title: 'Tâche 1 · 60–120 mots',
    summary: 'Message à un seul destinataire',
    time: '1 min de plan · 7 de rédaction · 2 de relecture',
    structure: [
      { step: 'Salutation', fr: 'Salut Karim, / Bonjour Madame,' },
      { step: 'But', fr: 'Je t’écris pour t’inviter à ma fête.' },
      { step: 'Point 1', fr: 'Elle aura lieu samedi 16 mai, à partir de 19 heures.' },
      { step: 'Point 2', fr: 'L’appartement se trouve au 24, rue des Érables.' },
      { step: 'Point 3', fr: 'Si tu peux apporter un dessert, ce serait parfait.' },
      { step: 'Attente', fr: 'Dis-moi vite si tu peux venir !' },
      { step: 'Au revoir', fr: 'À samedi, / Cordialement,' },
    ],
    tips: ['Numérote les points de la consigne et traite-les tous.', 'Tu ou vous : garde le même jusqu’au bout.', 'Sois concret : jour, heure, lieu, prix.'],
    phrases: [
      {
        label: 'Tu',
        items: [
          'J’espère que tu vas bien.',
          'Ça te dirait de venir avec moi ?',
          'Je voulais te proposer de…',
          'Tu pourrais me dire si… ?',
          'N’oublie pas d’apporter…',
          'Réponds-moi vite !',
          'Je t’embrasse, / À très bientôt !',
        ],
      },
      {
        label: 'Vous',
        items: [
          'Je vous écris au sujet de…',
          'Je souhaiterais obtenir des informations sur…',
          'Pourriez-vous me préciser… ?',
          'Serait-il possible de… ?',
          'Je reste à votre disposition pour…',
          'Je vous remercie par avance de votre réponse.',
          'Cordialement,',
        ],
      },
      {
        label: 'Inviter, proposer',
        items: ['J’organise une soirée pour fêter…', 'Je te propose de nous retrouver à…', 'On pourrait aussi…', 'Ce serait l’occasion de…'],
      },
      {
        label: 'Remercier, s’excuser',
        items: [
          'Merci beaucoup pour…',
          'C’est vraiment gentil de ta part.',
          'Je suis désolé(e), mais je ne pourrai pas…',
          'Malheureusement, j’ai un empêchement.',
        ],
      },
    ],
    sample: {
      prompt: 'Vous venez d’emménager. Écrivez à un ami pour l’inviter à votre soirée : date, lieu, programme, ce qu’il peut apporter.',
      text: `Salut Karim,

J’espère que tu vas bien. Ça y est, j’ai enfin emménagé dans mon nouvel appartement, près du parc Laurier ! Pour fêter ça, j’organise une petite soirée samedi 16 mai, à partir de 19 heures.

Il y aura une dizaine d’amis, de la musique et un buffet. Je m’occupe du plat principal, mais si tu peux apporter un dessert ou une boisson, ce serait parfait.

L’appartement se trouve au 24, rue des Érables, au troisième étage. Le métro le plus proche est à cinq minutes à pied.

Dis-moi vite si tu peux venir !

À samedi, j’espère,
Alex`,
    },
  },
  {
    id: 'T2',
    title: 'Tâche 2 · 120–150 mots',
    summary: 'Récit + avis pour des lecteurs',
    time: '3 min de plan · 14 de rédaction · 3 de relecture',
    structure: [
      { step: 'Quoi, quand, où', fr: 'Le mois dernier, j’ai passé un week-end à Lyon.' },
      { step: 'Décor, imparfait', fr: 'Il faisait froid, mais les rues étaient pleines de monde.' },
      { step: 'Faits, passé composé', fr: 'D’abord, nous avons suivi le parcours du centre-ville.' },
      { step: 'Avis', fr: 'À mon avis, c’est un événement magnifique.' },
      { step: 'Réserve', fr: 'En revanche, il y avait trop de visiteurs.' },
      { step: 'Conseil aux lecteurs', fr: 'Je vous recommande d’y aller.' },
    ],
    tips: [
      'Il faut les deux : le récit et le jugement.',
      'Plusieurs lecteurs : vous, ou aucune adresse directe.',
      'Tu peux inventer l’événement : prends un vocabulaire connu.',
    ],
    phrases: [
      {
        label: 'Commencer',
        items: ['Je voudrais vous raconter…', 'Récemment, j’ai eu l’occasion de…', 'Il y a deux semaines, j’ai assisté à…', 'C’était la première fois que…'],
      },
      {
        label: 'Raconter',
        items: [
          'Tout d’abord,… Ensuite,… Puis,… Finalement,…',
          'Pendant que nous attendions,…',
          'Au bout d’une heure,…',
          'Soudain,…',
          'Ce qui m’a le plus marqué, c’est…',
          'Je ne m’attendais pas à…',
        ],
      },
      {
        label: 'Juger',
        items: [
          'J’ai particulièrement apprécié…',
          'J’ai été agréablement surpris(e) par…',
          'J’ai été déçu(e) par…',
          'Le seul point négatif, c’est…',
          'Dans l’ensemble, c’était…',
          'Le rapport qualité-prix est excellent.',
        ],
      },
      {
        label: 'Terminer',
        items: [
          'Je vous recommande vivement de…',
          'Je vous conseille de réserver à l’avance.',
          'Si vous en avez l’occasion, n’hésitez pas !',
          'À éviter si vous cherchez le calme.',
          'Et vous, qu’en pensez-vous ?',
        ],
      },
    ],
    sample: {
      prompt: 'Vous avez assisté à un événement culturel. Racontez votre expérience sur votre blog et donnez votre opinion.',
      text: `Un week-end au festival des Lumières

Le mois dernier, j’ai passé un week-end à Lyon pour assister au festival des Lumières. Je voulais vous raconter cette expérience, car elle m’a beaucoup marqué.

Nous sommes arrivés le vendredi soir. Il faisait froid, mais les rues étaient déjà pleines de monde. D’abord, nous avons suivi le parcours du centre-ville, où chaque bâtiment était éclairé de façon différente. Ensuite, nous sommes montés sur la colline pour voir la ville d’en haut. Enfin, nous avons dîné dans un petit restaurant typique.

À mon avis, c’est un événement magnifique : les spectacles sont gratuits et l’ambiance est chaleureuse. En revanche, il y avait tellement de visiteurs qu’il était parfois difficile d’avancer.

Si vous en avez l’occasion, je vous recommande d’y aller, mais réservez votre logement plusieurs mois à l’avance !`,
    },
  },
  {
    id: 'T3',
    title: 'Tâche 3 · 40–60 + 80–120 mots',
    summary: 'Synthèse de deux avis + ta position',
    time: '5 min de lecture et plan · 20 de rédaction · 5 de relecture',
    structure: [
      { step: 'Sujet', fr: 'Les deux documents portent sur le télétravail.' },
      { step: 'Auteur 1', fr: 'Selon le premier auteur, travailler à domicile permet de gagner du temps.' },
      { step: 'Auteur 2', fr: 'Le second, au contraire, estime que cette organisation isole les salariés.' },
      { step: 'Thèse', fr: 'Pour ma part, je pense que c’est une bonne solution, à condition que…' },
      { step: 'Argument 1', fr: 'D’une part, il réduit la fatigue liée aux transports.' },
      { step: 'Argument 2', fr: 'D’autre part, il donne plus de liberté.' },
      { step: 'Concession', fr: 'Certes, il est important que les collègues se voient, mais…' },
      { step: 'Conclusion', fr: 'C’est pourquoi un modèle mixte me semble le plus équilibré.' },
    ],
    tips: [
      'Partie 1 : ni « je » ni jugement.',
      'Officiel : ne recopie pas les phrases des documents ; change les mots et la structure.',
      'Partie 2 : une seule position, claire.',
      'Sépare les parties par une ligne vide ; chacune a sa propre limite.',
    ],
    phrases: [
      {
        label: 'Résumer',
        items: [
          'Les deux textes abordent la question de…',
          'D’après le premier document,…',
          'L’auteur affirme que… / souligne que…',
          'Le second défend l’idée que…',
          'L’un met en avant…, tandis que l’autre insiste sur…',
          'Les deux auteurs s’opposent sur…',
        ],
      },
      {
        label: 'Position',
        items: [
          'Pour ma part,…',
          'Je suis convaincu(e) que…',
          'Il me semble que…',
          'Je partage l’avis du premier auteur.',
          'Je ne suis pas tout à fait d’accord avec…',
        ],
      },
      {
        label: 'Argument et exemple',
        items: ['D’une part,… D’autre part,…', 'En effet,…', 'Par exemple,…', 'C’est le cas de…', 'Cela permet de…', 'Il ne faut pas oublier que…'],
      },
      {
        label: 'Concession et conclusion',
        items: ['Certes,… mais…', 'Il est vrai que…, cependant…', 'Même si…,…', 'Bien que ce soit…,…', 'En conclusion,…', 'Pour toutes ces raisons,…'],
      },
    ],
    sample: {
      prompt: 'Document 1 : le télétravail fait gagner du temps. Document 2 : le télétravail isole les salariés.',
      text: `Les deux documents portent sur le télétravail. Selon le premier auteur, travailler à domicile permet de gagner du temps et d’être plus efficace, puisque les trajets disparaissent. Le second, au contraire, estime que cette organisation isole les salariés et rend la collaboration plus difficile au quotidien.

Pour ma part, je pense que le télétravail est une bonne solution, à condition qu’il reste partiel. D’une part, il réduit la fatigue liée aux transports : une personne qui ne passe plus deux heures par jour dans le métro est plus disponible pour son travail et pour sa famille. D’autre part, il donne plus de liberté pour organiser sa journée. Certes, il est important que les collègues se voient régulièrement, mais deux ou trois jours au bureau suffisent pour garder un vrai lien. C’est pourquoi un modèle mixte me semble le plus équilibré.`,
    },
  },
];
