document.addEventListener('DOMContentLoaded', async () => {
    const mainContainer = document.getElementById('details-main');

    // Pega o título do livro da URL
    const params = new URLSearchParams(window.location.search);
    const livroTitulo = params.get('titulo');

    if (!livroTitulo) {
        mainContainer.innerHTML = '<p>Livro não encontrado.</p>';
        return;
    }

    // Carrega os dados e encontra o livro
    try {
        const resposta = await fetch('data.json');
        const dados = await resposta.json();
        const livro = dados.find(d => d.titulo === livroTitulo);

        if (livro) {
            renderizarCardCompleto(livro, mainContainer);
            document.title = livro.titulo; // Atualiza o título da página
        } else {
            mainContainer.innerHTML = '<p>Detalhes do livro não encontrados.</p>';
        }
    } catch (error) {
        console.error('Erro ao carregar detalhes do livro:', error);
        mainContainer.innerHTML = '<p>Ocorreu um erro ao carregar os detalhes.</p>';
    }
});

function renderizarCardCompleto(dado, container) {
    container.innerHTML = ''; // Limpa o container

    const article = document.createElement('article');
    article.classList.add('card');

    const capaHtml = dado.capa_url
        ? `<img src="${dado.capa_url}" alt="Capa do livro ${dado.titulo}" class="card-cover">`
        : '';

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
            </p>
            <p>${dado.sinopse}</p> <!-- Sinopse completa, sem a classe que limita a altura -->
        </div>`;
    container.appendChild(article);
}