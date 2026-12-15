// PRECIOS ARGENTINA · buscador de la página pública. Lee window.DATOS (lo escribe sitio.py).
(function () {
  'use strict';
  var datos = window.DATOS || { selecciones: [] };
  var sel = datos.selecciones;
  var $ = function (id) { return document.getElementById(id); };
  var norm = function (t) {
    return String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9ñ ]+/g, ' ').replace(/\s+/g, ' ').trim();
  };
  var pesos = function (n) { return '$ ' + Number(n).toLocaleString('es-AR', { maximumFractionDigits: 0 }); };
  var fechaHora = function (iso) {
    var d = new Date(iso);
    if (isNaN(d)) return '';
    return d.toLocaleString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }) + ' h';
  };
  var el = function (tag, clase, texto) {
    var n = document.createElement(tag);
    if (clase) n.className = clase;
    if (texto !== undefined && texto !== null) n.textContent = texto;
    return n;
  };

  var categoria = 'Todas';
  var consulta = '';

  // Chips de categoría
  var cats = ['Todas'];
  sel.forEach(function (s) { s.productos.forEach(function (p) { if (p.categoria && cats.indexOf(p.categoria) < 0) cats.push(p.categoria); }); });
  var filtros = $('filtros');
  cats.forEach(function (c) {
    var b = el('button', 'chip', c);
    b.type = 'button';
    b.setAttribute('aria-pressed', c === categoria ? 'true' : 'false');
    b.addEventListener('click', function () { categoria = c; actualizar(); });
    filtros.appendChild(b);
  });

  function tarjeta(p) {
    var t = el('article', 'tarjeta');
    var f = el('div', 'foto');
    if (p.foto) {
      var img = el('img');
      img.src = p.foto; img.alt = p.nombre; img.loading = 'lazy'; img.width = 600; img.height = 600;
      f.appendChild(img);
    }
    if (p.descuento) f.appendChild(el('span', 'descuento', '-' + p.descuento + '%'));
    t.appendChild(f);
    var c = el('div', 'cuerpo');
    if (p.categoria) c.appendChild(el('span', 'categoria', p.categoria));
    c.appendChild(el('h3', 'nombre', p.nombre));
    if (p.datos && p.datos.length) {
      var ul = el('ul', 'datos');
      p.datos.forEach(function (d) { ul.appendChild(el('li', null, d)); });
      c.appendChild(ul);
    }
    var pr = el('div', 'precios');
    if (p.precio_anterior && p.precio_anterior > p.precio) pr.appendChild(el('div', 'antes', pesos(p.precio_anterior)));
    pr.appendChild(el('div', 'ahora', pesos(p.precio)));
    pr.appendChild(el('div', 'leido', 'Precio al ' + fechaHora(p.leido) + '. Puede cambiar.'));
    c.appendChild(pr);
    var a = el('a', 'boton', 'Ver en Mercado Libre');
    a.href = p.enlace; a.target = '_blank'; a.rel = 'noopener sponsored';
    a.setAttribute('aria-label', 'Ver ' + p.nombre + ' en Mercado Libre');
    c.appendChild(a);
    t.appendChild(c);
    return t;
  }

  function actualizar() {
    Array.prototype.forEach.call(filtros.children, function (b) { b.setAttribute('aria-pressed', b.textContent === categoria ? 'true' : 'false'); });
    var q = norm(consulta);
    var cont = $('resultados');
    cont.textContent = '';
    var total = 0, porPalabra = '';
    sel.forEach(function (s) {
      var esPalabra = q && norm(s.palabra) === q;
      var prods = s.productos.filter(function (p) {
        if (categoria !== 'Todas' && p.categoria !== categoria) return false;
        if (!q || esPalabra) return true;
        return norm([p.nombre, p.titulo, p.categoria, s.titulo].join(' ')).indexOf(q) >= 0;
      });
      if (!prods.length) return;
      if (esPalabra) porPalabra = s.palabra;
      total += prods.length;
      var sec = el('section', 'seleccion' + (esPalabra ? ' destacada' : ''));
      var cab = el('div', 'seleccion-cabeza');
      cab.appendChild(el('h2', 'negrita', s.titulo));
      cab.appendChild(el('span', 'palabra', s.palabra));
      cab.appendChild(el('span', 'fecha', 'Publicada el ' + s.fecha_texto));
      sec.appendChild(cab);
      var g = el('div', 'grilla');
      prods.forEach(function (p) { g.appendChild(tarjeta(p)); });
      sec.appendChild(g);
      if (esPalabra) cont.insertBefore(sec, cont.firstChild); else cont.appendChild(sec);
    });
    var estado = $('estado');
    if (!sel.length) {
      estado.textContent = '';
      var v = el('div', 'vacio', 'Todavía no hay publicaciones. Seguinos en Instagram, Facebook o TikTok para ver las primeras.');
      cont.appendChild(v);
    } else if (!total) {
      estado.textContent = '';
      cont.appendChild(el('div', 'vacio', 'No encontramos productos con esa búsqueda. Probá con otra palabra o elegí "Todas".'));
    } else {
      estado.textContent = porPalabra ? 'Estos son los productos de la publicación ' + porPalabra + '.'
        : total + (total === 1 ? ' producto' : ' productos') + (q ? ' para "' + consulta.trim() + '"' : '') + (categoria !== 'Todas' ? ' en ' + categoria : '') + '.';
    }
  }

  var input = $('busqueda');
  $('formulario').addEventListener('submit', function (e) { e.preventDefault(); consulta = input.value; actualizar(); });
  input.addEventListener('input', function () { consulta = input.value; actualizar(); });
  // Permite enlazar directo a una palabra: ...?p=QUIERO
  var inicial = new URLSearchParams(location.search).get('p');
  if (inicial) { input.value = inicial; consulta = inicial; }
  actualizar();
})();
