// Datos con los que arranca la web. Solo se cargan la primera vez (o al "restaurar plan original").
// Después, todo lo que se cambie se guarda en el navegador de cada dispositivo.
window.SEED = {
  version: 6,
  year: null, // el año que se planifica; null = el año en curso
  home: { name: '', code: '', lat: null, lng: null }, // desde dónde salen (se cambia en Ajustes)
  couple: 'Tú & yo', // se cambia en Ajustes
  avatars: [], // fotos de la pareja; se cambian en Ajustes
  backdrop: 'assets/img/playa', // foto de fondo cuando no hay viajes
  trips: []
};

// Créditos de las fotos incluidas
window.PHOTO_CREDITS = [
  { title: 'Punta Aguirre, Playa Blanca, Mochima', author: 'Warairarepano&Guaicaipuro', license: 'CC0', url: 'https://commons.wikimedia.org/wiki/File:Punta_Aguirre,_Blanca_Beach,_Mochima_National_Park,_Sucre_State,_Venezuela_2026_(1)_(cropped).jpg' }
];
