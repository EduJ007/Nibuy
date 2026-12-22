const produtos = [
  { id: 1, nome: "Produto 1 - Oferta Especial", categoria: "Moda", preco: 49.90, imagem: "imagens/em-teste.jpeg", link: "#produto-1" },
  { id: 2, nome: "Produto 2 - Destaque da Semana", categoria: "Tecnologia", preco: 79.90, imagem: "imagens/em-teste.jpeg", link: "#produto-2" },
  { id: 3, nome: "Produto 3 - Edição Limitada", categoria: "Casa", preco: 99.90, imagem: "imagens/em-teste.jpeg", link: "#produto-3" },
  { id: 4, nome: "Produto 4 - Mais Vendido", categoria: "Games", preco: 29.90, imagem: "imagens/em-teste.jpeg", link: "#produto-4" },
  { id: 5, nome: "Produto 5 - Seleção Nibuy", categoria: "Beleza", preco: 29.90, imagem: "imagens/em-teste.jpeg", link: "#produto-5" },
  { id: 6, nome: "Produto 6 - Achado do Dia", categoria: "Esportes", preco: 29.90, imagem: "imagens/em-teste.jpeg", link: "#produto-6" },
  { id: 7, nome: "Produto 7 - Uso Diário", categoria: "Pets", preco: 29.90, imagem: "imagens/em-teste.jpeg", link: "#produto-7" },
  { id: 8, nome: "Produto 8 - Promoção Relâmpago", categoria: "Moda", preco: 29.90, imagem: "imagens/em-teste.jpeg", link: "#produto-8" },
  { id: 9, nome: "Produto 9 - Clássico da Loja", categoria: "Tecnologia", preco: 29.90, imagem: "imagens/em-teste.jpeg", link: "#produto-9" },
  { id: 10, nome: "Produto 10 - Novidade", categoria: "Casa", preco: 29.90, imagem: "imagens/em-teste.jpeg", link: "#produto-10" },
  { id: 11, nome: "Produto 11 - Custo-Benefício", categoria: "Games", preco: 29.90, imagem: "imagens/em-teste.jpeg", link: "#produto-11" },
  { id: 12, nome: "Produto 12 - Recomendado", categoria: "Outros", preco: 29.90, imagem: "imagens/em-teste.jpeg", link: "#produto-12" }
];

let categoriaAtiva = "Todos";
let termoBusca = "";

const containerProdutos = document.querySelector(".produtos-container");
const botoesCategoria = document.querySelectorAll(".categorias-botoes button");
const inputBusca = document.getElementById("buscar");
const secaoProdutos = document.querySelector(".produtos");

// === BARRA SUPERIOR DA SEÇÃO DE PRODUTOS (TÍTULO + ORDENAÇÃO) E CONTADOR ===
const contadorProdutos = document.createElement("p");
contadorProdutos.id = "contador-produtos";
contadorProdutos.style.cssText = "margin-bottom: 16px; font-size: 14px; color: #555; font-weight: 600;";

const seletorOrdem = document.createElement("select");
seletorOrdem.id = "ordenar-produtos";
seletorOrdem.style.cssText = "padding: 8px 12px; border-radius: 10px; border: 1px solid #ccc; font-size: 14px; margin-bottom: 18px; cursor: pointer;";
seletorOrdem.innerHTML = `
  <option value="padrao">Ordenar: Padrão</option>
  <option value="menor-preco">Menor preço</option>
  <option value="maior-preco">Maior preço</option>
  <option value="az">Nome: A - Z</option>
`;

const barraTopoProdutos = document.createElement("div");
barraTopoProdutos.style.cssText = "display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;";

if (secaoProdutos && containerProdutos) {
  const tituloProdutos = secaoProdutos.querySelector("h2");
  if (tituloProdutos) {
    barraTopoProdutos.appendChild(tituloProdutos);
    barraTopoProdutos.appendChild(seletorOrdem);
    secaoProdutos.insertBefore(barraTopoProdutos, containerProdutos);
  }
  secaoProdutos.insertBefore(contadorProdutos, containerProdutos);
}

// === DROPDOWN DA BUSCA (IMAGEM, NOME E PREÇO) ===
const resultadosBusca = document.createElement("div");
resultadosBusca.id = "resultados-busca";
resultadosBusca.style.cssText = `
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  right: 0;
  background: #fff;
  border: 2px solid #222;
  border-radius: 14px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
  max-height: 360px;
  overflow-y: auto;
  z-index: 999;
  display: none;
`;

if (inputBusca && inputBusca.parentElement) {
  inputBusca.parentElement.style.position = "relative";
  inputBusca.parentElement.appendChild(resultadosBusca);
}

