document.addEventListener("DOMContentLoaded", () => {
  /* ========================================================================
     1. NAVEGACIÓN ENTRE LAS 3 VISTAS (PESTANAS ACCESIBLES)
     ======================================================================== */
  const tabButtons = document.querySelectorAll(".tab-btn");
  const viewSections = document.querySelectorAll(".view-section");

  function switchView(targetId) {
    tabButtons.forEach((btn) => {
      const isSelected = btn.dataset.target === targetId;
      btn.classList.toggle("active", isSelected);
      btn.setAttribute("aria-selected", String(isSelected));
    });

    viewSections.forEach((section) => {
      const isMatch = section.id === targetId;
      section.hidden = !isMatch;
      section.classList.toggle("active", isMatch);
    });
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      switchView(btn.dataset.target);
    });
  });

  /* ========================================================================
     2. VISTA 1: PACIENTES OCUPADOS
     ======================================================================== */
  const centersData = [
    {
      id: "c1",
      sede: "Miraflores",
      nombre: "Clínica Express Miraflores",
      direccion: "Av. José Larco 840, Miraflores",
      especialidad: "Medicina Preventiva",
      baseViajeMin: 14,
      baseEsperaMin: 6,
      baseCopago: 25,
      cupos: 2,
      horarios: ["08:15 a. m.", "09:00 a. m.", "12:30 p. m."]
    },
    {
      id: "c2",
      sede: "San Isidro",
      nombre: "Centro Médico Ejecutivo San Isidro",
      direccion: "Av. Javier Prado Este 492, San Isidro",
      especialidad: "Cardiología",
      baseViajeMin: 18,
      baseEsperaMin: 10,
      baseCopago: 45,
      cupos: 3,
      horarios: ["08:30 a. m.", "10:15 a. m.", "01:15 p. m."]
    },
    {
      id: "c3",
      sede: "Surco",
      nombre: "Policlínico Rápido Chacarilla",
      direccion: "Av. Primavera 1205, Santiago de Surco",
      especialidad: "Medicina General",
      baseViajeMin: 22,
      baseEsperaMin: 5,
      baseCopago: 15,
      cupos: 4,
      horarios: ["09:00 a. m.", "11:00 a. m.", "03:30 p. m."]
    },
    {
      id: "c4",
      sede: "Los Olivos",
      nombre: "Unidad Diagnóstica Norte",
      direccion: "Av. Carlos Izaguirre 615, Los Olivos",
      especialidad: "Laboratorio Clínico",
      baseViajeMin: 26,
      baseEsperaMin: 4,
      baseCopago: 0,
      cupos: 2,
      horarios: ["07:30 a. m.", "08:45 a. m.", "10:00 a. m."]
    }
  ];

  const filterSede = document.getElementById("filter-sede");
  const filterFecha = document.getElementById("filter-fecha");
  const filterEspecialidad = document.getElementById("filter-especialidad");
  const quickDateBtns = document.querySelectorAll(".chip-btn");
  const centersGrid = document.getElementById("centers-grid");
  const centersCount = document.getElementById("centers-count");
  const ocupadosConfirmation = document.getElementById("ocupados-confirmation");

  function formatDateISO(offsetDays = 0) {
    const date = new Date();
    date.setDate(date.getDate() + offsetDays);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function formatHumanDate(isoString) {
    if (!isoString) return "Hoy";
    const [y, m, d] = isoString.split("-").map(Number);
    const dateObj = new Date(y, m - 1, d);
    return dateObj.toLocaleDateString("es-PE", {
      weekday: "long",
      day: "numeric",
      month: "long"
    });
  }

  // Inicializar fecha de hoy
  filterFecha.value = formatDateISO(0);

  function calculateDynamicMetrics(center, selectedDateStr) {
    const todayStr = formatDateISO(0);
    const isToday = selectedDateStr === todayStr;
    const dateObj = selectedDateStr ? new Date(selectedDateStr + "T12:00:00") : new Date();
    const dayOfWeek = dateObj.getDay(); // 0 = Domingo, 6 = Sábado
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    // Recálculo dinámico de tiempo de viaje, espera y copago
    const viajeMin = isWeekend ? Math.max(8, center.baseViajeMin - 5) : center.baseViajeMin + (isToday ? 3 : 0);
    const esperaMin = isToday ? center.baseEsperaMin + 4 : Math.max(3, center.baseEsperaMin - 2);
    const copago = isWeekend && center.baseCopago > 0 ? center.baseCopago + 5 : center.baseCopago;

    return { viajeMin, esperaMin, copago };
  }

  function renderCenters() {
    const sedeVal = filterSede.value;
    const fechaVal = filterFecha.value || formatDateISO(0);
    const espVal = filterEspecialidad.value;

    const filtered = centersData.filter((center) => {
      const matchSede = sedeVal === "todas" || center.sede === sedeVal;
      const matchEsp = espVal === "todas" || center.especialidad === espVal;
      return matchSede && matchEsp;
    });

    centersCount.textContent =
      filtered.length === 1
        ? "Mostrando 1 centro disponible"
        : `Mostrando ${filtered.length} centros disponibles`;

    if (filtered.length === 0) {
      centersGrid.innerHTML = `
        <div class="center-card">
          <h3>No hay centros con esa combinación exacta</h3>
          <p class="center-address">Prueba seleccionando "Todas las sedes" o "Todas las especialidades" para ver turnos inmediatos.</p>
        </div>
      `;
      return;
    }

    centersGrid.innerHTML = filtered
      .map((center) => {
        const { viajeMin, esperaMin, copago } = calculateDynamicMetrics(center, fechaVal);
        const copagoText = copago === 0 ? "S/ 0.00 (100% EPS)" : `S/ ${copago.toFixed(2)}`;
        const nextSlot = center.horarios[0];

        return `
          <article class="center-card">
            <div>
              <div class="center-card-header">
                <span class="center-sede-tag">Sede ${center.sede} · ${center.especialidad}</span>
                <span class="quota-badge">¡${center.cupos} cupos disp.!</span>
              </div>
              <h3>${center.nombre}</h3>
              <p class="center-address">${center.direccion}</p>

              <div class="center-metrics">
                <div class="metric-box">
                  <span class="metric-label">Tiempo de viaje</span>
                  <span class="metric-value">${viajeMin} min</span>
                </div>
                <div class="metric-box">
                  <span class="metric-label">Espera estimada</span>
                  <span class="metric-value">${esperaMin} min</span>
                </div>
                <div class="metric-box">
                  <span class="metric-label">Copago exacto</span>
                  <span class="metric-value copago">${copagoText}</span>
                </div>
              </div>

              <p class="center-slot-info">
                Próximo turno para <strong>${formatHumanDate(fechaVal)}</strong>: <strong>${nextSlot}</strong>
              </p>
            </div>

            <button
              type="button"
              class="btn btn-orange reserve-center-btn"
              data-center-id="${center.id}"
            >
              Reservar cita
            </button>
          </article>
        `;
      })
      .join("");
  }

  // Eventos de filtros en tiempo real
  filterSede.addEventListener("change", renderCenters);
  filterEspecialidad.addEventListener("change", renderCenters);
  filterFecha.addEventListener("change", () => {
    quickDateBtns.forEach((btn) => btn.classList.remove("active"));
    renderCenters();
  });

  quickDateBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      quickDateBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const offset = Number(btn.dataset.dayOffset || 0);
      filterFecha.value = formatDateISO(offset);
      renderCenters();
    });
  });

  // Delegación de evento para botón naranja "Reservar cita"
  centersGrid.addEventListener("click", (event) => {
    const reserveBtn = event.target.closest(".reserve-center-btn");
    if (!reserveBtn) return;

    const center = centersData.find((item) => item.id === reserveBtn.dataset.centerId);
    if (!center) return;

    const fechaVal = filterFecha.value || formatDateISO(0);
    const { copago } = calculateDynamicMetrics(center, fechaVal);

    if (center.cupos > 1) {
      center.cupos -= 1;
    }

    const code = "SD-" + Math.floor(10000 + Math.random() * 90000);
    ocupadosConfirmation.hidden = false;
    ocupadosConfirmation.innerHTML = `
      <strong>✓ ¡Cita confirmada con éxito! (Código: ${code})</strong><br />
      Centro: <strong>${center.nombre}</strong> (${center.especialidad}) · Fecha: <strong>${formatHumanDate(fechaVal)} a las ${center.horarios[0]}</strong> · Copago: <strong>${copago === 0 ? "S/ 0.00" : `S/ ${copago.toFixed(2)}`}</strong>.
    `;
    ocupadosConfirmation.scrollIntoView({ behavior: "smooth", block: "nearest" });
    renderCenters();
  });

  // Módulo de IA: Recomendador de Chequeo Preventivo
  const btnAiWhy = document.getElementById("btn-ai-why");
  const aiWhyPanel = document.getElementById("ai-why-panel");
  const btnAiEdit = document.getElementById("btn-ai-edit");
  const aiEditPanel = document.getElementById("ai-edit-panel");
  const btnAiSearch = document.getElementById("btn-ai-search");
  const aiSpecialtyBadge = document.getElementById("ai-specialty-badge");
  const aiRecTitle = document.getElementById("ai-rec-title");
  const aiRecDesc = document.getElementById("ai-rec-desc");
  const aiCriteriaList = document.getElementById("ai-criteria-list");

  let currentAiSpecialty = "Medicina Preventiva";

  btnAiWhy.addEventListener("click", () => {
    const isExpanded = btnAiWhy.getAttribute("aria-expanded") === "true";
    btnAiWhy.setAttribute("aria-expanded", String(!isExpanded));
    aiWhyPanel.hidden = isExpanded;
  });

  btnAiEdit.addEventListener("click", () => {
    const isExpanded = btnAiEdit.getAttribute("aria-expanded") === "true";
    btnAiEdit.setAttribute("aria-expanded", String(!isExpanded));
    aiEditPanel.hidden = isExpanded;
  });

  aiEditPanel.addEventListener("submit", (event) => {
    event.preventDefault();
    const age = document.getElementById("ai-age-range").value;
    const work = document.getElementById("ai-work-style").value;
    const lastCheck = document.getElementById("ai-last-check").value;

    if (age === "45-59" || age === "60+" || work === "estres") {
      currentAiSpecialty = "Cardiología";
      aiSpecialtyBadge.textContent = "Cardiología";
      aiRecTitle.textContent = "Evaluación Cardiovascular Express + Electrocardiograma (35 min)";
      aiRecDesc.textContent =
        "Recomendado para controlar presión arterial, ritmo cardíaco y factores de estrés laboral sin esperas.";
    } else if (lastCheck === "nunca") {
      currentAiSpecialty = "Laboratorio Clínico";
      aiSpecialtyBadge.textContent = "Laboratorio Clínico";
      aiRecTitle.textContent = "Panel Preventivo Basal en Ayunas (20 min)";
      aiRecDesc.textContent =
        "Toma rápida de muestras para hemograma, glucosa y perfil lipídico con resultados digitales el mismo día.";
    } else {
      currentAiSpecialty = "Medicina Preventiva";
      aiSpecialtyBadge.textContent = "Medicina Preventiva";
      aiRecTitle.textContent = "Chequeo Preventivo Ejecutivo + Perfil Metabólico (40 min)";
      aiRecDesc.textContent =
        "Incluye evaluación médica integral, control de presión arterial, glucosa en ayunas y perfil lipídico en una sola visita.";
    }

    aiCriteriaList.innerHTML = `
      <li><strong>Rango de edad seleccionado (${age} años):</strong> Protocolo preventivo ajustado a tu grupo etario.</li>
      <li><strong>Estilo de actividad (${work}):</strong> Priorización de indicadores metabólicos y cardiovasculares.</li>
      <li><strong>Historial de control (${lastCheck}):</strong> Optimización de exámenes esenciales en una sola cita.</li>
    `;

    aiEditPanel.hidden = true;
    btnAiEdit.setAttribute("aria-expanded", "false");
    aiWhyPanel.hidden = false;
    btnAiWhy.setAttribute("aria-expanded", "true");
  });

  btnAiSearch.addEventListener("click", () => {
    filterSede.value = "todas";
    filterEspecialidad.value = currentAiSpecialty;
    renderCenters();
    centersGrid.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  // Render inicial de centros
  renderCenters();

  /* ========================================================================
     3. VISTA 2: PADRES Y CUIDADORES - CAMPAÑAS FAMILIARES
     ======================================================================== */
  const familyMembers = {
    mateo: {
      name: "Mateo, 4 años",
      shortName: "Mateo",
      protocol: "Refuerzo Preescolar (4 años) — DPT, Polio Oral (APO) y SPR",
      alertHtml:
        "<strong>Compatibilidad confirmada para Mateo (4 años):</strong> Han transcurrido 14 meses desde su última dosis. Apto para refuerzo DPT, APO y segunda dosis SPR sin contraindicaciones registradas.",
      checklistDynamic: "El menor no ha presentado fiebre (> 37.5 °C) en las últimas 24 horas.",
      details: [
        { label: "Edad exacta", value: "4 años y 3 meses" },
        { label: "Peso registrado", value: "17.2 kg" },
        { label: "Última vacuna", value: "Influenza estacional (hace 14 meses)" },
        { label: "Alergias conocidas", value: "Ninguna registrada" }
      ]
    },
    sofia: {
      name: "Sofía, 12 años",
      shortName: "Sofía",
      protocol: "Esquema Adolescente (12 años) — Vacuna VPH (dosis única) + Refuerzo dTpa",
      alertHtml:
        "<strong>Adaptación automática para Sofía (12 años):</strong> El asistente validó su edad y cambió el esquema preescolar por el protocolo adolescente (VPH + dTpa) sin necesidad de orden médica adicional.",
      checklistDynamic: "La adolescente ha desayunado ligero y no presentó fiebre en las últimas 24 horas.",
      details: [
        { label: "Edad exacta", value: "12 años y 1 mes" },
        { label: "Peso registrado", value: "43.5 kg" },
        { label: "Última vacuna", value: "Refuerzo escolar (hace 2 años)" },
        { label: "Alergias conocidas", value: "Ninguna registrada" }
      ]
    }
  };

  let selectedMemberKey = "mateo";
  let campaignQuota = 14;

  const familyCardBtns = document.querySelectorAll(".family-card");
  const contextualAlertText = document.getElementById("contextual-alert-text");
  const contextualAlertBody = document.getElementById("contextual-alert-body");
  const btnMuteAlert = document.getElementById("btn-mute-alert");
  const btnRestoreAlert = document.getElementById("btn-restore-alert");
  const btnReviewData = document.getElementById("btn-review-data");
  const familyDataPanel = document.getElementById("family-data-panel");
  const drawerMemberName = document.getElementById("drawer-member-name");
  const drawerMemberDetails = document.getElementById("drawer-member-details");
  const campaignDynamicProtocol = document.getElementById("campaign-dynamic-protocol");
  const checklistDynamicItem = document.getElementById("checklist-dynamic-item");
  const btnEnrollFamily = document.getElementById("btn-enroll-family");
  const checklistWarning = document.getElementById("checklist-warning");
  const familyEnrollmentReceipt = document.getElementById("family-enrollment-receipt");
  const campaignQuotaBadge = document.getElementById("campaign-quota-badge");

  function updateFamilyView(memberKey) {
    selectedMemberKey = memberKey;
    const member = familyMembers[memberKey];

    familyCardBtns.forEach((btn) => {
      const isSelected = btn.dataset.member === memberKey;
      btn.classList.toggle("active", isSelected);
      btn.setAttribute("aria-checked", String(isSelected));
    });

    contextualAlertText.innerHTML = member.alertHtml;
    campaignDynamicProtocol.innerHTML = `Protocolo asignado: <strong>${member.protocol}</strong>. Atención sin costo con cobertura integral.`;
    checklistDynamicItem.textContent = member.checklistDynamic;
    btnEnrollFamily.textContent = `Inscribir a ${member.shortName}`;

    drawerMemberName.textContent = member.name;
    drawerMemberDetails.innerHTML = member.details
      .map(
        (d) => `
        <div class="data-item">
          <span>${d.label}</span>
          <strong>${d.value}</strong>
        </div>
      `
      )
      .join("");

    // Restaurar visibilidad si estaba oculto al cambiar de familiar
    contextualAlertBody.hidden = false;
    btnRestoreAlert.hidden = true;
    familyEnrollmentReceipt.hidden = true;
    checklistWarning.hidden = true;
  }

  familyCardBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      updateFamilyView(btn.dataset.member);
    });
  });

  btnReviewData.addEventListener("click", () => {
    const isExpanded = btnReviewData.getAttribute("aria-expanded") === "true";
    btnReviewData.setAttribute("aria-expanded", String(!isExpanded));
    familyDataPanel.hidden = isExpanded;
  });

  btnMuteAlert.addEventListener("click", () => {
    contextualAlertBody.hidden = true;
    btnRestoreAlert.hidden = false;
  });

  btnRestoreAlert.addEventListener("click", () => {
    contextualAlertBody.hidden = false;
    btnRestoreAlert.hidden = true;
  });

  btnEnrollFamily.addEventListener("click", () => {
    const checkboxes = document.querySelectorAll(".prereq-check");
    const allChecked = Array.from(checkboxes).every((cb) => cb.checked);

    if (!allChecked) {
      checklistWarning.hidden = false;
      return;
    }

    checklistWarning.hidden = true;
    const member = familyMembers[selectedMemberKey];
    if (campaignQuota > 1) {
      campaignQuota -= 1;
      campaignQuotaBadge.textContent = `¡Quedan ${campaignQuota} cupos familiares!`;
    }

    const passCode = "FAM-" + Math.floor(1000 + Math.random() * 9000);
    familyEnrollmentReceipt.hidden = false;
    familyEnrollmentReceipt.innerHTML = `
      <strong>✓ ¡Inscripción familiar completada! (Pase: ${passCode})</strong><br />
      Integrante inscrito: <strong>${member.name}</strong> · Esquema: <strong>${member.protocol}</strong>.<br />
      Acércate este sábado entre las 08:30 a. m. y 01:00 p. m. al Módulo Pediátrico de San Isidro.
    `;
    familyEnrollmentReceipt.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  // Inicializar datos de Mateo
  updateFamilyView("mateo");

  /* ========================================================================
     4. VISTA 3: ADULTOS MAYORES - RESERVA FÁCIL (2 PASOS + VOZ GUIADA)
     ======================================================================== */
  const seniorDirectory = {
    "08451923": { name: "Rosa María Quispe Huamán (72 años)", center: "Sede Miraflores · Piso 1" },
    "10293847": { name: "Jorge Luis Paredes Salas (69 años)", center: "Sede Miraflores · Piso 1" }
  };

  const voiceOverlay = document.getElementById("voice-assistant-overlay");
  const btnReopenVoice = document.getElementById("btn-reopen-voice");
  const btnSwitchToForm = document.getElementById("btn-switch-to-form");
  const btnSimulatedMic = document.getElementById("btn-simulated-mic");
  const micBtnLabel = document.getElementById("mic-btn-label");
  const voiceTranscriptText = document.getElementById("voice-transcript-text");

  const seniorStep1 = document.getElementById("senior-step-1");
  const seniorStep2 = document.getElementById("senior-step-2");
  const stepIndicator1 = document.getElementById("step-indicator-1");
  const stepIndicator2 = document.getElementById("step-indicator-2");

  const seniorForm = document.getElementById("senior-form");
  const seniorDniInput = document.getElementById("senior-dni");
  const dniCounter = document.getElementById("dni-counter");
  const seniorDniError = document.getElementById("senior-dni-error");
  const seniorAutocompletedBox = document.getElementById("senior-autocompleted-box");
  const seniorFullName = document.getElementById("senior-full-name");
  const seniorCenterAssigned = document.getElementById("senior-center-assigned");
  const seniorReasonSelect = document.getElementById("senior-reason");
  const seniorTimeSelect = document.getElementById("senior-time");
  const demoDniBtns = document.querySelectorAll(".demo-dni-btn");

  const summarySeniorName = document.getElementById("summary-senior-name");
  const summarySeniorDni = document.getElementById("summary-senior-dni");
  const summarySeniorReason = document.getElementById("summary-senior-reason");
  const summarySeniorTime = document.getElementById("summary-senior-time");

  const btnBackStep1 = document.getElementById("btn-back-step-1");
  const btnConfirmSenior = document.getElementById("btn-confirm-senior");
  const seniorReceipt = document.getElementById("senior-receipt");
  const seniorReceiptDetails = document.getElementById("senior-receipt-details");
  const btnSeniorReset = document.getElementById("btn-senior-reset");

  let voiceTimer = null;
  let resolvedSeniorName = "";

  function goToSeniorStep(stepNumber) {
    if (stepNumber === 1) {
      seniorStep1.hidden = false;
      seniorStep2.hidden = true;
      stepIndicator1.classList.add("active");
      stepIndicator1.setAttribute("aria-current", "step");
      stepIndicator2.classList.remove("active");
      stepIndicator2.removeAttribute("aria-current");
    } else {
      seniorStep1.hidden = true;
      seniorStep2.hidden = false;
      stepIndicator1.classList.remove("active");
      stepIndicator1.removeAttribute("aria-current");
      stepIndicator2.classList.add("active");
      stepIndicator2.setAttribute("aria-current", "step");
    }
  }

  function handleDniInput(rawValue) {
    // Restricción estricta a 8 dígitos numéricos
    const cleanDigits = rawValue.replace(/\D/g, "").slice(0, 8);
    seniorDniInput.value = cleanDigits;
    dniCounter.textContent = `${cleanDigits.length} de 8 números`;

    if (cleanDigits.length === 8) {
      seniorDniError.hidden = true;
      const record = seniorDirectory[cleanDigits] || {
        name: "Carlos Alberto Mendoza Silva (70 años)",
        center: "Sede Miraflores · Piso 1"
      };
      resolvedSeniorName = record.name;
      seniorFullName.textContent = record.name;
      seniorCenterAssigned.textContent = `Centro cercano: ${record.center}`;
      seniorAutocompletedBox.hidden = false;
    } else {
      resolvedSeniorName = "";
      seniorAutocompletedBox.hidden = true;
    }
  }

  seniorDniInput.addEventListener("input", (event) => {
    handleDniInput(event.target.value);
  });

  demoDniBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      handleDniInput(btn.dataset.dni);
    });
  });

  // Paso 1 -> Paso 2
  seniorForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (seniorDniInput.value.length !== 8) {
      seniorDniError.hidden = false;
      seniorDniInput.focus();
      return;
    }

    summarySeniorName.textContent = resolvedSeniorName;
    summarySeniorDni.textContent = seniorDniInput.value;
    summarySeniorReason.textContent = seniorReasonSelect.value;
    summarySeniorTime.textContent = seniorTimeSelect.value;

    goToSeniorStep(2);
    seniorStep2.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  btnBackStep1.addEventListener("click", () => {
    goToSeniorStep(1);
  });

  // Botón grande "Confirmar mi cita" que se bloquea tras el primer clic
  btnConfirmSenior.addEventListener("click", () => {
    if (btnConfirmSenior.disabled) return;

    btnConfirmSenior.disabled = true;
    btnConfirmSenior.setAttribute("aria-disabled", "true");
    btnConfirmSenior.textContent = "Cita confirmada ✓";
    btnBackStep1.disabled = true;

    seniorReceiptDetails.textContent = `${resolvedSeniorName} (DNI ${seniorDniInput.value}) — ${seniorReasonSelect.value}, ${seniorTimeSelect.value}.`;
    seniorReceipt.hidden = false;
    seniorReceipt.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  btnSeniorReset.addEventListener("click", () => {
    btnConfirmSenior.disabled = false;
    btnConfirmSenior.removeAttribute("aria-disabled");
    btnConfirmSenior.textContent = "Confirmar mi cita";
    btnBackStep1.disabled = false;
    seniorReceipt.hidden = true;
    seniorDniInput.value = "";
    handleDniInput("");
    goToSeniorStep(1);
  });

  // Asistente por Voz Guiado (Simulación interactiva)
  function stopVoiceSimulation() {
    if (voiceTimer) {
      clearInterval(voiceTimer);
      voiceTimer = null;
    }
    btnSimulatedMic.classList.remove("listening");
    btnSimulatedMic.setAttribute("aria-pressed", "false");
    micBtnLabel.textContent = "Tocar para hablar";
  }

  btnSwitchToForm.addEventListener("click", () => {
    stopVoiceSimulation();
    voiceOverlay.hidden = true;
    goToSeniorStep(1);
    seniorDniInput.focus();
  });

  btnReopenVoice.addEventListener("click", () => {
    voiceOverlay.hidden = false;
    voiceTranscriptText.textContent = '"Presiona el botón de arriba para empezar a dictar..."';
    voiceOverlay.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  btnSimulatedMic.addEventListener("click", () => {
    if (voiceTimer) {
      stopVoiceSimulation();
      return;
    }

    btnSimulatedMic.classList.add("listening");
    btnSimulatedMic.setAttribute("aria-pressed", "true");
    micBtnLabel.textContent = "Escuchando tu voz...";

    const phrases = [
      '"Hola, buenos días..."',
      '"Hola, buenos días. Mi número de DNI es 08451923..."',
      '"Hola, buenos días. Mi número de DNI es 08451923 y quiero un control de presión o azúcar mañana a las 9."'
    ];

    let stepIdx = 0;
    voiceTranscriptText.textContent = phrases[0];

    voiceTimer = setInterval(() => {
      stepIdx += 1;
      if (stepIdx < phrases.length) {
        voiceTranscriptText.textContent = phrases[stepIdx];
      } else {
        stopVoiceSimulation();
        // Autocompletar datos dictados y avanzar al Paso 2
        handleDniInput("08451923");
        seniorReasonSelect.value = "Control de presión o azúcar";
        seniorTimeSelect.value = "Mañana a las 09:00 a. m.";

        summarySeniorName.textContent = resolvedSeniorName;
        summarySeniorDni.textContent = "08451923";
        summarySeniorReason.textContent = seniorReasonSelect.value;
        summarySeniorTime.textContent = seniorTimeSelect.value;

        voiceOverlay.hidden = true;
        goToSeniorStep(2);
        seniorStep2.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 1100);
  });
});