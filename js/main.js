/* =========================================================
   Le Comptoir — script commun aux 4 pages
   Chaque fonctionnalité vérifie d'abord que ses éléments
   existent sur la page : sinon, elle ne fait rien.
   ========================================================= */


/* ---------- 1. Menu mobile (« burger ») ---------- */

function activerMenuMobile() {
  const entete = document.querySelector(".entete");
  const bouton = document.querySelector(".bouton-menu");
  const menu = document.getElementById("menu-principal");

  // Si un élément manque sur la page, on s'arrête là
  if (!entete || !bouton || !menu) {
    return;
  }

  // Le JavaScript fonctionne : on affiche le bouton et on replie le menu
  // (sur téléphone seulement, c'est le CSS qui s'en charge)
  entete.classList.add("menu-actif");

  // Ouvre ou ferme le menu, et met à jour aria-expanded
  // pour que les lecteurs d'écran sachent s'il est ouvert
  function changerMenu(ouvrir) {
    bouton.setAttribute("aria-expanded", ouvrir ? "true" : "false");
    entete.classList.toggle("menu-ouvert", ouvrir);
  }

  // Clic (ou touche Entrée / Espace) sur le bouton : on inverse l'état
  bouton.addEventListener("click", function () {
    const estOuvert = bouton.getAttribute("aria-expanded") === "true";
    changerMenu(!estOuvert);
  });

  // Touche Échap : on ferme le menu et on revient sur le bouton
  document.addEventListener("keydown", function (evenement) {
    if (evenement.key === "Escape" && bouton.getAttribute("aria-expanded") === "true") {
      changerMenu(false);
      bouton.focus();
    }
  });
}


/* ---------- 2. Indicateur ouvert / fermé ---------- */

// Les horaires du café, au même endroit pour tout le site.
// null = fermé toute la journée.
// Si vous les changez, pensez aussi au tableau de contact.html
// et au pied de page des 4 pages.
const HORAIRES = {
  lundi: null,
  mardi: { ouverture: "07:30", fermeture: "19:00" },
  mercredi: { ouverture: "07:30", fermeture: "19:00" },
  jeudi: { ouverture: "07:30", fermeture: "19:00" },
  vendredi: { ouverture: "07:30", fermeture: "19:00" },
  samedi: { ouverture: "07:30", fermeture: "19:00" },
  dimanche: { ouverture: "08:30", fermeture: "13:00" }
};

// En JavaScript, les jours sont numérotés de 0 (dimanche) à 6 (samedi)
const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];

// "07:30" devient 450 (le nombre de minutes depuis minuit),
// pour pouvoir comparer facilement deux heures
function enMinutes(heure) {
  const morceaux = heure.split(":");
  return Number(morceaux[0]) * 60 + Number(morceaux[1]);
}

// "07:30" devient "7 h 30", et "19:00" devient "19 h"
function heureLisible(heure) {
  const morceaux = heure.split(":");
  const h = Number(morceaux[0]);
  const min = morceaux[1];
  return min === "00" ? h + " h" : h + " h " + min;
}

// Calcule le message à afficher pour une date donnée.
// Elle renvoie un objet : { ouvert: true ou false, texte: "…" }
function calculerStatut(date) {
  const numeroDuJour = date.getDay();
  const horairesDuJour = HORAIRES[JOURS[numeroDuJour]];
  const minutes = date.getHours() * 60 + date.getMinutes();

  if (horairesDuJour) {
    // Ouvert en ce moment ?
    if (minutes >= enMinutes(horairesDuJour.ouverture) && minutes < enMinutes(horairesDuJour.fermeture)) {
      return { ouvert: true, texte: "Ouvert, ferme à " + heureLisible(horairesDuJour.fermeture) };
    }
    // Pas encore ouvert ce matin ?
    if (minutes < enMinutes(horairesDuJour.ouverture)) {
      return { ouvert: false, texte: "Fermé, ouvre aujourd'hui à " + heureLisible(horairesDuJour.ouverture) };
    }
  }

  // Sinon, on cherche le prochain jour d'ouverture (demain, après-demain…)
  for (let decalage = 1; decalage <= 7; decalage++) {
    const nomDuJour = JOURS[(numeroDuJour + decalage) % 7];
    const horaires = HORAIRES[nomDuJour];
    if (horaires) {
      const quand = decalage === 1 ? "demain" : nomDuJour;
      return { ouvert: false, texte: "Fermé, ouvre " + quand + " à " + heureLisible(horaires.ouverture) };
    }
  }
}

// Affiche le message dans l'encadré #statut-ouverture (accueil et contact)
function afficherStatut() {
  const encadre = document.getElementById("statut-ouverture");

  // Pas d'encadré sur cette page : on ne fait rien
  if (!encadre) {
    return;
  }

  const statut = calculerStatut(new Date());
  encadre.textContent = statut.texte;
  encadre.classList.add(statut.ouvert ? "est-ouvert" : "est-ferme");
}


/* ---------- 3. Filtres de la carte ---------- */

function activerFiltres() {
  const zoneFiltres = document.querySelector(".filtres");
  const boutons = document.querySelectorAll(".filtre");
  const produits = document.querySelectorAll(".produit");
  const categories = document.querySelectorAll(".categorie");

  // Pas de filtres sur cette page (ce n'est pas la carte) : on ne fait rien
  if (!zoneFiltres || boutons.length === 0) {
    return;
  }

  // Le JavaScript fonctionne : on fait apparaître les boutons
  zoneFiltres.hidden = false;

  // Affiche seulement les produits de la catégorie choisie
  // ("tout" = tous les produits)
  function filtrer(choix) {
    produits.forEach(function (produit) {
      const correspond = choix === "tout" || produit.dataset.categorie === choix;
      produit.hidden = !correspond;
    });

    // Une catégorie sans aucun produit visible est cachée en entier,
    // pour ne pas laisser un titre seul
    categories.forEach(function (categorie) {
      const produitsVisibles = categorie.querySelectorAll(".produit:not([hidden])");
      categorie.hidden = produitsVisibles.length === 0;
    });

    // Met en évidence le bouton choisi : aria-pressed="true"
    // (le CSS le colore, et les lecteurs d'écran l'annoncent « enfoncé »)
    boutons.forEach(function (bouton) {
      const estChoisi = bouton.dataset.filtre === choix;
      bouton.setAttribute("aria-pressed", estChoisi ? "true" : "false");
    });
  }

  // Un clic (ou Entrée / Espace) sur un bouton lance le filtre
  boutons.forEach(function (bouton) {
    bouton.addEventListener("click", function () {
      filtrer(bouton.dataset.filtre);
    });
  });
}


/* ---------- Lancement ---------- */

activerMenuMobile();
afficherStatut();
activerFiltres();
