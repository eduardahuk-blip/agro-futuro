document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       1. INTERATIVIDADE DO ACCORDION (SEÇÕES EXPANSÍVEIS)
       ========================================================================== */
    const accordionHeaders = document.querySelectorAll('.accordion-header');

    accordionHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const painel = document.getElementById(header.getAttribute('aria-controls'));
            const estaExpandido = header.getAttribute('aria-expanded') === 'true';

            // Altera estado de acessibilidade ARIA
            header.setAttribute('aria-expanded', !estaExpandido);
            painel.hidden = estaExpandido;

            // Transição visual do ícone indicador
            const icone = header.querySelector('.accordion-icon');
            if (icone) {
                icone.textContent = estaExpandido ? '+' : '−';
            }
        });
    });


    /* ==========================================================================
       2. CONTROLE DO FORMULÁRIO DE INSCRIÇÃO LATERAL
       ========================================================================== */
    const formRegistro = document.getElementById('form-registro');
    const msgSucessoForm = document.getElementById('msg-sucesso-form');

    if (formRegistro) {
        formRegistro.addEventListener('submit', (e) => {
            e.preventDefault(); 
            
            // Captura segura e estruturada dos dados
            const dadosForm = {
                nome: document.getElementById('input-nome').value,
                email: document.getElementById('input-email').value,
                cidade: document.getElementById('input-cidade').value,
                estado: document.getElementById('input-estado').value,
                pais: document.getElementById('input-pais').value
            };

            console.log('Inscrição AgroFuturo Realizada:', dadosForm);
            
            // Exibe mensagem de sucesso acessível na tela
            msgSucessoForm.hidden = false;
            formRegistro.reset();

            // Oculta feedback após intervalo de leitura confortável
            setTimeout(() => {
                msgSucessoForm.hidden = true;
            }, 6000);
        });
    }


    /* ==========================================================================
       3. ÁREA DE COMENTÁRIOS INTERATIVOS
       ========================================================================== */
    const formComentario = document.getElementById('form-comentario');
    const txtComentario = document.getElementById('txt-comentario');
    const listaComentarios = document.getElementById('comentarios-lista');

    if (formComentario) {
        formComentario.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const texto = txtComentario.value.trim();
            if (texto === '') return;

            // Criação de elementos dinâmicos com manipulação pura do DOM (Sem bibliotecas)
            const item = document.createElement('div');
            item.className = 'comentario-item';
            
            const meta = document.createElement('div');
            meta.className = 'comentario-meta';
            meta.textContent = `Leitor Anônimo • Agora`;

            const p = document.createElement('p');
            p.className = 'comentario-texto';
            p.textContent = texto;

            item.appendChild(meta);
            item.appendChild(p);
            
            // Insere no topo de forma cronológica invertida
            listaComentarios.insertBefore(item, listaComentarios.firstChild);
            txtComentario.value = '';
        });
    }


    /* ==========================================================================
       4. CAIXA FLUTUANTE DE ACESSIBILIDADE
       ========================================================================== */
    const btnAumentar = document.getElementById('btn-aumentar-fonte');
    const btnDiminuir = document.getElementById('btn-diminuir-fonte');
    const btnTema = document.getElementById('btn-tema');
    const btnVozIniciar = document.getElementById('btn-voz-iniciar');
    const btnVozParar = document.getElementById('btn-voz-parar');

    let nivelFonte = 0; // Configuração padrão inicial

    // Redimensionamento sequencial via alteração de classes CSS no body
    btnAumentar.addEventListener('click', () => {
        if (nivelFonte < 3) {
            document.body.classList.remove(`fonte-g${nivelFonte}`);
            nivelFonte++;
            document.body.classList.add(`fonte-g${nivelFonte}`);
        }
    });

    btnDiminuir.addEventListener('click', () => {
        if (nivelFonte > 0) {
            document.body.classList.remove(`fonte-g${nivelFonte}`);
            nivelFonte--;
            if (nivelFonte > 0) {
                document.body.classList.add(`fonte-g${nivelFonte}`);
            }
        }
    });

    // Alternador Dinâmico de Temas (Claro / Escuro)
    btnTema.addEventListener('click', () => {
        const temaAtual = document.documentElement.getAttribute('data-theme');
        if (temaAtual === 'light') {
            document.documentElement.removeAttribute('data-theme');
            localStorage.setItem('agro-theme', 'dark');
        } else {
            document.documentElement.setAttribute('data-theme', 'light');
            localStorage.setItem('agro-theme', 'light');
        }
    });

    // Preservação da escolha de tema do usuário através do localStorage
    if (localStorage.getItem('agro-theme') === 'light') {
        document.documentElement.setAttribute('data-theme', 'light');
    }


    /* ==========================================================================
       5. LEITURA POR VOZ (SPEECHSYNTHESIS API ACCESSIBILITY)
       ========================================================================== */
    let sinteseVoz = window.speechSynthesis;
    let expressaoUtterance = null;

    if (!sinteseVoz) {
        // Fallback de segurança se o navegador não oferecer suporte
        btnVozIniciar.style.display = 'none';
        btnVozParar.style.display = 'none';
        console.warn('SpeechSynthesis não suportado neste navegador.');
    } else {
        btnVozIniciar.addEventListener('click', () => {
            sinteseVoz.cancel(); // Reseta leituras anteriores pendentes

            const conteudoPrincipal = document.getElementById('conteudo-principal');
            if (!conteudoPrincipal) return;

            // Seleção cirúrgica de textos lógicos, ignorando formulários periféricos e botões
            const artigosTexto = conteudoPrincipal.querySelectorAll('.coluna-conteudo p, .coluna-conteudo h2');
            let textoCompletoParaLer = '';
            
            artigosTexto.forEach(elemento => {
                textoCompletoParaLer += elemento.textContent + ' . ';
            });

            expressaoUtterance = new SpeechSynthesisUtterance(textoCompletoParaLer);
            expressaoUtterance.lang = 'pt-BR';
            expressaoUtterance.rate = 1.0; 

            // Modificações de estados visuais e de foco de botões durante execução
            expressaoUtterance.onstart = () => {
                btnVozIniciar.classList.add('ativo-leitura');
                btnVozParar.classList.remove('desativado');
                btnVozParar.removeAttribute('disabled');
            };

            expressaoUtterance.onend = () => {
                redefinirEstadosVoz();
            };

            expressaoUtterance.onerror = () => {
                redefinirEstadosVoz();
            };

            sinteseVoz.speak(expressaoUtterance);
        });

        btnVozParar.addEventListener('click', () => {
            sinteseVoz.cancel();
            redefinirEstadosVoz();
        });

        function redefinirEstadosVoz() {
            btnVozIniciar.classList.remove('ativo-leitura');
            btnVozParar.classList.add('desativado');
            btnVozParar.setAttribute('disabled', 'true');
        }
    }
});