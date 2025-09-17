const CHAVE = "especies";

function lerEspecies() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE) || "[]");
  } catch {
    return [];
  }
}

function salvarEspecies(arr) {
  localStorage.setItem(CHAVE, JSON.stringify(arr));
}

function formatarData(iso) {
  if (!iso) return "—";
  const d = iso.length === 10 ? new Date(iso + "T00:00:00") : new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function normalizar(s) {
  return (s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function filtrar(lista, termo) {
  if (!termo) return lista;
  const t = normalizar(termo);
  return lista.filter((e) => {
    const textos = [e.nomeCientifico, e.local, e.descricao].map(normalizar).join(" ");
    return textos.includes(t);
  });
}

function ordenar(lista) {
  // Mais recentes primeiro
  return [...lista].sort((a, b) => {
    const da = new Date(a.criadoEm || a.data || 0).getTime();
    const db = new Date(b.criadoEm || b.data || 0).getTime();
    return db - da;
  });
}

function cardHTML(e) {
  const img = e.fotoBase64
    ? `<img src="${e.fotoBase64}" alt="Foto de ${e.nomeCientifico}" loading="lazy" class="thumb">`
    : `<div class="thumb-fallback">🌿</div>`;

  const nome = e.nomeCientifico || "—";
  const local = e.local || "—";
  const data = formatarData(e.data);
  const desc = e.descricao ? `<p>${e.descricao}</p>` : "";

  return `
    <article class="row-card" data-id="${e.id}">
      ${img}
      <div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <h3>${nome}</h3>
          <!-- exemplo de badge opcional: <span class="badge">Myrtaceae</span> -->
        </div>
        <p><strong>Local:</strong> ${local} &nbsp; • &nbsp; <strong>Coleta:</strong> ${data}</p>
        ${desc}
      </div>
      <div class="row-actions">
        <button class="btn btn-ghost" data-acao="excluir">Excluir</button>
      </div>
    </article>
  `;
}

function render(lista, termo = "") {
  const cont = document.getElementById("lista");
  const data = ordenar(filtrar(lista, termo));

  if (!data.length) {
    cont.innerHTML = `
      <div class="list-header">
        <h2>Minhas plantas</h2>
        <small>0 registro</small>
      </div>
      <div style="padding:24px;text-align:center;">
        <p>Nenhuma planta cadastrada.</p>
        <p class="hint">Use o botão <strong>+ Nova planta</strong> para criar a primeira.</p>
      </div>`;
    return;
  }

  let html = `
    <div class="list-header">
      <h2>Minhas plantas</h2>
      <small>${data.length} registro(s)</small>
    </div>
  `;

  html += data.map(cardHTML).join("");
  cont.innerHTML = html;
}

function excluir(id) {
  const lista = lerEspecies();
  const nova = lista.filter((x) => x.id !== id);
  salvarEspecies(nova);
  return nova;
}

document.addEventListener("DOMContentLoaded", () => {
  let especies = lerEspecies();

  // Render inicial
  render(especies);

  // Busca
  const busca = document.getElementById("busca");
  busca.addEventListener("input", (e) => {
    render(especies, e.target.value);
  });

  // Delegação para excluir
  const lista = document.getElementById("lista");
  lista.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-acao='excluir']");
    if (!btn) return;
    const artigo = e.target.closest("article[data-id]");
    const id = artigo?.getAttribute("data-id");
    if (!id) return;

    if (confirm("Deseja excluir este registro?")) {
      especies = excluir(id);
      render(especies, busca.value);
    }
  });
});