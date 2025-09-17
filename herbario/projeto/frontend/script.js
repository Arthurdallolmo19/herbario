// Define as páginas principais do sistema
// MAIN_PAGE = onde fica o formulário de cadastro
// LIST_PAGE = para onde o usuário é redirecionado depois de cadastrar
const MAIN_PAGE = "index.html";       
const LIST_PAGE = "plantas.html";     

/**
 * Função utilitária para converter uma imagem em Base64.
 * Isso permite salvar a foto diretamente no localStorage como string.
 * Recebe um File e devolve uma Promise que resolve com a string Base64 ou null.
 */
function fileToBase64(file) {
  return new Promise((resolve) => {
    if (!file) return resolve(null);
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);   // sucesso: devolve a string Base64
    reader.onerror = () => resolve(null);           // erro: devolve null
    reader.readAsDataURL(file);                     // dispara a leitura do arquivo
  });
}

/**
 * Função que lida com o evento de envio do formulário.
 * Cria um objeto da planta e salva no localStorage na chave "especies".
 */
async function salvarRegistro(e) {
  e.preventDefault(); // evita que o form recarregue a página sozinho

  const form = e.currentTarget;
  const dados = new FormData(form); // pega todos os campos preenchidos do form

  // Nome científico é obrigatório
  const nomeCientifico = (dados.get("nomeCientifico") || "").trim();
  if (!nomeCientifico) {
    alert("Informe o Nome da planta (obrigatório).");
    return;
  }

  // Monta o objeto da planta com as informações do form
  const registro = {
    id: crypto.randomUUID(),                 // gera ID único
    nomeCientifico,
    local: (dados.get("local") || "").trim(),
    data: dados.get("data") || null,
    descricao: (dados.get("descricao") || "").trim(),
    criadoEm: new Date().toISOString(),      // marca data de criação
    fotoBase64: null                         // foto só se for enviada
  };

  // Se o usuário mandou uma foto, converte para Base64
  const fotoInput = document.getElementById("foto");
  const fotoFile = fotoInput && fotoInput.files ? fotoInput.files[0] : null;

  if (fotoFile) {
    // limita o tamanho da imagem em 5MB
    if (fotoFile.size > 5 * 1024 * 1024) {
      alert("A imagem é maior que 5MB. Envie uma imagem menor.");
      return;
    }
    registro.fotoBase64 = await fileToBase64(fotoFile);
  }

  // Recupera registros já existentes do localStorage
  const chave = "especies";
  let existentes = [];
  try {
    existentes = JSON.parse(localStorage.getItem(chave) || "[]");
    if (!Array.isArray(existentes)) existentes = []; // garante que seja array
  } catch {
    existentes = [];
  }

  // Adiciona o novo registro à lista e salva de volta no localStorage
  existentes.push(registro);
  localStorage.setItem(chave, JSON.stringify(existentes));

  // Depois de salvar, leva o usuário para a página de listagem
  window.location.href = LIST_PAGE;
}

// Assim que a página carregar, configura os eventos do formulário
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("form-cadastro");
  const btnCancelar = document.getElementById("btn-cancelar");

  // Ao enviar, chama salvarRegistro
  if (form) form.addEventListener("submit", salvarRegistro);

  // Botão cancelar volta para a MAIN_PAGE
  if (btnCancelar) btnCancelar.addEventListener("click", () => (window.location.href = MAIN_PAGE));
});