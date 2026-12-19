// ==UserScript==
// @name         Pepperland Mods — Aplicar portada en lote
// @namespace    pepperland-mods
// @version      1.0.0
// @description  Aplica la misma portada a todos los archivos tildados en el Media Manager, automatizando el flujo real de Editar -> Portada del álbum -> Guardar, archivo por archivo.
// @author       Fede Hartman
// @match        https://radio.hartman.works/*
// @updateURL    https://raw.githubusercontent.com/fedehartman1981/pepperland-radio/main/mods/02-bulk-art-upload/pepperland-bulk-art-upload.user.js
// @downloadURL  https://raw.githubusercontent.com/fedehartman1981/pepperland-radio/main/mods/02-bulk-art-upload/pepperland-bulk-art-upload.user.js
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  const TOOLBAR_SELECTOR = '#station_media .datatable-toolbar-top';
  const BUTTON_ID = 'pepperland-bulk-art-btn';

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function waitFor(check, { timeout = 8000, interval = 150 } = {}) {
    return new Promise((resolve, reject) => {
      const start = Date.now();
      const tick = () => {
        const result = check();
        if (result) {
          resolve(result);
          return;
        }
        if (Date.now() - start > timeout) {
          reject(new Error('Timeout esperando: ' + check.toString()));
          return;
        }
        setTimeout(tick, interval);
      };
      tick();
    });
  }

  function findButtonByText(root, text) {
    const candidates = root.querySelectorAll('button, a.nav-link, a.btn');
    const target = text.trim().toLowerCase();
    for (const el of candidates) {
      if (el.textContent.trim().toLowerCase() === target) {
        return el;
      }
    }
    return null;
  }

  // Detecta cuándo termina el POST de subida de portada (/api/station/{id}/art/{fileId})
  // para no avanzar al siguiente archivo antes de tiempo.
  function waitForArtUploadResponse(timeout = 10000) {
    return new Promise((resolve) => {
      let settled = false;
      const finish = () => {
        if (!settled) {
          settled = true;
          cleanup();
          resolve();
        }
      };

      const originalFetch = window.fetch;
      window.fetch = function (input, init) {
        const url = typeof input === 'string' ? input : input && input.url;
        const p = originalFetch.apply(this, arguments);
        if (url && url.includes('/art/')) {
          p.then(finish).catch(finish);
        }
        return p;
      };

      const originalSend = XMLHttpRequest.prototype.send;
      const originalOpen = XMLHttpRequest.prototype.open;
      XMLHttpRequest.prototype.open = function (method, url, ...rest) {
        this.__pepperlandArtUrl = url;
        return originalOpen.call(this, method, url, ...rest);
      };
      XMLHttpRequest.prototype.send = function (...args) {
        if (this.__pepperlandArtUrl && String(this.__pepperlandArtUrl).includes('/art/')) {
          this.addEventListener('loadend', finish);
        }
        return originalSend.apply(this, args);
      };

      function cleanup() {
        window.fetch = originalFetch;
        XMLHttpRequest.prototype.open = originalOpen;
        XMLHttpRequest.prototype.send = originalSend;
      }

      setTimeout(finish, timeout);
    });
  }

  async function applyArtToRow(row, file) {
    const editBtn = Array.from(row.querySelectorAll('button')).find(
      (b) => b.textContent.trim().toLowerCase() === 'editar'
    );
    if (!editBtn) throw new Error('No se encontró el botón Editar en esta fila.');
    editBtn.click();

    const modal = await waitFor(() => {
      const m = document.querySelector('.modal.show[aria-label="Editar archivo"]');
      return m && m.offsetParent !== null ? m : null;
    });

    const artTab = await waitFor(() => findButtonByText(modal, 'Portada del álbum'));
    artTab.click();

    const input = await waitFor(() => modal.querySelector('#edit_form_art'));

    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(file);
    input.files = dataTransfer.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));

    await waitForArtUploadResponse();
    await sleep(400);

    const saveBtn = await waitFor(() => findButtonByText(modal, 'Guardar cambios'));
    saveBtn.click();

    await sleep(800);

    const closeBtn = findButtonByText(modal, 'Cerrar');
    if (closeBtn) closeBtn.click();

    await sleep(400);
  }

  function getSelectedRows() {
    return Array.from(document.querySelectorAll('#station_media tbody tr')).filter((row) => {
      const checkbox = row.querySelector('td.checkbox input[type="checkbox"]');
      return checkbox && checkbox.checked;
    });
  }

  function showStatus(text) {
    let el = document.getElementById('pepperland-bulk-art-status');
    if (!el) {
      el = document.createElement('div');
      el.id = 'pepperland-bulk-art-status';
      el.style.position = 'fixed';
      el.style.bottom = '48px';
      el.style.right = '12px';
      el.style.zIndex = '999999';
      el.style.padding = '8px 14px';
      el.style.borderRadius = '6px';
      el.style.background = '#1b1b1b';
      el.style.color = '#f5f5f5';
      el.style.fontFamily = 'system-ui, sans-serif';
      el.style.fontSize = '13px';
      el.style.boxShadow = '0 2px 6px rgba(0,0,0,0.3)';
      document.body.appendChild(el);
    }
    el.textContent = text;
    return el;
  }

  function hideStatus() {
    const el = document.getElementById('pepperland-bulk-art-status');
    if (el) el.remove();
  }

  async function runBulkArtUpload(file) {
    const rows = getSelectedRows();
    if (rows.length === 0) {
      alert('No hay archivos tildados. Tildá los checkboxes de los archivos que querés actualizar y volvé a intentar.');
      return;
    }

    const confirmed = confirm(
      `Vas a aplicar "${file.name}" como portada a ${rows.length} archivo(s). ` +
      'Esto va a modificar esos archivos en tu biblioteca real. ¿Continuar?'
    );
    if (!confirmed) return;

    let done = 0;
    let failed = [];

    for (const row of rows) {
      const nameEl = row.querySelector('a.name');
      const label = nameEl ? nameEl.textContent.trim() : `fila ${done + 1}`;
      showStatus(`Aplicando portada (${done + 1}/${rows.length}): ${label}`);
      try {
        await applyArtToRow(row, file);
        done++;
      } catch (err) {
        console.error('[Pepperland Mods] Falló al aplicar portada a', label, err);
        failed.push(label);
        done++;
      }
    }

    hideStatus();
    if (failed.length === 0) {
      alert(`Listo: portada aplicada a ${rows.length} archivo(s).`);
    } else {
      alert(
        `Terminado con errores: ${rows.length - failed.length} ok, ${failed.length} fallaron.\n` +
        failed.join('\n')
      );
    }
  }

  function pickFileAndRun() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.style.display = 'none';
    document.body.appendChild(input);
    input.addEventListener('change', () => {
      const file = input.files && input.files[0];
      input.remove();
      if (file) runBulkArtUpload(file);
    });
    input.click();
  }

  function injectButton() {
    const toolbar = document.querySelector(TOOLBAR_SELECTOR);
    if (!toolbar || document.getElementById(BUTTON_ID)) return;

    const btn = document.createElement('button');
    btn.id = BUTTON_ID;
    btn.type = 'button';
    btn.className = 'btn btn-primary btn-sm';
    btn.style.marginLeft = '8px';
    btn.textContent = 'Aplicar portada a selección';
    btn.addEventListener('click', pickFileAndRun);

    toolbar.appendChild(btn);
  }

  const observer = new MutationObserver(() => injectButton());
  observer.observe(document.body, { childList: true, subtree: true });
  injectButton();
})();
