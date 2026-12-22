/**
 * validaciones.js
 * ---------------------------------------------------------------
 * Validaciones de los datos que llegan a la API. Cada función
 * devuelve un texto con el error (el mismo que se le muestra al
 * usuario) o null si todo está bien.
 *
 * Se hacen en el servidor porque el navegador se puede saltar:
 * cualquiera puede mandar una petición directo con Postman.
 * ---------------------------------------------------------------
 */

const mongoose = require("mongoose");

const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Mínimo 8 caracteres, con una mayúscula, una minúscula y un número.
const REGEX_CONTRASENA = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

const MAX_MENSAJE = 500;
const MAX_FOTOS = 5;
const TIEMPOS_MINIMOS = ["4 horas", "8 horas", "1 día"];

const esTexto = (valor) => typeof valor === "string";
const textoLleno = (valor) => esTexto(valor) && valor.trim().length > 0;
const esEntero = (valor) => Number.isInteger(valor);
const esNumero = (valor) => typeof valor === "number" && Number.isFinite(valor);

/** Comprueba que un id tenga el formato de ObjectId de MongoDB. */
function esIdValido(id) {
  return esTexto(id) && mongoose.isValidObjectId(id);
}

/** Registro de usuario (RN-02 y RN-03). */
function validarRegistro({ nombre, correo, contrasena, rol }) {
  if (!textoLleno(nombre) || !textoLleno(correo) || !esTexto(contrasena) || contrasena.length === 0) {
    return "Nombre, correo y contraseña son obligatorios.";
  }
  if (nombre.trim().length > 100) {
    return "El nombre no puede pasar de 100 caracteres.";
  }
  if (!REGEX_CORREO.test(correo.trim())) {
    return "Ingresa un correo electrónico válido (ej: nombre@dominio.com).";
  }
  if (!REGEX_CONTRASENA.test(contrasena)) {
    return "La contraseña debe tener mínimo 8 caracteres, incluir una mayúscula, una minúscula y un número.";
  }
  if (rol !== undefined && !["cliente", "anfitrion"].includes(rol)) {
    return "El rol indicado no es válido. Elige cliente o anfitrión.";
  }
  return null;
}

/** Inicio de sesión: solo se verifica que lleguen textos. */
function validarLogin({ correo, contrasena }) {
  if (!textoLleno(correo) || !esTexto(contrasena) || contrasena.length === 0) {
    return "Correo y contraseña son obligatorios.";
  }
  return null;
}

/** Recuperación de contraseña. */
function validarCorreo(correo) {
  if (!textoLleno(correo)) return "El correo es obligatorio.";
  if (!REGEX_CORREO.test(correo.trim())) return "Ingresa un correo electrónico válido (ej: nombre@dominio.com).";
  return null;
}

/** Mensaje dentro de una reserva (RN-09). */
function validarMensaje(mensaje) {
  if (!textoLleno(mensaje)) return "Escribe un mensaje antes de enviarlo.";
  if (mensaje.trim().length > MAX_MENSAJE) return `El mensaje no puede pasar de ${MAX_MENSAJE} caracteres.`;
  return null;
}

/**
 * Datos de un salón. Al crear (parcial = false) los obligatorios deben
 * venir completos; al editar (parcial = true) solo se revisa lo que llegue.
 */
function validarSalon(datos, parcial = false) {
  const { nombre, descripcion, capacidad, ubicacion, precio, extras, fotos, diasMinimo, tiempoMinimo, pagoOnline, pagoPresencial } = datos;

  if (!parcial) {
    const faltaAlgo = !textoLleno(nombre) || !textoLleno(descripcion) || !textoLleno(ubicacion) || capacidad === undefined || precio === undefined;
    if (faltaAlgo) return "Completa todos los datos obligatorios del salón.";
  }

  if (nombre !== undefined && (!textoLleno(nombre) || nombre.trim().length > 150)) return "El nombre del salón es obligatorio y no puede pasar de 150 caracteres.";
  if (descripcion !== undefined && (!textoLleno(descripcion) || descripcion.trim().length > 2000)) return "La descripción es obligatoria y no puede pasar de 2000 caracteres.";
  if (ubicacion !== undefined && (!textoLleno(ubicacion) || ubicacion.trim().length > 255)) return "La ubicación es obligatoria y no puede pasar de 255 caracteres.";
  if (capacidad !== undefined && (!esEntero(capacidad) || capacidad < 1)) return "La capacidad debe ser un número entero de 1 o más.";
  if (precio !== undefined && (!esNumero(precio) || precio < 0)) return "El precio debe ser un número de 0 o más.";
  if (extras !== undefined && (!Array.isArray(extras) || !extras.every(esTexto))) return "Los extras no tienen un formato válido.";
  if (fotos !== undefined) {
    if (!Array.isArray(fotos) || !fotos.every(esTexto)) return "Las fotos no tienen un formato válido.";
    if (fotos.length > MAX_FOTOS) return `Un salón puede tener máximo ${MAX_FOTOS} fotos.`;
  }
  if (diasMinimo !== undefined && (!esEntero(diasMinimo) || diasMinimo < 1)) return "Los días mínimos deben ser un número entero de 1 o más.";
  if (tiempoMinimo !== undefined && !TIEMPOS_MINIMOS.includes(tiempoMinimo)) return "El tiempo mínimo de alquiler no es válido.";
  if (pagoOnline !== undefined && typeof pagoOnline !== "boolean") return "La opción de pago en línea no es válida.";
  if (pagoPresencial !== undefined && typeof pagoPresencial !== "boolean") return "La opción de pago presencial no es válida.";
  return null;
}

/** Solicitud de reserva (RN-06 y RN-07; la capacidad se compara en el controlador). */
function validarReserva({ salonId, fecha, invitados, mensaje }) {
  if (!salonId || !fecha || invitados === undefined || invitados === null || invitados === "") {
    return "Completa la fecha y los invitados para solicitar la reserva.";
  }
  if (!esIdValido(salonId)) return "El salón indicado no es válido.";
  if (!esTexto(fecha) || Number.isNaN(new Date(fecha).getTime())) return "Selecciona una fecha futura válida.";
  if (!esEntero(Number(invitados)) || Number(invitados) < 1) return "Los invitados deben ser un número entero de 1 o más.";
  if (mensaje !== undefined && (!esTexto(mensaje) || mensaje.length > MAX_MENSAJE)) {
    return `El mensaje para el anfitrión no puede pasar de ${MAX_MENSAJE} caracteres.`;
  }
  return null;
}

module.exports = {
  esIdValido,
  validarRegistro,
  validarLogin,
  validarCorreo,
  validarMensaje,
  validarSalon,
  validarReserva,
  MAX_MENSAJE,
  MAX_FOTOS,
};