function formatarPreco(valor) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function normalizarTexto(texto) {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function obterProdutosFiltrados() {
  const termo = normalizarTexto(termoBusca.trim());

  let lista = produtos.filter((item) => {
    const bateCategoria =
      categoriaAtiva === "Todos" ||
      normalizarTexto(item.categoria) === normalizarTexto(categoriaAtiva);

    const bateBusca =
      !termo ||
      normalizarTexto(item.nome).includes(termo) ||
      normalizarTexto(item.categoria).includes(termo);

    return bateCategoria && bateBusca;
  });

  const ordem = seletorOrdem.value;
  if (ordem === "menor-preco") {
    lista = [...lista].sort((a, b) => a.preco - b.preco);
  } else if (ordem === "maior-preco") {
    lista = [...lista].sort((a, b) => b.preco - a.preco);
  } else if (ordem === "az") {
    lista = [...lista].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
  }

  return lista;
}

function renderizarProdutos() {
  if (!containerProdutos) return;

  const lista = obterProdutosFiltrados();
  contadorProdutos.textContent = `Mostrando ${lista.length} ${lista.length === 1 ? "produto" : "produtos"}${
    categoriaAtiva !== "Todos" ? ` em ${categoriaAtiva}` : ""
  }${termoBusca.trim() ? ` para "${termoBusca.trim()}"` : ""}`;

  if (lista.length === 0) {
    containerProdutos.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 40px 20px; background: #fff; border: 1px solid #ddd; border-radius: 15px;">
        <p style="font-size: 17px; font-weight: 600; margin-bottom: 12px;">Nenhum produto encontrado.</p>
        <button id="limpar-filtros" style="background: #ff520f; color: #fff; border: none; padding: 10px 18px; border-radius: 10px; font-weight: 600; cursor: pointer;">
          Limpar filtros
        </button>
      </div>
    `;

    const btnLimpar = document.getElementById("limpar-filtros");
    if (btnLimpar) {
      btnLimpar.addEventListener("click", () => {
        categoriaAtiva = "Todos";
        termoBusca = "";
        if (inputBusca) inputBusca.value = "";
        seletorOrdem.value = "padrao";
        atualizarBotoesCategoria();
        renderizarProdutos();
      });
    }
    return;
  }

  containerProdutos.innerHTML = lista
    .map(
      (produto) => `
      <article class="produto" data-id="${produto.id}" style="cursor: pointer;">
        <img src="${produto.imagem}" alt="${produto.nome}">
        <h3>${produto.nome}</h3>
        <p class="preco">${formatarPreco(produto.preco)}</p>
        <a href="${produto.link}">Ver produto</a>
      </article>
    `
    )
    .join("");

  containerProdutos.querySelectorAll(".produto").forEach((card) => {
    card.addEventListener("click", (e) => {
      const id = Number(card.dataset.id);
      const produto = produtos.find((p) => p.id === id);
      if (!produto) return;

      if (e.target.tagName.toLowerCase() !== "a") {
        window.location.href = produto.link;
      }
    });
  });
}

function renderizarDropdownBusca() {
  if (!inputBusca) return;

  const termo = normalizarTexto(inputBusca.value.trim());
  if (!termo) {
    resultadosBusca.style.display = "none";
    resultadosBusca.innerHTML = "";
    return;
  }

  const encontrados = produtos.filter(
    (item) =>
      normalizarTexto(item.nome).includes(termo) ||
      normalizarTexto(item.categoria).includes(termo)
  );

  if (encontrados.length === 0) {
    resultadosBusca.innerHTML = `
      <div style="padding: 14px 16px; color: #555; font-size: 14px;">
        Nenhum produto encontrado para "<strong>${inputBusca.value}</strong>".
      </div>
    `;
    resultadosBusca.style.display = "block";
    return;
  }

  resultadosBusca.innerHTML = encontrados
    .map(
      (item) => `
      <a href="${item.link}" class="item-busca" data-link="${item.link}" style="
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 10px 14px;
        text-decoration: none;
        color: #222;
        border-bottom: 1px solid #eee;
        transition: background 0.15s;
      ">
        <img src="${item.imagem}" alt="${item.nome}" style="width: 48px; height: 48px; object-fit: cover; border-radius: 8px; border: 1px solid #ddd; flex-shrink: 0;">
        <div style="flex: 1; min-width: 0;">
          <div style="font-size: 15px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${item.nome}</div>
          <div style="font-size: 14px; font-weight: 700; color: #ff520f;">${formatarPreco(item.preco)}</div>
        </div>
      </a>
    `
    )
    .join("");

  resultadosBusca.style.display = "block";

  resultadosBusca.querySelectorAll(".item-busca").forEach((linkEl) => {
    linkEl.addEventListener("mouseenter", () => {
      linkEl.style.background = "#fff5f0";
    });
    linkEl.addEventListener("mouseleave", () => {
      linkEl.style.background = "#fff";
    });
    linkEl.addEventListener("click", (e) => {
      const destino = linkEl.dataset.link;
      resultadosBusca.style.display = "none";
      if (destino && destino.startsWith("#")) {
        e.preventDefault();
        window.location.hash = destino;
      }
    });
  });
}

function atualizarBotoesCategoria() {
  botoesCategoria.forEach((btn) => {
    const ativa = normalizarTexto(btn.textContent.trim()) === normalizarTexto(categoriaAtiva);
    btn.style.backgroundColor = ativa ? "#ff520f" : "white";
    btn.style.color = ativa ? "white" : "#ff520f";
  });
}

botoesCategoria.forEach((btn) => {
  btn.addEventListener("click", () => {
    categoriaAtiva = btn.textContent.trim();
    atualizarBotoesCategoria();
    renderizarProdutos();
  });
});

if (inputBusca) {
  inputBusca.addEventListener("input", (e) => {
    termoBusca = e.target.value;
    renderizarDropdownBusca();
    renderizarProdutos();
  });

  inputBusca.addEventListener("focus", () => {
    if (inputBusca.value.trim()) {
      renderizarDropdownBusca();
    }
  });
}

document.addEventListener("click", (e) => {
  if (
    resultadosBusca &&
    inputBusca &&
    !resultadosBusca.contains(e.target) &&
    e.target !== inputBusca
  ) {
    resultadosBusca.style.display = "none";
  }
});

seletorOrdem.addEventListener("change", renderizarProdutos);

// === TELA DE CARREGAMENTO ===
window.addEventListener("load", () => {
  const loader = document.getElementById("tela-carregamento");
  if (!loader) return;
  setTimeout(() => {
    loader.classList.add("oculto");
  }, 500);
});

atualizarBotoesCategoria();
renderizarProdutos();