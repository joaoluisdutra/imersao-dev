const cardContainer = document.querySelector(".card-container");
const campoBusca = document.getElementById("caixa-busca");
const yearSelect = document.getElementById("year-select");
const botaoBusca = document.getElementById("botao-busca");
const mainElement = document.querySelector("main");
const searchWrapper = document.getElementById("search-wrapper");
// Elementos do Modal
const modalOverlay = document.getElementById('modal-overlay');
const modalTitle = document.getElementById('modal-title');
const modalSynopsis = document.getElementById('modal-synopsis');
const modalCloseBtn = document.getElementById('modal-close-btn');

let dados = [];

async function carregarDados() {
    // Força a reprodução do vídeo de fundo para contornar políticas de autoplay
    const video = document.getElementById('background-video');
    if (video) {
        video.play().catch(error => {
            console.error("Erro ao tentar reproduzir o vídeo:", error);
        });
    }

    try {
        const resposta = await fetch("data.json");
        dados = await resposta.json();
        configurarPagina();
        renderizarFiltrosDeAno();
        configurarModal();
    } catch (error) {
        console.error("Erro ao carregar os dados:", error);
    }
}

function configurarPagina() {
    botaoBusca.addEventListener('click', () => {
        const termoBusca = campoBusca.value.toLowerCase();

        if (termoBusca) {
            searchWrapper.classList.add('hidden'); // Esconde o campo de busca
            document.body.classList.add('results-active'); 
            document.body.style.backgroundColor = '#F2F0EF'; // Define o fundo para a cor desejada

            const dadosFiltrados = dados.filter(dado =>
                dado.titulo.toLowerCase().includes(termoBusca) ||
                dado.autor.toLowerCase().includes(termoBusca) ||
                dado.ano_publicacao.toString().includes(termoBusca)
            );

            renderizarCards(dadosFiltrados);
        }
    });

    // Adiciona a funcionalidade de busca com a tecla "Enter"
    campoBusca.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            botaoBusca.click(); // Simula um clique no botão de busca
        }
    });

    yearSelect.addEventListener('change', () => {
        const selectedYear = yearSelect.value;
        if (selectedYear) {
            filtrarPorAno(parseInt(selectedYear));
        }
    });
}

function configurarModal() {
    modalCloseBtn.addEventListener('click', fecharModal);
    modalOverlay.addEventListener('click', fecharModal);
}

function voltarParaHome() {
    searchWrapper.classList.remove('hidden'); // Mostra o campo de busca
    document.body.classList.remove('results-active'); // Remove o fundo branco e reativa o vídeo
    cardContainer.innerHTML = ''; // Limpa os cards
    document.body.style.backgroundColor = ''; // Reseta a cor de fundo
    campoBusca.value = ''; // Limpa o texto do input

    // Remove o botão "Fazer nova pesquisa" se ele existir
    const botaoHomeExistente = document.querySelector('.home-button-footer');
    if (botaoHomeExistente) {
        botaoHomeExistente.remove();
    }

    yearSelect.value = ""; // Reseta o dropdown para a opção padrão
    campoBusca.focus(); // Coloca o foco no campo de busca
}

function renderizarFiltrosDeAno() {
    const anos = [...new Set(dados.map(dado => dado.ano_publicacao))].sort((a, b) => b - a);

    anos.forEach(ano => {
        const option = document.createElement('option');
        option.textContent = ano;
        option.value = ano;
        yearSelect.appendChild(option);
    });

    const defaultOption = document.createElement('option');
    defaultOption.textContent = 'Filtrar por ano';
    defaultOption.value = "";
    yearSelect.prepend(defaultOption);
    yearSelect.value = "";
}

function filtrarPorAno(ano) {
    searchWrapper.classList.add('hidden'); // Esconde o campo de busca
    document.body.classList.add('results-active');
    document.body.style.backgroundColor = '#F2F0EF'; // Define o fundo para a cor desejada

    const dadosFiltrados = dados.filter(dado => dado.ano_publicacao === ano);
    renderizarCards(dadosFiltrados);
}

function abrirModal(titulo, sinopse) {
    modalTitle.textContent = titulo;
    modalSynopsis.textContent = sinopse;
    modalOverlay.classList.remove('hidden');
}

function fecharModal(event) {
    if (event.target === modalOverlay || event.target === modalCloseBtn) {
        modalOverlay.classList.add('hidden');
    }
}

function renderizarCards(dadosParaRenderizar) {
    cardContainer.innerHTML = ''; // Limpa os cards antigos

    // Remove o botão "Fazer nova pesquisa" se ele já existir, para evitar acúmulo
    const botaoHomeExistente = document.querySelector('.home-button-footer');
    if (botaoHomeExistente) {
        botaoHomeExistente.remove();
    }

    if (dadosParaRenderizar.length === 0) {
        cardContainer.innerHTML = '<p style="text-align: center; width: 100%;">Nenhum resultado encontrado.</p>';
        return;
    }

    for (let dado of dadosParaRenderizar) {
        let article = document.createElement("article");
        article.classList.add("card");

        const capaHtml = dado.capa_url
            ? `<img src="${dado.capa_url}" alt="Capa do livro ${dado.titulo}" class="card-cover">`
            : '';

        const lancadoBrasilTexto = dado.lancado_brasil ? 'Sim' : 'Não';

        article.innerHTML = `
            ${capaHtml}
            <div class="card-content">
                <h2>${dado.titulo}</h2>
                    <p>
                        <strong>Listado como:</strong> ${dado.listado_como}<br>
                        <strong>Autor:</strong> ${dado.autor}<br>
                        <strong>Gênero:</strong> ${dado.genero}<br>
                        <strong>Editora:</strong> ${dado.editora}<br>
                        <strong>Idioma original:</strong> ${dado.idioma_original}<br>
                        <strong>Número de Páginas:</strong> ${dado.numero_paginas}<br>
                        <strong>Lançado no Brasil?:</strong> ${lancadoBrasilTexto}<br>
                    </p>
            </div>
            `
        cardContainer.appendChild(article);

        // Adiciona o link "LER SINOPSE"
        const readMoreLink = document.createElement('a');
        readMoreLink.href = '#'; // Link não leva a lugar nenhum
        readMoreLink.textContent = 'LER SINOPSE';
        readMoreLink.classList.add('read-more-link');
        readMoreLink.addEventListener('click', (e) => {
            e.preventDefault(); // Impede o comportamento padrão do link
            abrirModal(dado.titulo, dado.sinopse);
        });
        article.querySelector('.card-content').appendChild(readMoreLink);
        
    }

    // Adiciona o botão de "nova pesquisa" ao final dos resultados
    if (dadosParaRenderizar.length > 0) {
        const homeButton = document.createElement('button');
        homeButton.textContent = 'FAZER NOVA PESQUISA';
        homeButton.classList.add('home-button-footer');
        homeButton.addEventListener('click', voltarParaHome);
        mainElement.appendChild(homeButton);
    }
}

// Inicia o processo ao carregar a página
carregarDados();