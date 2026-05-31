const produtosPadrao = [
  {
    nome: "Camisa Oversized Preta",
    preco: 79.90,
    imagem: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab",
    categoria: "Camisas",
    estoque: { P: 4, M: 7, G: 5, GG: 2 }
  },
  {
    nome: "Calça Jeans Azul",
    preco: 129.90,
    imagem: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246",
    categoria: "Calças",
    estoque: { P: 2, M: 4, G: 3, GG: 0 }
  },
  {
    nome: "Moletom Streetwear",
    preco: 159.90,
    imagem: "https://images.unsplash.com/photo-1503341504253-dff4815485f1",
    categoria: "Moletons",
    estoque: { P: 1, M: 3, G: 2, GG: 1 }
  }
];

let produtos = JSON.parse(localStorage.getItem("produtos")) || produtosPadrao;
let carrinho = [];

function salvarProdutos() {
  localStorage.setItem("produtos", JSON.stringify(produtos));
}

function corrigirProdutosAntigos() {
  produtos = produtos.map(produto => ({
    nome: produto.nome || "Produto",
    preco: Number(produto.preco) || 0,
    imagem: produto.imagem || "https://via.placeholder.com/400x500",
    categoria: produto.categoria || "Camisas",
    estoque: produto.estoque || { P: 5, M: 5, G: 5, GG: 5 }
  }));

  salvarProdutos();
}

function produtoDisponivel(produto) {
  return Object.values(produto.estoque).some(qtd => qtd > 0);
}

function mostrarProdutos() {
  const area = document.getElementById("listaProdutos");
  const pesquisa = document.getElementById("pesquisa").value.toLowerCase();
  const categoriaSelecionada = document.getElementById("filtroCategoria").value;
  const ordenar = document.getElementById("ordenar").value;

  let lista = produtos
    .filter(produto => produto.nome.toLowerCase().includes(pesquisa))
    .filter(produto => categoriaSelecionada === "todos" || produto.categoria === categoriaSelecionada);

  if (ordenar === "menor") {
    lista.sort((a, b) => a.preco - b.preco);
  }

  if (ordenar === "maior") {
    lista.sort((a, b) => b.preco - a.preco);
  }

  area.innerHTML = "";

  if (lista.length === 0) {
    area.innerHTML = "<p>Nenhum produto encontrado nessa categoria.</p>";
    return;
  }

  lista.forEach(produto => {
    const index = produtos.indexOf(produto);
    const disponivel = produtoDisponivel(produto);

    area.innerHTML += `
      <div class="produto">
        <span class="tag ${!disponivel ? "esgotado-tag" : ""}">
          ${disponivel ? produto.categoria : "ESGOTADO"}
        </span>

        <img src="${produto.imagem}" alt="${produto.nome}">

        <div class="info">
          <h3>${produto.nome}</h3>
          <p class="preco">R$ ${produto.preco.toFixed(2)}</p>

          <div class="tamanhos">
            <p>Tamanho</p>
            ${["P", "M", "G", "GG"].map(tamanho => `
              <button 
                onclick="adicionarAoCarrinho(${index}, '${tamanho}')"
                ${produto.estoque[tamanho] <= 0 ? "disabled" : ""}
              >
                ${tamanho}
              </button>
            `).join("")}
          </div>

          <button class="excluir" onclick="excluirProduto(${index})">Excluir</button>
        </div>
      </div>
    `;
  });
}

function adicionarProduto() {
  const nome = document.getElementById("nome").value;
  const preco = Number(document.getElementById("preco").value);
  const imagem = document.getElementById("imagem").value;
  const categoria = document.getElementById("categoria").value;

  const estoqueP = Number(document.getElementById("estoqueP").value) || 0;
  const estoqueM = Number(document.getElementById("estoqueM").value) || 0;
  const estoqueG = Number(document.getElementById("estoqueG").value) || 0;
  const estoqueGG = Number(document.getElementById("estoqueGG").value) || 0;

  if (!nome || !preco || !imagem) {
    alert("Preencha nome, preço e imagem.");
    return;
  }

  produtos.push({
    nome,
    preco,
    imagem,
    categoria,
    estoque: { P: estoqueP, M: estoqueM, G: estoqueG, GG: estoqueGG }
  });

  salvarProdutos();
  mostrarProdutos();

  document.querySelectorAll(".admin input").forEach(input => input.value = "");
}

function adicionarAoCarrinho(index, tamanho) {
  const produto = produtos[index];

  if (produto.estoque[tamanho] <= 0) {
    alert("Tamanho esgotado.");
    return;
  }

  produto.estoque[tamanho]--;

  carrinho.push({
    nome: produto.nome,
    preco: produto.preco,
    tamanho
  });

  salvarProdutos();
  mostrarProdutos();
  atualizarCarrinho();
  abrirCarrinho();
}

function atualizarCarrinho() {
  const area = document.getElementById("itensCarrinho");
  const totalArea = document.getElementById("total");
  const contador = document.getElementById("contador");

  area.innerHTML = "";
  let total = 0;

  carrinho.forEach((item, index) => {
    total += item.preco;

    area.innerHTML += `
      <p>
        <strong>${item.nome}</strong><br>
        Tamanho: ${item.tamanho}<br>
        R$ ${item.preco.toFixed(2)}
        <button onclick="removerDoCarrinho(${index})">Remover</button>
      </p>
    `;
  });

  totalArea.innerText = `Total: R$ ${total.toFixed(2)}`;
  contador.innerText = carrinho.length;
}

function removerDoCarrinho(index) {
  const item = carrinho[index];
  const produto = produtos.find(p => p.nome === item.nome);

  if (produto) {
    produto.estoque[item.tamanho]++;
  }

  carrinho.splice(index, 1);

  salvarProdutos();
  mostrarProdutos();
  atualizarCarrinho();
}

function excluirProduto(index) {
  if (confirm("Deseja excluir este produto?")) {
    produtos.splice(index, 1);
    salvarProdutos();
    mostrarProdutos();
  }
}

function abrirCarrinho() {
  document.getElementById("carrinhoLateral").classList.add("aberto");
}

function fecharCarrinho() {
  document.getElementById("carrinhoLateral").classList.remove("aberto");
}

function finalizarCompra() {
  if (carrinho.length === 0) {
    alert("Carrinho vazio.");
    return;
  }

  let mensagem = "Olá! Quero fazer este pedido:%0A%0A";
  let total = 0;

  carrinho.forEach(item => {
    mensagem += `- ${item.nome} | Tamanho: ${item.tamanho} | R$ ${item.preco.toFixed(2)}%0A`;
    total += item.preco;
  });

  mensagem += `%0ATotal: R$ ${total.toFixed(2)}`;

  const telefone = "5588992510931";
  window.open(`https://api.whatsapp.com/send?phone=${telefone}&text=${mensagem}`, "_blank");
}

corrigirProdutosAntigos();
mostrarProdutos();