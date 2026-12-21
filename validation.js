/* ==========================================================
 * TrackFlow — validation.js
 * Validación integral del formulario de solicitud de
 * servicios logísticos (ES6+, JavaScript puro).
 * ========================================================== */

(function () {
  'use strict';

  // --- Referencias al DOM -------------------------------------------------
  const form = document.getElementById('trackflow-form');
  const messagesContainer = document.getElementById('form-messages');

  // Mapa de campos: clave = id del input, valor = objeto de configuración
  const fields = {
    'nombre-completo': {
      selector: '#nombre-completo',
      errorId: 'error-nombre-completo',
      validate: (value) => {
        if (!value || value.trim().length < 2) {
          return 'El nombre debe tener al menos 2 caracteres.';
        }
        return '';
      },
    },
    correo: {
      selector: '#correo',
      errorId: 'error-correo',
      validate: (value) => {
        if (!value || !value.trim()) {
          return 'El correo corporativo es obligatorio.';
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value.trim())) {
          return 'Introduce un correo electrónico válido (ej. nombre@empresa.com).';
        }
        return '';
      },
    },
    telefono: {
      selector: '#telefono',
      errorId: 'error-telefono',
      validate: (value) => {
        if (!value || !value.trim()) {
          return 'El teléfono es obligatorio.';
        }
        // Acepta: +34 600 123 456, (555) 123-4567, 5551234567, +1-555-123-4567
        const digits = value.replace(/[\s\-().+]/g, '');
        if (digits.length < 7 || digits.length > 15) {
          return 'Introduce un número de teléfono válido (mín. 7 dígitos).';
        }
        return '';
      },
    },
    marca: {
      selector: '#marca',
      errorId: 'error-marca',
      validate: (value) => {
        if (!value || value.trim().length < 2) {
          return 'El nombre de la marca debe tener al menos 2 caracteres.';
        }
        return '';
      },
    },
    mercado: {
      selector: '#mercado',
      errorId: 'error-mercado',
      validate: (value) => {
        if (!value || value === '') {
          return 'Selecciona un mercado principal.';
        }
        return '';
      },
    },
    almacen: {
      selector: '#almacen',
      errorId: 'error-almacen',
      validate: (value) => {
        if (!value || value === '') {
          return 'Selecciona un almacén de referencia.';
        }
        return '';
      },
    },
    'volumen-pedidos': {
      selector: '#volumen-pedidos',
      errorId: 'error-volumen-pedidos',
      validate: (value) => {
        if (!value && value !== 0) {
          return 'El volumen mensual estimado es obligatorio.';
        }
        const num = Number(value);
        if (!Number.isInteger(num) || num <= 0) {
          return 'Introduce un número entero mayor que 0.';
        }
        return '';
      },
    },
    'porcentaje-devoluciones': {
      selector: '#porcentaje-devoluciones',
      errorId: 'error-porcentaje-devoluciones',
      validate: (value) => {
        if (value === '' || value === null || value === undefined) {
          return 'El porcentaje estimado de devoluciones es obligatorio.';
        }
        const num = Number(value);
        if (!Number.isFinite(num) || num < 0 || num > 100) {
          return 'El porcentaje debe estar entre 0 y 100.';
        }
        return '';
      },
      // Aviso informativo para valores > 25%
      warning: (value) => {
        const num = Number(value);
        if (num > 25) {
          return `Has indicado un ${num}% de devoluciones, superior al rango habitual del 18%–25% en TrackFlow. Esto requerirá una revisión especial con el equipo de Logística Inversa.`;
        }
        return '';
      },
    },
    'fecha-inicio': {
      selector: '#fecha-inicio',
      errorId: 'error-fecha-inicio',
      validate: (value) => {
        if (!value) {
          return 'La fecha deseada de inicio es obligatoria.';
        }
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const selectedDate = new Date(value + 'T00:00:00');
        if (selectedDate < today) {
          return 'La fecha de inicio no puede ser anterior a hoy.';
        }
        return '';
      },
    },
  };

  // Servicios (checkboxes) se validan aparte
  const servicioCheckboxes = document.querySelectorAll(
    'input[name="servicios_interes"]'
  );
  const errorServicios = document.getElementById('error-servicios');

  // --- Utilidades ---------------------------------------------------------

  /**
   * Obtiene el elemento del input por su selector.
   * @param {string} selector - Selector CSS del campo.
   * @returns {HTMLElement|null}
   */
  function getEl(selector) {
    return document.querySelector(selector);
  }

  /**
   * Muestra un error en el contenedor del campo.
   * @param {string} errorId - ID del párrafo de error.
   * @param {string} message - Mensaje a mostrar (vacío para ocultar).
   * @param {HTMLElement} input - Elemento input asociado.
   */
  function showFieldError(errorId, message, input) {
    const errorEl = document.getElementById(errorId);
    if (!errorEl) return;

    if (message) {
      errorEl.textContent = message;
      errorEl.classList.remove('hidden');
      if (input) {
        input.setAttribute('aria-invalid', 'true');
        // Borde rojo (error) - quita borde verde si lo hubiera
        input.classList.remove('border-green-500', 'border-gray-300');
        input.classList.add('border-red-500');
      }
    } else {
      errorEl.textContent = '';
      errorEl.classList.add('hidden');
      if (input) {
        input.removeAttribute('aria-invalid');
        input.classList.remove('border-red-500');
        // Vuelve a borde neutro; si el campo tiene valor válido lo pintamos verde
        input.classList.add('border-gray-300');
      }
    }
  }

  /**
   * Marca visualmente un campo como válido (borde verde suave).
   * @param {HTMLElement} input
   */
  function markValid(input) {
    if (!input) return;
    // Solo marcar como válido si no tiene error activo
    if (input.getAttribute('aria-invalid') !== 'true') {
      input.classList.remove('border-red-500', 'border-gray-300');
      input.classList.add('border-green-500');
    }
  }

  /**
   * Limpia el estado visual de un campo (ni error ni válido).
   * @param {HTMLElement} input
   */
  function clearFieldState(input) {
    if (!input) return;
    input.removeAttribute('aria-invalid');
    input.classList.remove('border-red-500', 'border-green-500');
    input.classList.add('border-gray-300');
  }

  // --- Validación de campo individual ------------------------------------

  /**
   * Valida un campo por su clave en el mapa `fields`.
   * @param {string} key - Clave en el objeto `fields`.
   * @param {boolean} [markValidOnSuccess=false] - Si true, pinta borde verde.
   * @returns {string} Mensaje de error (vacío si es válido).
   */
  function validateField(key, markValidOnSuccess = false) {
    const field = fields[key];
    if (!field) return '';

    const input = getEl(field.selector);
    if (!input) return '';

    const value = input.value;
    const errorMsg = field.validate(value);

    // Mostrar aviso informativo si aplica (solo para devoluciones > 25%)
    let warningMsg = '';
    if (field.warning && typeof field.warning === 'function') {
      warningMsg = field.warning(value);
    }

    showFieldError(field.errorId, errorMsg, input);

    if (!errorMsg && markValidOnSuccess) {
      markValid(input);
    }

    // Si no hay error pero hay aviso, lo mostramos en el contenedor de errores
    // del campo (en verde/azul informativo)
    if (!errorMsg && warningMsg) {
      const errorEl = document.getElementById(field.errorId);
      if (errorEl) {
        errorEl.textContent = warningMsg;
        errorEl.className = 'mt-1 text-sm text-amber-700 bg-amber-50 rounded p-2';
        errorEl.removeAttribute('role');
      }
    } else if (!errorMsg) {
      // Restaurar el role alert si ya no hay warning
      const errorEl = document.getElementById(field.errorId);
      if (errorEl && !warningMsg) {
        errorEl.textContent = '';
        errorEl.className = 'mt-1 text-sm text-red-600 hidden';
        errorEl.setAttribute('role', 'alert');
      }
    }

    return errorMsg;
  }

  /**
   * Valida que al menos un servicio esté seleccionado.
   * @returns {string} Mensaje de error (vacío si es válido).
   */
  function validateServicios() {
    const checked = Array.from(servicioCheckboxes).some((cb) => cb.checked);
    if (!checked) {
      errorServicios.textContent =
        'Selecciona al menos un servicio de interés.';
      errorServicios.classList.remove('hidden');
      return 'Selecciona al menos un servicio de interés.';
    }
    errorServicios.textContent = '';
    errorServicios.classList.add('hidden');
    return '';
  }

  // --- Validación de coherencia mercado-almacén ---------------------------

  /**
   * Valida que la combinación mercado / almacén sea coherente.
   * Si mercado es "Estados Unidos" y almacén "Zaragoza", o viceversa,
   * muestra un aviso pero no bloquea (el usuario podría tener logística
   * invertida o cross-border).
   * @returns {{ mercadoError: string, almacenError: string }}
   */
  function validateMarketWarehouseCoherence() {
    const mercadoInput = getEl('#mercado');
    const almacenInput = getEl('#almacen');
    const mercadoVal = mercadoInput ? mercadoInput.value : '';
    const almacenVal = almacenInput ? almacenInput.value : '';

    // Si alguno no está seleccionado aún, no validamos coherencia
    if (!mercadoVal || !almacenVal) {
      return { mercadoError: '', almacenError: '' };
    }

    let mercadoError = '';
    let almacenError = '';

    if (mercadoVal === 'Estados Unidos' && almacenVal === 'Zaragoza') {
      almacenError =
        'Has seleccionado el mercado "Estados Unidos" pero el almacén "Zaragoza" está en España. Si tu operación requiere almacenamiento en ambos países, selecciona "Ambos" en mercado o almacén.';
    } else if (mercadoVal === 'España' && almacenVal === 'Los Ángeles') {
      almacenError =
        'Has seleccionado el mercado "España" pero el almacén "Los Ángeles" está en EE. UU. Si tu operación requiere almacenamiento en ambos países, selecciona "Ambos" en mercado o almacén.';
    }

    return { mercadoError, almacenError };
  }

  /**
   * Muestra el aviso de coherencia mercado-almacén sin bloquear.
   */
  function showCoherenceWarning() {
    const { mercadoError, almacenError } = validateMarketWarehouseCoherence();

    // Mostrar aviso en almacén (el campo más afectado)
    const almacenErrorEl = document.getElementById('almacen-error-coherence');
    if (almacenError) {
      if (!almacenErrorEl) {
        const container = document.getElementById('error-almacen');
        if (container) {
          const warning = document.createElement('p');
          warning.id = 'almacen-error-coherence';
          warning.className = 'mt-1 text-sm text-amber-700 bg-amber-50 rounded p-2';
          warning.textContent = almacenError;
          container.parentNode.insertBefore(warning, container.nextSibling);
        }
      } else {
        almacenErrorEl.textContent = almacenError;
        almacenErrorEl.classList.remove('hidden');
      }
    } else {
      if (almacenErrorEl) {
        almacenErrorEl.remove();
      }
    }
  }

  // --- Validación completa del formulario ---------------------------------

  /**
   * Valida todos los campos del formulario.
   * @returns {boolean} true si todo es válido.
   */
  function validateAll() {
    let isValid = true;

    // Validar campos individuales
    Object.keys(fields).forEach((key) => {
      const error = validateField(key, false);
      if (error) isValid = false;
    });

    // Validar servicios
    const servError = validateServicios();
    if (servError) isValid = false;

    // Mostrar aviso de coherencia (no bloqueante)
    showCoherenceWarning();

    return isValid;
  }

  // --- Eventos en tiempo real (input + blur) ------------------------------

  /**
   * Configura listeners de input y blur en todos los campos.
   */
  function setupRealtimeValidation() {
    // Campos estándar (input, select)
    Object.keys(fields).forEach((key) => {
      const field = fields[key];
      const input = getEl(field.selector);
      if (!input) return;

      // Al escribir (input): validar y pintar feedback
      input.addEventListener('input', function () {
        validateField(key, true);
        // Si el campo es mercado o almacén, actualizar aviso de coherencia
        if (key === 'mercado' || key === 'almacen') {
          showCoherenceWarning();
        }
      });

      // Al salir del campo (blur): validar con feedback visual
      input.addEventListener('blur', function () {
        validateField(key, true);
        if (key === 'mercado' || key === 'almacen') {
          showCoherenceWarning();
        }
      });
    });

    // Checkboxes de servicios
    servicioCheckboxes.forEach((cb) => {
      cb.addEventListener('change', function () {
        validateServicios();
        // Feedback visual en las tarjetas (Tailwind has-checked ya lo hace)
      });
    });
  }

  // --- Envío del formulario -----------------------------------------------

  form.addEventListener('submit', function (e) {
    // Limpiar mensajes globales previos
    messagesContainer.innerHTML = '';
    messagesContainer.className = 'mb-8';

    // Validar todo
    const isValid = validateAll();

    if (!isValid) {
      e.preventDefault();

      // Enfocar el primer campo inválido
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) {
        firstInvalid.focus();
        firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        // Podría ser que los servicios no estén seleccionados
        const firstService = document.querySelector(
          'input[name="servicios_interes"]'
        );
        if (firstService) {
          firstService.focus();
          firstService
            .closest('fieldset')
            ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }

      // Mostrar mensaje global de error
      messagesContainer.setAttribute('role', 'alert');
      messagesContainer.setAttribute('aria-live', 'assertive');
      messagesContainer.className =
        'mb-8 rounded-xl border border-red-200 bg-red-50 p-4';
      messagesContainer.innerHTML = `
        <div class="flex items-start gap-3">
          <svg class="mt-0.5 h-5 w-5 shrink-0 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
          <div>
            <p class="text-sm font-semibold text-red-800">Corrige los errores antes de enviar</p>
            <p class="text-sm text-red-700 mt-1">Revisa los campos marcados en rojo e inténtalo de nuevo.</p>
          </div>
        </div>
      `;
      return;
    }

    // --- Todo válido: mostrar resumen de éxito ---------------------------
    e.preventDefault();

    const formData = new FormData(form);

    // Recoger datos para el resumen
    const nombre = formData.get('nombre_completo') || '';
    const marcaNombre = formData.get('marca') || '';
    const mercado = formData.get('mercado') || '';
    const almacen = formData.get('almacen') || '';
    const volumen = formData.get('volumen_pedidos') || '';
    const devoluciones = formData.get('porcentaje_devoluciones') || '';
    const fecha = formData.get('fecha_inicio') || '';
    const serviciosSeleccionados = Array.from(
      document.querySelectorAll('input[name="servicios_interes"]:checked')
    ).map((cb) => cb.value);
    const notas = formData.get('notas') || '(sin comentarios)';

    messagesContainer.setAttribute('role', 'alert');
    messagesContainer.setAttribute('aria-live', 'polite');
    messagesContainer.className =
      'mb-8 rounded-xl border border-green-200 bg-green-50 p-6';

    messagesContainer.innerHTML = `
      <div class="flex items-start gap-3">
        <svg class="mt-0.5 h-6 w-6 shrink-0 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <div>
          <p class="text-base font-bold text-green-800">¡Solicitud enviada con éxito!</p>
          <p class="text-sm text-green-700 mt-1">
            Gracias, <strong>${escapeHtml(nombre)}</strong>. Hemos recibido tu solicitud de servicios logísticos para
            <strong>${escapeHtml(marcaNombre)}</strong>. El equipo de TrackFlow Tech la revisará y te contactará pronto.
          </p>
        </div>
      </div>
      <details class="mt-4">
        <summary class="cursor-pointer text-sm font-medium text-green-700 hover:text-green-800">Ver resumen de la solicitud</summary>
        <div class="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm text-green-800 bg-white/60 rounded-lg p-4">
          <div><span class="font-medium">Mercado:</span> ${escapeHtml(mercado)}</div>
          <div><span class="font-medium">Almacén:</span> ${escapeHtml(almacen)}</div>
          <div><span class="font-medium">Volumen mensual:</span> ${escapeHtml(volumen)} pedidos</div>
          <div><span class="font-medium">% Devoluciones:</span> ${escapeHtml(devoluciones)}%</div>
          <div class="sm:col-span-2"><span class="font-medium">Fecha de inicio:</span> ${escapeHtml(fecha)}</div>
          <div class="sm:col-span-2">
            <span class="font-medium">Servicios solicitados:</span>
            ${serviciosSeleccionados.length > 0 ? serviciosSeleccionados.map(s => `<span class="inline-block bg-green-100 text-green-800 text-xs font-medium px-2.5 py-1 rounded-full mr-1 mt-1">${escapeHtml(s)}</span>`).join('') : '<span class="text-green-600">Ninguno</span>'}
          </div>
          <div class="sm:col-span-2">
            <span class="font-medium">Notas adicionales:</span>
            <span class="text-green-700">${escapeHtml(notas)}</span>
          </div>
        </div>
      </details>
    `;

    // Desplazar suavemente al mensaje de éxito
    messagesContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  // --- Limpieza / Reset ---------------------------------------------------

  form.addEventListener('reset', function () {
    // Pequeño retardo para que el navegador resetee los valores primero
    setTimeout(() => {
      // Limpiar todos los mensajes de error y estados visuales
      Object.keys(fields).forEach((key) => {
        const field = fields[key];
        const input = getEl(field.selector);
        clearFieldState(input);
        showFieldError(field.errorId, '', input);
      });

      // Limpiar error de servicios
      errorServicios.textContent = '';
      errorServicios.classList.add('hidden');

      // Limpiar aviso de coherencia
      const coherenceEl = document.getElementById('almacen-error-coherence');
      if (coherenceEl) coherenceEl.remove();

      // Limpiar contenedor de mensajes globales
      messagesContainer.innerHTML = '';
      messagesContainer.className = 'mb-8';
      messagesContainer.removeAttribute('role');
      messagesContainer.setAttribute('role', 'alert');
      messagesContainer.setAttribute('aria-live', 'polite');
    }, 0);
  });

  // --- Utilidad: escape HTML para evitar XSS en el resumen ----------------

  /**
   * Escapa caracteres HTML en un string.
   * @param {string} str
   * @returns {string}
   */
  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // --- Inicialización -----------------------------------------------------

  function init() {
    setupRealtimeValidation();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();