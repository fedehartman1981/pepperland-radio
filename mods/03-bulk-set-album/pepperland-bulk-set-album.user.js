// ==UserScript==
// @name         Pepperland Mods — Aplicar álbum en lote
// @namespace    pepperland-mods
// @version      1.0.0
// @description  Aplica el mismo nombre de álbum a todos los archivos tildados en el Media Manager, automatizando Editar -> campo Álbum -> Guardar, archivo por archivo.
// @author       Fede Hartman
// @match        https://radio.hartman.works/*
// @updateURL    https://raw.githubusercontent.com/fedehartman1981/pepperland-radio/main/mods/03-bulk-set-album/pepperland-bulk-set-album.user.js
// @downloadURL  https://raw.githubusercontent.com/fedehartman1981/pepperland-radio/main/mods/03-bulk-set-album/pepperland-bulk-set-album.user.js
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  const TOOLBAR_SELECTOR = '#station_media .datatable-toolbar-top';
  const BUTTON_ID = 'pepperland-bulk-album-btn';
  const FIELD_LABEL = 'Álbum de la canción';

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

  function findInputByLabel(root, labelText) {
    const labels = root.querySelectorAll('label');
    const target = labelText.trim().toLowerCase();
    for (const label of labels) {
      if (label.textContent.trim().toLowerCase() === target) {
        const forId = label.getAttribute('for');
        if (forId) {
          const input = root.querySelector('#' + CSS.escape(forId));
          if (input) return input;
        }
      }
    }
    return null;
  }

  function setNativeInputValue(input, value) {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    setter.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }

  async function applyAlbumToRow(row, albumName) {
    const editBtn = Array.from(row.querySelectorAll('button')).find(
      (b) => b.textContent.trim().toLowerCase() === 'editar'
    );
    if (!editBtn) throw new Error('No se encontró el botón Editar en esta fila.');
    editBtn.click();

    const modal = await waitFor(() => {
      const m = document.querySelector('.modal.show[aria-label="Editar archivo"]');
      return m && m.offsetParent !== null ? m : null;
    });

    const input = await waitFor(() => findInputByLabel(modal, FIELD_LABEL));
    setNativeInputValue(input, albumName);

    const saveBtn = await waitFor(() => findButtonByText(modal, 'Guardar cambios'));
    saveBtn.click();

    await sleep(700);

    const closeBtn = findButtonByText(modal, 'Cerrar');
    if (closeBtn) closeBtn.click();

    await sleep(300);
  }

  function getSelectedRows() {
    return Array.from(document.querySelectorAll('#station_media tbody tr')).filter((row) => {
      const checkbox = row.querySelector('td.checkbox input[type="checkbox"]');
      return checkbox && checkbox.checked;
    });
  }

  function showStatus(text) {
    let el = document.getElementById('pepperland-bulk-album-status');
    if (!el) {
      el = document.createElement('div');
      el.id = 'pepperland-bulk-album-status';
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
    const el = document.getElementById('pepperland-bulk-album-status');
    if (el) el.remove();
  }

  async function runBulkAlbumUpdate(albumName) {
    const rows = getSelectedRows();
    if (rows.length === 0) {
      alert('No hay archivos tildados. Tildá los checkboxes de los archivos que querés actualizar y volvé a intentar.');
      return;
    }

    const confirmed = confirm(
      `Vas a poner el álbum "${albumName}" en ${rows.length} archivo(s). ` +
      'Esto va a modificar esos archivos en tu biblioteca real. ¿Continuar?'
    );
    if (!confirmed) return;

    let done = 0;
    let failed = [];

    for (const row of rows) {
      const nameEl = row.querySelector('a.name');
      const label = nameEl ? nameEl.textContent.trim() : `fila ${done + 1}`;
      showStatus(`Aplicando álbum (${done + 1}/${rows.length}): ${label}`);
      try {
        await applyAlbumToRow(row, albumName);
        done++;
      } catch (err) {
        console.error('[Pepperland Mods] Falló al aplicar álbum a', label, err);
        failed.push(label);
        done++;
      }
    }

    hideStatus();
    if (failed.length === 0) {
      alert(`Listo: álbum aplicado a ${rows.length} archivo(s).`);
    } else {
      alert(
        `Terminado con errores: ${rows.length - failed.length} ok, ${failed.length} fallaron.\n` +
        failed.join('\n')
      );
    }
  }

  function promptAndRun() {
    const albumName = window.prompt('Nombre de álbum a aplicar a los archivos tildados:', '');
    if (!albumName) return;
    runBulkAlbumUpdate(albumName.trim());
  }

  function injectButton() {
    const toolbar = document.querySelector(TOOLBAR_SELECTOR);
    if (!toolbar || document.getElementById(BUTTON_ID)) return;

    const btn = document.createElement('button');
    btn.id = BUTTON_ID;
    btn.type = 'button';
    btn.className = 'btn btn-primary btn-sm';
    btn.style.marginLeft = '8px';
    btn.textContent = 'Aplicar álbum a selección';
    btn.addEventListener('click', promptAndRun);

    toolbar.appendChild(btn);
  }

  const observer = new MutationObserver(() => injectButton());
  observer.observe(document.body, { childList: true, subtree: true });
  injectButton();
})();
