// Configuration de l'outil : modifiez ce fichier pour changer textes, jours et créneaux.
window.CONFIG = {
  // Laisser vide = mode démonstration (données stockées uniquement dans votre navigateur).
  SUPABASE_URL: "https://kceoucvmuoemkchvsnpj.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_iCACJ9Acl3xQPY-n5AoOmQ_qPmoQkvd",

  titreCourt: "Scouts et Guides de Calais",
  titre: "🎄🎁 Inscription Emballage Cadeaux NOEL 🎅🎄",
  lieu: "Calais vins",
  consignes: [
    "Créneaux de 2H (1 adulte par créneau) – 3 personnes minimum, sauf le 24 avec 4 personnes",
    "(Pio-kas + Compas + Parents Pio-kas Compas)",
  ],

  couleurs: [
    { id: "violet", label: "Violet", hex: "#7b2cbf" },
    { id: "rouge", label: "Rouge", hex: "#d62828" },
    { id: "vert", label: "Vert", hex: "#2e7d32" },
    { id: "gris", label: "Gris", hex: "#8a8f98" },
  ],

  // id = identifiant stable (ne pas changer une fois les inscriptions ouvertes)
  jours: [
    { id: "19", label: "SAMEDI 19", creneaux: ["9H-11H", "11H-13H", "13H-15H", "15H-17H", "17H-19H"] },
    { id: "21", label: "LUNDI 21", creneaux: ["9H-11H", "11H-13H", "13H-15H", "15H-17H", "17H-19H"] },
    { id: "22", label: "MARDI 22", creneaux: ["9H-11H", "11H-13H", "13H-15H", "15H-17H", "17H-19H"] },
    { id: "23", label: "MERCREDI 23", creneaux: ["9H-11H", "11H-13H", "13H-15H", "15H-17H", "17H-19H"] },
    { id: "24", label: "JEUDI 24", creneaux: ["9H-11H", "11H-13H", "13H-15H", "15H-17H", "17H-18H"] },
  ],
};
