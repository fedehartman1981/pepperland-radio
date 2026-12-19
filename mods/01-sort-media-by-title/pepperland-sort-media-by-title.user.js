// ==UserScript==
// @name         Pepperland Mods — Ordenar Media Manager por título
// @namespace    pepperland-mods
// @version      1.0.0
// @description  Cuando el Media Manager ordena por "Nombre", pide al servidor que ordene por el texto visible (Artista - Título) en vez de por el nombre de archivo.
// @author       Fede Hartman
// @match        https://radio.hartman.works/*
// @updateURL    https://raw.githubusercontent.com/fedehartman1981/pepperland-radio/main/mods/01-sort-media-by-title/pepperland-sort-media-by-title.user.js
// @downloadURL  https://raw.githubusercontent.com/fedehartman1981/pepperland-radio/main/mods/01-sort-media-by-title/pepperland-sort-media-by-title.user.js
// @run-at       document-start
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  // El Media Manager pide /api/station/{id}/files/list?...&sort=path&sortOrder=ASC
  // cuando se hace click en la columna "Nombre". El campo "path" es el nombre
  // de archivo interno; el campo "text" del JSON de respuesta es el texto
  // visible ("Artista - Título"). Acá solo reescribimos sort=path -> sort=text,
  // dejando cualquier otro campo de orden (tamaño, álbum, fecha, etc.) intacto.
  function patchUrl(urlStr) {
    try {
      const url = new URL(urlStr, location.origin);
      if (url.pathname.includes('/files/list') && url.searchParams.get('sort') === 'path') {
        url.searchParams.set('sort', 'text');
      }
      return url.toString();
    } catch (e) {
      return urlStr;
    }
  }

  const originalFetch = window.fetch;
  if (originalFetch) {
    window.fetch = function (input, init) {
      if (typeof input === 'string') {
        input = patchUrl(input);
      } else if (input && typeof input === 'object' && 'url' in input) {
        const newUrl = patchUrl(input.url);
        if (newUrl !== input.url) {
          input = new Request(newUrl, input);
        }
      }
      return originalFetch.call(this, input, init);
    };
  }

  const originalOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (method, url, ...rest) {
    return originalOpen.call(this, method, patchUrl(url), ...rest);
  };
})();
