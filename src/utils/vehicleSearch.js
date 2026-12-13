const normalizarTexto = (valor) => String(valor ?? '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLocaleLowerCase('es-CL');

export function filtrarVehiculos(vehiculos, termino) {
  const terminos = normalizarTexto(termino).split(/\s+/).filter(Boolean);
  if (terminos.length === 0) {
    return vehiculos;
  }

  return vehiculos.filter((vehiculo) => {
    const campos = [
      vehiculo.marca,
      vehiculo.modelo,
      vehiculo.anio,
      vehiculo.ano,
      vehiculo.year,
      vehiculo.nombre,
      vehiculo.categoria
    ].map(normalizarTexto);

    return terminos.every((palabra) => campos.some((campo) => campo.includes(palabra)));
  });
}
