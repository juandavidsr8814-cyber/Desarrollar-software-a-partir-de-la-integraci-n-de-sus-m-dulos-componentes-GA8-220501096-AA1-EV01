/**
 * Pruebas de las validaciones del servidor (sin base de datos).
 * Ejecutar con: npm test
 */
const test = require("node:test");
const assert = require("node:assert/strict");
const v = require("../src/utils/validaciones");

const registroOk = { nombre: "Ana Pérez", correo: "ana@correo.com", contrasena: "Clave1234", rol: "cliente" };

test("registro válido pasa", () => assert.equal(v.validarRegistro(registroOk), null));
test("registro: campos vacíos", () => assert.match(v.validarRegistro({ ...registroOk, nombre: "  " }), /obligatorios/));
test("registro: correo mal formado", () => assert.match(v.validarRegistro({ ...registroOk, correo: "ana@correo" }), /correo/));
test("registro: contraseña sin mayúscula", () => assert.match(v.validarRegistro({ ...registroOk, contrasena: "clave1234" }), /mayúscula/));
test("registro: contraseña corta", () => assert.match(v.validarRegistro({ ...registroOk, contrasena: "Ab1" }), /8 caracteres/));
test("registro: rol inventado", () => assert.match(v.validarRegistro({ ...registroOk, rol: "administrativo" }), /rol/));
test("registro: objeto en vez de texto", () => assert.ok(v.validarRegistro({ ...registroOk, correo: { $gt: "" } })));

test("login: faltan datos", () => assert.ok(v.validarLogin({ correo: "a@b.co" })));
test("recuperar: correo inválido", () => assert.ok(v.validarCorreo("sin-arroba")));

test("mensaje vacío", () => assert.match(v.validarMensaje("   "), /Escribe un mensaje/));
test("mensaje de 501 caracteres", () => assert.match(v.validarMensaje("a".repeat(501)), /500/));
test("mensaje de 500 caracteres pasa", () => assert.equal(v.validarMensaje("a".repeat(500)), null));

const salonOk = { nombre: "Salón Jardín", descripcion: "Amplio", capacidad: 50, ubicacion: "Bogotá", precio: 1200000 };
test("salón válido pasa", () => assert.equal(v.validarSalon(salonOk), null));
test("salón: falta el nombre", () => assert.match(v.validarSalon({ ...salonOk, nombre: "" }), /obligatorios/));
test("salón: capacidad 0", () => assert.match(v.validarSalon({ ...salonOk, capacidad: 0 }), /capacidad/));
test("salón: capacidad decimal", () => assert.ok(v.validarSalon({ ...salonOk, capacidad: 10.5 })));
test("salón: precio negativo", () => assert.match(v.validarSalon({ ...salonOk, precio: -1 }), /precio/));
test("salón: más de 5 fotos", () => assert.match(v.validarSalon({ ...salonOk, fotos: Array(6).fill("x") }), /5 fotos/));
test("salón: edición parcial solo revisa lo enviado", () => assert.equal(v.validarSalon({ precio: 900000 }, true), null));

const idOk = "64b7f0c2a1b2c3d4e5f60718";
const reservaOk = { salonId: idOk, fecha: "2030-05-20", invitados: 20, mensaje: "Cumpleaños" };
test("reserva válida pasa", () => assert.equal(v.validarReserva(reservaOk), null));
test("reserva: faltan datos", () => assert.match(v.validarReserva({ salonId: idOk }), /Completa/));
test("reserva: id de salón inválido", () => assert.match(v.validarReserva({ ...reservaOk, salonId: "123" }), /salón/));
test("reserva: fecha imposible", () => assert.match(v.validarReserva({ ...reservaOk, fecha: "no-es-fecha" }), /fecha/));
test("reserva: invitados negativos", () => assert.match(v.validarReserva({ ...reservaOk, invitados: -3 }), /invitados/));
test("reserva: mensaje largo", () => assert.match(v.validarReserva({ ...reservaOk, mensaje: "a".repeat(501) }), /500/));
