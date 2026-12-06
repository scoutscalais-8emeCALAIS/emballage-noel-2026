// Configuration de l'outil : modifiez ce fichier pour changer textes, jours et créneaux.
window.CONFIG = {
  // Laisser vide = mode démonstration (données stockées uniquement dans votre navigateur).
  SUPABASE_URL: "https://kceoucvmuoemkchvsnpj.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_iCACJ9Acl3xQPY-n5AoOmQ_qPmoQkvd",

  titreCourt: "NOEL 2026",
  titre: "🎄🎁 Inscription Emballage Cadeaux NOEL 🎅🎄",
  lieu: "Calais vins",
  consignes: [
    "Créneaux de 2H (1 adulte par créneau) – 3 personnes minimum, sauf le 24 avec 4 personnes",
    "(Pio-kas + Compas + Parents Pio-kas Compas)",
  ],

  couleurs: [
    { id: "violet", label: "Violet", emoji: "🟣" },
    { id: "rouge", label: "Rouge", emoji: "🔴" },
    { id: "gris", label: "Gris", emoji: "🟩" },
  ],

  // id = identifiant stable (ne pas changer une fois les inscriptions ouvertes)
  jours: [
    { id: "21", label: "LUNDI 21", creneaux: ["9H-11H", "11H-13H", "13H-15H", "15H-17H", "17H-19H"] },
    { id: "22", label: "MARDI 22", creneaux: ["9H-11H", "11H-13H", "13H-15H", "15H-17H", "17H-19H"] },
    { id: "23", label: "MERCREDI 23", creneaux: ["9H-11H", "11H-13H", "13H-15H", "15H-17H", "17H-19H"] },
    { id: "24", label: "JEUDI 24", creneaux: ["9H-11H", "11H-13H", "13H-15H", "15H-17H", "17H-18H"] },
  ],
};
