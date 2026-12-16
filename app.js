(() => {
  "use strict";
  const data = window.IRON_DATA;
  if (!data) return;
  const $ = (selector, root = document) => root.querySelector(selector);
  const esc = (value) =>
    String(value ?? "").replace(
      /[&<>"']/g,
      (character) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[character],
    );
  const paths = {
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    users:
      '<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6M18 15a5 5 0 0 1 3 5"/>',
    bookmark: '<path d="M6 4h12v17l-6-4-6 4z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',
    wrench:
      '<path d="M14 6a5 5 0 0 0-6 6L3 17a2.8 2.8 0 0 0 4 4l5-5a5 5 0 0 0 6-6l-3 3-4-4z"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    external:
      '<path d="M14 3h7v7M21 3 11 13M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5"/>',
    close: '<path d="m6 6 12 12M6 18 18 6"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    brake:
      '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3"/><path d="M7 5v3M17 16v3M5 15h3M16 7h3"/>',
    gear: '<path d="m9 3-1 3-3 1-2 3 2 2-1 4 3 2 3-1 2 3 4-1 1-3 3-1 1-4-3-2V6l-4-1-2-2z"/><circle cx="12" cy="12" r="3"/>',
    filter: '<path d="M4 4h16l-6 8v7l-4 2v-9z"/>',
    bolt: '<path d="m13 2-9 12h7l-1 8 10-12h-7z"/>',
    spring: '<path d="m8 3 8 3-8 3 8 3-8 3 8 3-8 3M12 1v2M12 21v2"/>',
    cable:
      '<path d="M5 3v5a5 5 0 0 0 10 0V3M3 3h4M13 3h4M10 13v3a5 5 0 0 0 10 0v-4M18 12h4"/>',
    box: '<path d="m3 7 9-4 9 4v11l-9 4-9-4zM3 7l9 4 9-4M12 11v11M7 5l10 4"/>',
    shield: '<path d="M12 3 4 6v6c0 5 8 9 8 9s8-4 8-9V6zM9 12l2 2 4-4"/>',
    tank: '<path d="M6 5h10l3 5v10H4V9zM8 2h6v3M7 10h9M8 14h7"/>',
    bearing:
      '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>',
    alert: '<path d="m12 3 10 18H2zM12 9v5M12 17h.01"/>',
  };
  const icon = (name) =>
    `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name] || paths.wrench}</svg>`;
  document.querySelectorAll("[data-icon]").forEach((element) => {
    element.innerHTML = icon(element.dataset.icon);
  });
  const categoryIcons = {
    Freios: "brake",
    Transmissão: "gear",
    Elétrica: "bolt",
    "Partida e ignição": "bolt",
    Suspensão: "spring",
    Filtros: "filter",
    "Cabos e comandos": "cable",
    Sensores: "bolt",
    Rolamentos: "bearing",
    Acessórios: "box",
    Conservação: "shield",
    Fornecedor: "box",
    Tanque: "tank",
    Customização: "box",
    Pneus: "bearing",
    Arrefecimento: "tank",
  };
  const statuses = {
    reference: { label: "Referência", icon: "info" },
    adaptation: { label: "Requer adaptação", icon: "wrench" },
    unconfirmed: { label: "A confirmar", icon: "alert" },
  };
  const partIds = new Set(data.parts.map((part) => part.id));
  let saved = new Set();
  let storageAvailable = true;
  try {
    const parsed = JSON.parse(localStorage.getItem("iron-guia-saved") || "[]");
    if (Array.isArray(parsed))
      saved = new Set(parsed.filter((id) => partIds.has(id)));
  } catch {
    storageAvailable = false;
  }
  const params = new URLSearchParams(location.search);
  let query = params.get("q") || "";
  let category = "all";
  let onlySaved = false;
  const search = $("#part-search");
  search.value = query;
  const normalize = (value) =>
    String(value)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const compact = (value) => normalize(value).replace(/[^a-z0-9]/g, "");
  const searchIndex = new Map(
    data.parts.map((part) => [
      part.id,
      normalize(
        [
          part.name,
          part.category,
          part.compatible,
          ...part.specs,
          part.notes,
        ].join(" "),
      ),
    ]),
  );
  const compactIndex = new Map(
    data.parts.map((part) => [
      part.id,
      compact([part.name, part.compatible, ...part.specs].join(" ")),
    ]),
  );
  const categories = [...new Set(data.parts.map((part) => part.category))];
  const showToast = (message) => {
    const toast = $("#toast");
    toast.textContent = message;
    toast.classList.add("visible");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove("visible"), 3200);
  };
  const saveButton = (part) =>
    `<button type="button" class="icon-button save-button" data-save="${esc(part.id)}" aria-pressed="${saved.has(part.id)}" aria-label="${saved.has(part.id) ? "Remover das salvas" : "Salvar referência"}: ${esc(part.name)}">${icon("bookmark")}</button>`;
  function renderCategories() {
    const counts = new Map(
      categories.map((name) => [
        name,
        data.parts.filter((part) => part.category === name).length,
      ]),
    );
    $("#category-filters").innerHTML = [
      { id: "all", label: "Todas as peças", count: data.parts.length },
      ...categories.map((name) => ({
        id: name,
        label: name,
        count: counts.get(name),
      })),
    ]
      .map(
        (item) =>
          `<button type="button" class="category-button" data-category="${esc(item.id)}" aria-pressed="${category === item.id}">${icon(item.id === "all" ? "grid" : categoryIcons[item.id] || "wrench")}<span>${esc(item.label)}</span><span class="category-count">${item.count}</span></button>`,
      )
      .join("");
  }
  function renderParts() {
    const terms = normalize(query.trim()).split(/\s+/).filter(Boolean);
    const filtered = data.parts.filter(
      (part) =>
        (category === "all" || part.category === category) &&
        (!onlySaved || saved.has(part.id)) &&
        terms.every(
          (term) =>
            searchIndex.get(part.id).includes(term) ||
            (compact(term) &&
              compactIndex.get(part.id).includes(compact(term))),
        ),
    );
    $("#results-count").innerHTML =
      `<strong>${filtered.length} ${filtered.length === 1 ? "referência encontrada" : "referências encontradas"}</strong>${category !== "all" ? ` em ${esc(category)}` : ""}`;
    $("#parts-empty").hidden = filtered.length > 0;
    $("#empty-description").textContent =
      onlySaved && saved.size === 0
        ? "Use o ícone de marcador nas peças para guardar suas referências neste navegador."
        : "Tente outro nome, código ou categoria.";
    $("#parts-grid").innerHTML = filtered
      .map((part) => {
        const status = statuses[part.status];
        const conciseSpec =
          part.specs.find((spec) =>
            /código|número de peça|mm|elos/i.test(spec),
          ) || part.specs[0];
        return `<article class="part-card"><div class="card-top">${part.image ? `<button type="button" class="card-image-button" data-details="${esc(part.id)}" aria-label="Ver foto e detalhes: ${esc(part.name)}"><img src="${esc(part.image)}" alt="Foto de referência: ${esc(part.name)}" loading="lazy" width="90" height="70"></button>` : `<span class="part-icon">${icon(categoryIcons[part.category] || "wrench")}</span>`}${saveButton(part)}</div><p class="category-label">${esc(part.category)}</p><h3>${esc(part.name)}</h3><p class="compatible-label">REFERÊNCIA COMPARTILHADA</p><p class="compatible-model">${esc(part.compatible)}</p>${conciseSpec ? `<p class="card-ref"><span>${esc(conciseSpec)}</span></p>` : ""}<div class="card-bottom"><span class="status status-${esc(part.status)}">${icon(status.icon)}${status.label}</span><button type="button" class="details-button" data-details="${esc(part.id)}" aria-label="Ver detalhes: ${esc(part.name)}">Ver detalhes ${icon("plus")}</button></div></article>`;
      })
      .join("");
    $("#saved-count").textContent = saved.size;
    $("#saved-filter").setAttribute("aria-pressed", String(onlySaved));
  }
  function toggleSaved(id) {
    const part = data.parts.find((entry) => entry.id === id);
    if (!part) return;
    const wasSaved = saved.has(id);
    if (wasSaved) saved.delete(id);
    else saved.add(id);
    try {
      localStorage.setItem("iron-guia-saved", JSON.stringify([...saved]));
      storageAvailable = true;
    } catch {
      storageAvailable = false;
    }
    renderParts();
    const inDialog = $("#part-dialog").open;
    if (inDialog) {
      const button = $("[data-save]", $("#dialog-content"));
      if (button) {
        button.setAttribute("aria-pressed", String(saved.has(id)));
        button.setAttribute(
          "aria-label",
          `${saved.has(id) ? "Remover das salvas" : "Salvar referência"}: ${part.name}`,
        );
      }
    } else {
      const replacement = [...document.querySelectorAll("[data-save]")].find(
        (button) => button.dataset.save === id,
      );
      if (replacement) replacement.focus({ preventScroll: true });
      else $("#saved-filter").focus({ preventScroll: true });
    }
    showToast(
      storageAvailable
        ? wasSaved
          ? "Referência removida das salvas."
          : "Referência salva neste navegador."
        : "Referências disponíveis só nesta visita: armazenamento indisponível.",
    );
  }
  const dialog = $("#part-dialog");
  let dialogPartId = null;
  function openDetails(id) {
    const part = data.parts.find((entry) => entry.id === id);
    if (!part) return;
    const status = statuses[part.status];
    dialogPartId = part.id;
    const referenceWarning =
      part.status === "unconfirmed"
        ? "Referência compartilhada pela comunidade, com informações de aplicação ainda a confirmar."
        : "Compatibilidade relatada por proprietários, sem verificação técnica independente.";
    const photos =
      part.images ||
      (part.image
        ? [{ src: part.image, alt: `Foto de referência de ${part.name}` }]
        : []);
    const photoMarkup = photos
      .map(
        (photo) =>
          `<figure class="dialog-photo"><a href="${esc(photo.src)}" target="_blank" rel="noopener noreferrer" aria-label="Ampliar foto: ${esc(photo.alt)}"><img class="dialog-image" src="${esc(photo.src)}" alt="${esc(photo.alt)}"></a>${photo.caption ? `<figcaption>${esc(photo.caption)}</figcaption>` : ""}</figure>`,
      )
      .join("");
    $("#dialog-content").innerHTML =
      `<div class="dialog-heading-row"><span class="dialog-category">${esc(part.category)}</span>${saveButton(part)}</div><h2 id="dialog-title">${esc(part.name)}</h2><p class="status status-${part.status}">${icon(status.icon)}${status.label} da comunidade</p><div class="dialog-model"><small>PEÇA / MODELO DE REFERÊNCIA</small>${esc(part.compatible)}</div>${part.specs.length ? `<ul class="dialog-specs">${part.specs.map((spec) => `<li>${esc(spec)}</li>`).join("")}</ul>` : ""}<p class="dialog-notes">${esc(part.notes)}</p>${photoMarkup}<p class="dialog-warning">${part.status === "adaptation" ? "Esta indicação envolve adaptação. " : ""}${esc(referenceWarning)} Confirme medidas, ano/modelo e encaixe com um profissional antes da compra e instalação.</p>${part.links.length ? `<div class="dialog-links">${part.links.map((link) => `<a class="button button-outline" href="${esc(link.url)}" target="_blank" rel="noopener noreferrer">${esc(link.label)} ${icon("external")}</a>`).join("")}</div>` : '<p class="dialog-no-link">A fonte não forneceu um link específico para esta referência.</p>'}${part.sourceNote ? `<p class="dialog-source">${esc(part.sourceNote)}</p>` : `<a href="${esc(data.sourceUrl)}" target="_blank" rel="noopener noreferrer" class="dialog-source">Consultar a fonte original ${icon("external")}</a>`}`;
    if (part.detailPage) {
      const articleLink = document.createElement("a");
      articleLink.className = "button button-primary relation-detail-link";
      articleLink.href = part.detailPage;
      articleLink.textContent = "Ver o relato completo, fotos e custos";
      $("#dialog-content").append(articleLink);
    }
    dialog.showModal();
    document.body.classList.add("dialog-open");
    $("#close-dialog").focus();
  }
  function updateSearchUrl() {
    const url = new URL(location.href);
    if (query.trim()) url.searchParams.set("q", query.trim());
    else url.searchParams.delete("q");
    history.replaceState(null, "", url);
  }
  $("#category-filters").addEventListener("click", (event) => {
    const button = event.target.closest("[data-category]");
    if (!button) return;
    category = button.dataset.category;
    renderCategories();
    renderParts();
    [...$("#category-filters").querySelectorAll("button")]
      .find((item) => item.dataset.category === category)
      ?.focus({ preventScroll: true });
  });
  search.addEventListener("input", () => {
    query = search.value;
    renderParts();
    updateSearchUrl();
  });
  $("#saved-filter").addEventListener("click", () => {
    onlySaved = !onlySaved;
    renderParts();
  });
  $("#clear-filters").addEventListener("click", () => {
    query = "";
    category = "all";
    onlySaved = false;
    search.value = "";
    renderCategories();
    renderParts();
    updateSearchUrl();
    search.focus();
  });
  document.addEventListener("click", (event) => {
    const save = event.target.closest("[data-save]");
    if (save) {
      toggleSaved(save.dataset.save);
      return;
    }
    const details = event.target.closest("[data-details]");
    if (details) openDetails(details.dataset.details);
  });
  $("#close-dialog").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    )
      dialog.close();
  });
  dialog.addEventListener("close", () => {
    document.body.classList.remove("dialog-open");
    const opener = [...document.querySelectorAll("[data-details]")].find(
      (button) =>
        button.dataset.details === dialogPartId &&
        button.classList.contains("details-button"),
    );
    (opener || $("#saved-filter")).focus({ preventScroll: true });
    dialogPartId = null;
  });
  document.addEventListener("keydown", (event) => {
    if (
      event.key === "/" &&
      !dialog.open &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey &&
      !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)
    ) {
      event.preventDefault();
      search.focus();
    }
  });
  const states = {
    SP: "São Paulo",
    SC: "Santa Catarina",
    RJ: "Rio de Janeiro",
    MT: "Mato Grosso",
    MG: "Minas Gerais",
    AP: "Amapá",
  };
  const presentStates = [
    ...new Set(data.workshops.map((shop) => shop.state)),
  ].sort((a, b) => states[a].localeCompare(states[b], "pt-BR"));
  $("#state-filter").innerHTML += presentStates
    .map((uf) => `<option value="${uf}">${esc(states[uf])} · ${uf}</option>`)
    .join("");
  function renderWorkshops() {
    const state = $("#state-filter").value;
    const shops = data.workshops.filter(
      (shop) => state === "all" || shop.state === state,
    );
    $("#workshops-count").textContent =
      `${shops.length} ${shops.length === 1 ? "indicação" : "indicações"} ${state === "all" ? `em ${presentStates.length} estados` : `em ${states[state]}`}`;
    $("#workshops-grid").innerHTML = shops
      .map((shop) => {
        const mapUrl = new URL("https://www.google.com/maps/search/");
        mapUrl.searchParams.set("api", "1");
        mapUrl.searchParams.set(
          "query",
          [
            shop.name.includes("nome não informado") ? "" : shop.name,
            shop.address,
            shop.city,
            shop.state,
          ]
            .filter(Boolean)
            .join(", "),
        );
        return `<article class="workshop-card"><div class="workshop-top"><span class="workshop-location">${icon("pin")}${esc(shop.city)}</span><span class="state-tag">${esc(shop.state)}</span></div><h3>${esc(shop.name)}</h3>${shop.description ? `<p class="workshop-description">${esc(shop.description)}</p>` : ""}<p class="workshop-address">${esc(shop.address)}</p>${shop.recommendedBy ? `<p class="workshop-recommender">Indicação de <strong>${esc(shop.recommendedBy)}</strong></p>` : ""}<a href="${esc(shop.mapUrl || mapUrl.href)}" target="_blank" rel="noopener noreferrer" class="map-link" aria-label="Pesquisar ${esc(shop.name)} no mapa">${icon("pin")} Pesquisar no mapa</a></article>`;
      })
      .join("");
  }
  $("#state-filter").addEventListener("change", renderWorkshops);
  $("#parts-stat").textContent = data.parts.length;
  $("#workshops-stat").textContent = data.workshops.length;
  $("#states-stat").textContent = presentStates.length;
  renderCategories();
  renderParts();
  renderWorkshops();
})();
