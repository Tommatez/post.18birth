// ⚡ ÚNICO ARCHIVO QUE TENÉS QUE EDITAR PARA CAMBIAR DATOS
window.CFG = {
  // Mismos datos de Firebase y Cloudinary que ya usabas (las fotos de la fiesta siguen apareciendo)
  firebase: {
    apiKey: "AIzaSyAitvN3B5vGyrBehrViniNSI0qZmuXFjiw",
    authDomain: "paginaweb18-658f6.firebaseapp.com",
    databaseURL: "https://paginaweb18-658f6-default-rtdb.firebaseio.com",
    projectId: "paginaweb18-658f6",
    storageBucket: "paginaweb18-658f6.firebasestorage.app",
    messagingSenderId: "348480266849",
    appId: "1:348480266849:web:301522e8bee4e6ba528020"
  },
  cloudinary: { cloud: "dyjge6xkq", preset: "pagina18" },

  evento: { nombre: "Tomas", fecha: "5 de diciembre de 2026", firma: "18 de Tomas · 05/12/2026" },

  // 🎬 TU VIDEO. Usá UNA de las dos opciones (la otra dejala vacía):
  //   youtube: pegá solo el ID del video (lo que va después de "v=" o "youtu.be/"), subilo como "No listado"
  //   file:    link directo a un .mp4 (por ejemplo, de Cloudinary)
  videos: [
    { titulo: "Ustedes son una parte de quien soy", youtube: "rD0gl0GahGA" },
    { titulo: "Como fue mi camino, siempre junto a ustedes", drive: "135ZGpAL7N7z8g4Xvz7DFACdZlx1yCSOY" },
  ],
 

  // 🎁 Regalos (opcional). Si dejás "alias" vacío, la sección no aparece.
  regalos: {
    alias: "Tomas.tomate.qso",
    link: "https://mpago.la/2c1zBUy",          // link de Mercado Pago (dejalo vacío si no querés botón)
    titulo: "¿Querés dejarme algo?",
    texto: "Lo más lindo de la noche fue tenerlos ahí. Si igual querés hacerme un regalo, no es obligatorio, toda donación es bienvenida."
  },

  // 🔑 Tu mail de Google. Con ese mail entrás al panel privado (anfitrion.html), leés los mensajes
  // privados y podés borrar lo que quieras. Tiene que ser el MISMO que está en database.rules.json.
  hostEmail: "tomasezequielcirulli@gmail.com",

  // Límites de subida (el plan gratis de Cloudinary acepta videos de hasta 100 MB)
  maxVideoMB: 100,
  maxParalelo: 3
};
