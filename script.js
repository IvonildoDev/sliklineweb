// --- Operações: lógica de seleção, modal e registro ---
document.addEventListener('DOMContentLoaded', async function () {
    // Inicializar banco de dados
    await initDatabase();

    const formOp = document.getElementById('form-operacoes');
    const msgOp = document.getElementById('operacoes-msg');
    const servicoBtns = document.querySelectorAll('.servico-btn:not(.disabled)');
    const modalOverlay = document.getElementById('operacoes-modal-overlay');
    const modalTitle = document.getElementById('operacoes-modal-title');
    const modalContent = document.getElementById('operacoes-modal-content');
    const modalClose = document.getElementById('operacoes-modal-close');
    let servicoSelecionado = null;

    // Conteúdo exemplo para cada serviço (pode ser customizado)
    const conteudoServicos = {
        'Desparafinação Mecânica': `<form id="form-desparafinacao" class="modal-form"><div class="modal-row"><label>Tipo de desparafinação</label><div class="modal-radio-group"><label><input type="radio" name="tipo" value="Sal" required> Sal</label><label><input type="radio" name="tipo" value="Parafina"> Parafina</label><label><input type="radio" name="tipo" value="Sal e Parafina"> Sal e Parafina</label></div></div><div class="modal-row"><label for="horaInicio">Hora início</label><input type="time" id="horaInicio" name="horaInicio" required placeholder="Ex: 08:00"></div><div class="modal-row"><label for="horaFim">Hora fim</label><input type="time" id="horaFim" name="horaFim" required placeholder="Ex: 09:30"></div><div class="modal-row"><label>Precisou de auxílio da UCAQ?</label><div class="modal-radio-group"><label><input type="radio" name="ucaq" value="Sim" required onchange="toggleUCAQFields(this.checked)"> Sim</label><label><input type="radio" name="ucaq" value="Não" onchange="toggleUCAQFields(false)"> Não</label></div></div><div id="ucaq-fields" class="ucaq-conditional-fields" style="display: none;"><div class="modal-row"><label for="totalBbl">Total BBl usado</label><input type="number" id="totalBbl" name="totalBbl" step="0.1" placeholder="Digite o total em BBl"></div><div class="modal-row"><label for="temperatura">Temperatura ºC</label><input type="number" id="temperatura" name="temperatura" step="0.1" placeholder="Digite a temperatura em ºC"></div><div class="modal-row"><label for="horaInicioUCAQ">Hora início uso UCAQ</label><input type="time" id="horaInicioUCAQ" name="horaInicioUCAQ" placeholder="Ex: 08:00"></div><div class="modal-row"><label for="horaFimUCAQ">Hora fim uso UCAQ</label><input type="time" id="horaFimUCAQ" name="horaFimUCAQ" placeholder="Ex: 09:30"></div></div><div class="modal-row"><label>Operação concluída?</label><div class="modal-radio-group"><label><input type="radio" name="concluida" value="Sim" required> Sim</label><label><input type="radio" name="concluida" value="Não"> Não</label></div></div><div class="modal-row"><label>Status</label><div class="modal-radio-group"><label><input type="radio" name="status" value="Supervisório ciente" required> Supervisório ciente</label><label><input type="radio" name="status" value="Permaneceu aberto Supervisório ciente"> Permaneceu aberto Supervisório ciente</label><label><input type="radio" name="status" value="Poço entregue à sonda."> Poço entregue à sonda.</label></div></div><div class="modal-row"><label for="obs">Observação</label><textarea id="obs" name="obs" rows="2" placeholder="Digite observação..."></textarea></div><div class="modal-actions"><button type="submit" class="modal-salvar-btn">Salvar</button><button type="button" class="modal-cancelar-btn">Cancelar</button></div></form>`,
        'BPV': `<form id="form-bpv-unificado" class="modal-form"><div class="modal-row"><label>Tipo de operação BPV</label><div class="modal-radio-group"><label><input type="radio" name="tipoBPV" value="Assentar BPV" checked required> Assentar BPV</label><label><input type="radio" name="tipoBPV" value="Desassentar BPV"> Desassentar BPV</label></div></div><div class="modal-row"><label for="horaInicio">Hora início</label><input type="time" id="horaInicio" name="horaInicio" required placeholder="Ex: 08:00"></div><div class="modal-row"><label for="horaFim">Hora fim</label><input type="time" id="horaFim" name="horaFim" required placeholder="Ex: 09:30"></div><div class="modal-row"><label>Precisou de auxílio da UCAQ?</label><div class="modal-radio-group"><label><input type="radio" name="ucaq" value="Sim" required> Sim</label><label><input type="radio" name="ucaq" value="Não"> Não</label></div></div><div class="modal-row"><label>Operação concluída?</label><div class="modal-radio-group"><label><input type="radio" name="concluida" value="Sim" required> Sim</label><label><input type="radio" name="concluida" value="Não"> Não</label></div></div><div class="modal-row"><label>Status</label><div class="modal-radio-group"><label><input type="radio" name="status" value="Supervisório ciente" required> Supervisório ciente</label><label><input type="radio" name="status" value="Permaneceu aberto Supervisório ciente"> Permaneceu aberto Supervisório ciente</label><label><input type="radio" name="status" value="Poço entregue à sonda."> Poço entregue à sonda.</label></div></div><div class="modal-row"><label for="obs">Observação</label><textarea id="obs" name="obs" rows="2" placeholder="Digite observação..."></textarea></div><div class="modal-actions"><button type="submit" class="modal-salvar-btn">Salvar</button><button type="button" class="modal-cancelar-btn">Cancelar</button></div></form>`,
        'STV': `<form id="form-stv-unificado" class="modal-form"><div class="modal-row"><label>Tipo de operação STV</label><div class="modal-radio-group"><label><input type="radio" name="tipoSTV" value="Assentar STV" checked required> Assentar STV</label><label><input type="radio" name="tipoSTV" value="Desassentar STV"> Desassentar STV</label></div></div><div class="modal-row"><label for="horaInicio">Hora início</label><input type="time" id="horaInicio" name="horaInicio" required placeholder="Ex: 08:00"></div><div class="modal-row"><label for="horaFim">Hora fim</label><input type="time" id="horaFim" name="horaFim" required placeholder="Ex: 09:30"></div><div class="modal-row"><label>Precisou de auxílio da UCAQ?</label><div class="modal-radio-group"><label><input type="radio" name="ucaq" value="Sim" required> Sim</label><label><input type="radio" name="ucaq" value="Não"> Não</label></div></div><div class="modal-row"><label>Operação concluída?</label><div class="modal-radio-group"><label><input type="radio" name="concluida" value="Sim" required> Sim</label><label><input type="radio" name="concluida" value="Não"> Não</label></div></div><div class="modal-row"><label>Status</label><div class="modal-radio-group"><label><input type="radio" name="status" value="Supervisório ciente" required> Supervisório ciente</label><label><input type="radio" name="status" value="Permaneceu aberto Supervisório ciente"> Permaneceu aberto Supervisório ciente</label><label><input type="radio" name="status" value="Poço entregue à sonda."> Poço entregue à sonda.</label></div></div><div class="modal-row"><label for="obs">Observação</label><textarea id="obs" name="obs" rows="2" placeholder="Digite observação..."></textarea></div><div class="modal-actions"><button type="submit" class="modal-salvar-btn">Salvar</button><button type="button" class="modal-cancelar-btn">Cancelar</button></div></form>`,
        'Sliding Sleeve': `<form id="form-sliding-unificado" class="modal-form"><div class="modal-row"><label>Tipo de operação Sliding Sleeve</label><div class="modal-radio-group"><label><input type="radio" name="tipoSliding" value="Abrir sliding sleeve" checked required> Abrir sliding sleeve</label><label><input type="radio" name="tipoSliding" value="Fechar sliding sleeve"> Fechar sliding sleeve</label></div></div><div class="modal-row"><label for="horaInicio">Hora início</label><input type="time" id="horaInicio" name="horaInicio" required placeholder="Ex: 08:00"></div><div class="modal-row"><label for="horaFim">Hora fim</label><input type="time" id="horaFim" name="horaFim" required placeholder="Ex: 09:30"></div><div class="modal-row"><label>Precisou de auxílio da UCAQ?</label><div class="modal-radio-group"><label><input type="radio" name="ucaq" value="Sim" required> Sim</label><label><input type="radio" name="ucaq" value="Não"> Não</label></div></div><div class="modal-row"><label>Operação concluída?</label><div class="modal-radio-group"><label><input type="radio" name="concluida" value="Sim" required> Sim</label><label><input type="radio" name="concluida" value="Não"> Não</label></div></div><div class="modal-row"><label>Status</label><div class="modal-radio-group"><label><input type="radio" name="status" value="Supervisório ciente" required> Supervisório ciente</label><label><input type="radio" name="status" value="Permaneceu aberto Supervisório ciente"> Permaneceu aberto Supervisório ciente</label><label><input type="radio" name="status" value="Poço entregue à sonda."> Poço entregue à sonda.</label></div></div><div class="modal-row"><label for="obs">Observação</label><textarea id="obs" name="obs" rows="2" placeholder="Digite observação..."></textarea></div><div class="modal-actions"><button type="submit" class="modal-salvar-btn">Salvar</button><button type="button" class="modal-cancelar-btn">Cancelar</button></div></form>`,
        'Assentamento de STV': 'Detalhes para Assentamento de STV.',
        'Desassentar STV': 'Detalhes para Desassentar STV.',
        'Abrir sliding sleeve': 'Detalhes para Abrir sliding sleeve.',
        'Fechar sliding sleeve': 'Detalhes para Fechar sliding sleeve.',
        'Estampagem': `<form id="form-estampagem" class="modal-form"><div class="modal-row"><label for="horaInicio">Hora início</label><input type="time" id="horaInicio" name="horaInicio" required placeholder="Ex: 08:00"></div><div class="modal-row"><label for="horaFim">Hora fim</label><input type="time" id="horaFim" name="horaFim" required placeholder="Ex: 09:30"></div><div class="modal-row"><label>Precisou de auxílio da UCAQ?</label><div class="modal-radio-group"><label><input type="radio" name="ucaq" value="Sim" required> Sim</label><label><input type="radio" name="ucaq" value="Não"> Não</label></div></div><div class="modal-row"><label>Operação concluída?</label><div class="modal-radio-group"><label><input type="radio" name="concluida" value="Sim" required> Sim</label><label><input type="radio" name="concluida" value="Não"> Não</label></div></div><div class="modal-row"><label>Status</label><div class="modal-radio-group"><label><input type="radio" name="status" value="Supervisório ciente" required> Supervisório ciente</label><label><input type="radio" name="status" value="Permaneceu aberto Supervisório ciente"> Permaneceu aberto Supervisório ciente</label><label><input type="radio" name="status" value="Poço entregue à sonda."> Poço entregue à sonda.</label></div></div><div class="modal-row"><label for="obs">Observação</label><textarea id="obs" name="obs" rows="2" placeholder="Digite observação..."></textarea></div><div class="modal-actions"><button type="submit" class="modal-salvar-btn">Salvar</button><button type="button" class="modal-cancelar-btn">Cancelar</button></div></form>`,
        'Teste plug': `<form id="form-teste-plug" class="modal-form"><div class="modal-row"><label for="horaInicio">Hora início</label><input type="time" id="horaInicio" name="horaInicio" required placeholder="Ex: 08:00"></div><div class="modal-row"><label for="horaFim">Hora fim</label><input type="time" id="horaFim" name="horaFim" required placeholder="Ex: 09:30"></div><div class="modal-row"><label>Precisou de auxílio da UCAQ?</label><div class="modal-radio-group"><label><input type="radio" name="ucaq" value="Sim" required> Sim</label><label><input type="radio" name="ucaq" value="Não"> Não</label></div></div><div class="modal-row"><label>Operação concluída?</label><div class="modal-radio-group"><label><input type="radio" name="concluida" value="Sim" required> Sim</label><label><input type="radio" name="concluida" value="Não"> Não</label></div></div><div class="modal-row"><label>Status</label><div class="modal-radio-group"><label><input type="radio" name="status" value="Supervisório ciente" required> Supervisório ciente</label><label><input type="radio" name="status" value="Permaneceu aberto Supervisório ciente"> Permaneceu aberto Supervisório ciente</label><label><input type="radio" name="status" value="Poço entregue à sonda."> Poço entregue à sonda.</label></div></div><div class="modal-row"><label for="obs">Observação</label><textarea id="obs" name="obs" rows="2" placeholder="Digite observação..."></textarea></div><div class="modal-actions"><button type="submit" class="modal-salvar-btn">Salvar</button><button type="button" class="modal-cancelar-btn">Cancelar</button></div></form>`,
        'Checagem de coluna': `<form id="form-checagem-coluna" class="modal-form"><div class="modal-row"><label for="horaInicio">Hora início</label><input type="time" id="horaInicio" name="horaInicio" required placeholder="Ex: 08:00"></div><div class="modal-row"><label for="horaFim">Hora fim</label><input type="time" id="horaFim" name="horaFim" required placeholder="Ex: 09:30"></div><div class="modal-row"><label>Precisou de auxílio da UCAQ?</label><div class="modal-radio-group"><label><input type="radio" name="ucaq" value="Sim" required> Sim</label><label><input type="radio" name="ucaq" value="Não"> Não</label></div></div><div class="modal-row"><label>Operação concluída?</label><div class="modal-radio-group"><label><input type="radio" name="concluida" value="Sim" required> Sim</label><label><input type="radio" name="concluida" value="Não"> Não</label></div></div><div class="modal-row"><label>Status</label><div class="modal-radio-group"><label><input type="radio" name="status" value="Supervisório ciente" required> Supervisório ciente</label><label><input type="radio" name="status" value="Permaneceu aberto Supervisório ciente"> Permaneceu aberto Supervisório ciente</label><label><input type="radio" name="status" value="Poço entregue à sonda."> Poço entregue à sonda.</label></div></div><div class="modal-row"><label for="obs">Observação</label><textarea id="obs" name="obs" rows="2" placeholder="Digite observação..."></textarea></div><div class="modal-actions"><button type="submit" class="modal-salvar-btn">Salvar</button><button type="button" class="modal-cancelar-btn">Cancelar</button></div></form>`,
        'RPE': `<form id="form-rpe" class="modal-form"><div class="modal-row"><label for="horaInicio">Hora início</label><input type="time" id="horaInicio" name="horaInicio" required placeholder="Ex: 08:00"></div><div class="modal-row"><label for="horaFim">Hora fim</label><input type="time" id="horaFim" name="horaFim" required placeholder="Ex: 09:30"></div><div class="modal-row"><label for="pressaoCabeca">Pressão em psi cabeça</label><input type="number" id="pressaoCabeca" name="pressaoCabeca" step="0.01" placeholder="Digite a pressão em psi (Cabeça)" required></div><div class="modal-row"><label for="pressaoAnular">Pressão em psi anular</label><input type="number" id="pressaoAnular" name="pressaoAnular" step="0.01" placeholder="Digite a pressão em psi (anular)" required></div><div class="modal-row"><label>Operação concluída?</label><div class="modal-radio-group"><label><input type="radio" name="concluida" value="Sim" required> Sim</label><label><input type="radio" name="concluida" value="Não"> Não</label></div></div><div class="modal-row"><label>Status</label><div class="modal-radio-group"><label><input type="radio" name="status" value="Supervisório ciente" required> Supervisório ciente</label><label><input type="radio" name="status" value="Permaneceu aberto Supervisório ciente"> Permaneceu aberto Supervisório ciente</label><label><input type="radio" name="status" value="Poço entregue à sonda"> Poço entregue à sonda</label></div></div><div class="modal-row"><label for="obs">Observação</label><textarea id="obs" name="obs" rows="2" placeholder="Digite observação..."></textarea></div><div class="modal-actions"><button type="submit" class="modal-salvar-btn">Salvar</button><button type="button" class="modal-cancelar-btn">Cancelar</button></div></form>`
    };

    // Event listeners para botões de serviço
    servicoBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            const servico = this.getAttribute('data-servico') || this.textContent.trim();
            servicoSelecionado = servico;

            // Atualizar título do modal
            modalTitle.textContent = servico;

            // Inserir conteúdo específico do serviço
            modalContent.innerHTML = conteudoServicos[servico] || '<p>Conteúdo em desenvolvimento...</p>';

            // Mostrar modal
            modalOverlay.classList.add('active');

            // Adicionar event listener para o formulário do modal
            const modalForm = modalContent.querySelector('form');
            if (modalForm) {
                modalForm.addEventListener('submit', handleModalSubmit);

                // Adicionar event listener para botão cancelar
                const cancelBtn = modalForm.querySelector('.modal-cancelar-btn');
                if (cancelBtn) {
                    cancelBtn.addEventListener('click', closeModal);
                }
            }
        });
    });

    // Função para mostrar/ocultar campos UCAQ na desparafinação
    function toggleUCAQFields(show) {
        const ucaqFields = document.getElementById('ucaq-fields');
        const ucaqInputs = ucaqFields ? ucaqFields.querySelectorAll('input') : [];

        if (ucaqFields) {
            ucaqFields.style.display = show ? 'block' : 'none';

            // Tornar campos obrigatórios ou não conforme necessário
            ucaqInputs.forEach(input => {
                if (show) {
                    input.setAttribute('required', 'required');
                } else {
                    input.removeAttribute('required');
                    input.value = ''; // Limpar valores
                }
            });
        }
    }

    // Tornar função global para uso nos eventos onchange
    window.toggleUCAQFields = toggleUCAQFields;

    // Fechar modal
    function closeModal() {
        modalOverlay.classList.remove('active');
        servicoSelecionado = null;
    }

    modalClose.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', function (e) {
        if (e.target === this) {
            closeModal();
        }
    });

    // Handler para submissão do modal
    async function handleModalSubmit(e) {
        e.preventDefault();

        const formData = new FormData(e.target);
        const pocoDado = formOp ? formOp.poco.value.trim() : 'Poço não informado';

        // Para BPV, STV e Sliding Sleeve unificados, usar o tipo selecionado
        let servicoTipo = servicoSelecionado;
        if (e.target.id === 'form-bpv-unificado') {
            const tipoBPV = formData.get('tipoBPV');
            servicoTipo = tipoBPV || servicoSelecionado;
        } else if (e.target.id === 'form-stv-unificado') {
            const tipoSTV = formData.get('tipoSTV');
            servicoTipo = tipoSTV || servicoSelecionado;
        } else if (e.target.id === 'form-sliding-unificado') {
            const tipoSliding = formData.get('tipoSliding');
            servicoTipo = tipoSliding || servicoSelecionado;
        }

        // Coletar dados do formulário
        const dados = {};
        for (let [key, value] of formData.entries()) {
            dados[key] = value;
        }

        // Criar registro
        const registro = {
            poco: pocoDado,
            servico: servicoTipo,
            timestamp: new Date().toLocaleString('pt-BR'),
            dados: dados
        };

        // Salvar no banco SQLite se disponível, senão usar localStorage como fallback
        if (window.sliklineDB && window.sliklineDB.isInitialized) {
            try {
                const recordId = await window.sliklineDB.insertRecord(
                    'operacoes',
                    dados,
                    pocoDado,
                    servicoTipo
                );

                if (recordId) {
                    console.log(`✅ Operação salva no banco - ID: ${recordId}`);
                    // Também salvar no localStorage para compatibilidade
                    const operacoesExistentes = JSON.parse(localStorage.getItem('operacoes') || '[]');
                    operacoesExistentes.push(registro);
                    localStorage.setItem('operacoes', JSON.stringify(operacoesExistentes));
                } else {
                    throw new Error('Falha ao inserir no banco');
                }
            } catch (error) {
                console.warn('⚠️ Erro ao salvar no banco, usando localStorage:', error);
                // Fallback para localStorage
                const operacoesExistentes = JSON.parse(localStorage.getItem('operacoes') || '[]');
                operacoesExistentes.push(registro);
                localStorage.setItem('operacoes', JSON.stringify(operacoesExistentes));
            }
        } else {
            // Fallback para localStorage se banco não estiver disponível
            const operacoesExistentes = JSON.parse(localStorage.getItem('operacoes') || '[]');
            operacoesExistentes.push(registro);
            localStorage.setItem('operacoes', JSON.stringify(operacoesExistentes));
        }

        // Mostrar mensagem de sucesso
        if (msgOp) {
            msgOp.textContent = `${servicoTipo} registrado para o poço ${pocoDado}`;
            msgOp.style.color = '#059669';
        }

        // Fechar modal
        closeModal();

        // Limpar formulário principal se existir
        if (formOp) {
            formOp.reset();
        }
    }

    // Submit do formulário principal de operações
    if (formOp) {
        formOp.addEventListener('submit', function (e) {
            e.preventDefault();
            const poco = formOp.poco.value.trim();

            if (!poco) {
                msgOp.textContent = 'Digite o nome do poço.';
                msgOp.style.color = '#dc2626';
                return;
            }

            if (!servicoSelecionado) {
                msgOp.textContent = 'Selecione um serviço.';
                msgOp.style.color = '#dc2626';
                return;
            }

            msgOp.textContent = `Poço: ${poco}. Selecione os detalhes do serviço ${servicoSelecionado} no modal.`;
            msgOp.style.color = '#2563eb';
        });
    }
});

// --- Relatório: exibir cards e compartilhar WhatsApp ---
document.addEventListener('DOMContentLoaded', function () {
    const relatorioCards = document.getElementById('relatorio-cards');
    const btnWhatsapp = document.getElementById('btn-whatsapp');
    const msgRelatorio = document.getElementById('relatorio-msg');
    if (relatorioCards) {
        // Função para formatar dados em cards visuais
        function formatDataAsCards(data, sectionTitle, iconClass = 'fas fa-file-alt') {
            if (!data || data === 'Nenhum registro.') {
                return `
                    <div class="data-card">
                        <div class="data-card-header">
                            <i class="${iconClass} data-card-icon"></i>
                            <div>
                                <div class="data-card-title">${sectionTitle}</div>
                            </div>
                        </div>
                        <div class="empty-state">
                            <i class="fas fa-inbox"></i>
                            <div>Nenhum registro encontrado</div>
                        </div>
                    </div>
                `;
            }

            // Se for JSON, parsear e formatar
            try {
                const parsedData = JSON.parse(data);
                if (Array.isArray(parsedData)) {
                    return parsedData.map(item => formatSingleCard(item, sectionTitle, iconClass)).join('');
                } else {
                    return formatSingleCard(parsedData, sectionTitle, iconClass);
                }
            } catch {
                // Se não for JSON, mostrar como texto simples
                return `
                    <div class="data-card">
                        <div class="data-card-header">
                            <i class="${iconClass} data-card-icon"></i>
                            <div>
                                <div class="data-card-title">${sectionTitle}</div>
                            </div>
                        </div>
                        <div class="data-card-content">
                            <div style="padding: 10px; background: #f8fafc; border-radius: 6px;">
                                ${data.replace(/\n/g, '<br>')}
                            </div>
                        </div>
                    </div>
                `;
            }
        }

        // Função para formatar um card individual
        function formatSingleCard(item, sectionTitle, iconClass) {
            const timestamp = item.timestamp || new Date().toLocaleString('pt-BR');
            const serviceIcon = getServiceIcon(item.servico || sectionTitle);

            return `
                <div class="data-card">
                    <div class="data-card-header">
                        <i class="${serviceIcon} data-card-icon"></i>
                        <div>
                            <div class="data-card-title">${item.servico || sectionTitle}</div>
                            <div class="data-card-subtitle">${item.poco || ''} • ${timestamp}</div>
                        </div>
                    </div>
                    <div class="data-card-content">
                        ${formatCardFields(item)}
                    </div>
                </div>
            `;
        }

        // Função para obter ícone baseado no serviço
        function getServiceIcon(service) {
            const icons = {
                'Desparafinação Mecânica': 'fas fa-snowflake',
                'BPV': 'fas fa-compress-arrows-alt',
                'STV': 'fas fa-valve',
                'Sliding Sleeve': 'fas fa-arrows-alt-h',
                'Estampagem': 'fas fa-hammer',
                'Teste plug': 'fas fa-flask',
                'Checagem de coluna': 'fas fa-search',
                'RPE': 'fas fa-gauge-high',
                'Equipe': 'fas fa-users',
                'Deslocamento': 'fas fa-route',
                'Planejamento': 'fas fa-clipboard-list',
                'Montagem': 'fas fa-tools',
                'Teste': 'fas fa-flask',
                'Desmontagem': 'fas fa-wrench',
                'Turma': 'fas fa-hard-hat'
            };
            return icons[service] || 'fas fa-file-alt';
        }

        // Função para formatar campos do card
        function formatCardFields(item) {
            let fields = '';

            if (item.dados) {
                Object.entries(item.dados).forEach(([key, value]) => {
                    if (key === 'obs' && value) {
                        fields += `<div class="data-field-obs"><strong>Observação:</strong><br>${value}</div>`;
                    } else if (value && key !== 'obs') {
                        const label = formatFieldLabel(key);
                        const formattedValue = formatFieldValue(key, value);
                        fields += `<div class="data-field">
                            <span class="data-field-label">${label}:</span>
                            <span class="data-field-value">${formattedValue}</span>
                        </div>`;
                    }
                });
            }

            // Adicionar campos diretos do item
            ['operador', 'equipamento', 'origem', 'destino', 'turno'].forEach(field => {
                if (item[field]) {
                    const label = formatFieldLabel(field);
                    fields += `<div class="data-field">
                        <span class="data-field-label">${label}:</span>
                        <span class="data-field-value">${item[field]}</span>
                    </div>`;
                }
            });

            return fields || '<div class="empty-state">Nenhum dado específico</div>';
        }

        // Função para formatar labels dos campos
        function formatFieldLabel(key) {
            const labels = {
                'horaInicio': 'Hora Início',
                'horaFim': 'Hora Fim',
                'ucaq': 'UCAQ',
                'concluida': 'Concluída',
                'status': 'Status',
                'tipo': 'Tipo',
                'tipoBPV': 'Tipo BPV',
                'tipoSTV': 'Tipo STV',
                'tipoSliding': 'Tipo Sliding',
                'pressaoCabeca': 'Pressão Cabeça (psi)',
                'pressaoAnular': 'Pressão Anular (psi)',
                'totalBbl': 'Total BBl Usado',
                'temperatura': 'Temperatura (ºC)',
                'horaInicioUCAQ': 'Hora Início UCAQ',
                'horaFimUCAQ': 'Hora Fim UCAQ',
                'operador': 'Operador',
                'equipamento': 'Equipamento',
                'origem': 'Origem',
                'destino': 'Destino',
                'turno': 'Turno'
            };
            return labels[key] || key.charAt(0).toUpperCase() + key.slice(1);
        }

        // Função para formatar valores dos campos
        function formatFieldValue(key, value) {
            if (key === 'concluida' || key === 'ucaq') {
                return `<span class="status-badge ${value === 'Sim' ? 'status-success' : 'status-warning'}">${value}</span>`;
            }
            if (key === 'status') {
                return `<span class="status-badge status-info">${value}</span>`;
            }
            if (key.includes('pressao')) {
                return `${value} psi`;
            }
            if (key === 'totalBbl') {
                return `${value} BBl`;
            }
            if (key === 'temperatura') {
                return `${value} ºC`;
            }
            return value;
        }

        // Função para buscar dados de cada página (com suporte ao banco SQLite)
        async function getData() {
            // Tentar obter dados do banco SQLite primeiro
            if (window.sliklineDB && window.sliklineDB.isInitialized) {
                try {
                    const sections = ['planejamento', 'montagem', 'teste', 'operacoes', 'desmontagem', 'turma'];
                    const data = [];

                    for (const section of sections) {
                        const records = window.sliklineDB.getRecordsBySection(section);
                        let content = 'Nenhum registro.';

                        if (records && records.length > 0) {
                            content = JSON.stringify(records);
                        }

                        // Fallback para localStorage se não há dados no banco
                        if (content === 'Nenhum registro.' && localStorage.getItem(section)) {
                            content = localStorage.getItem(section);
                        }

                        data.push({
                            title: section.charAt(0).toUpperCase() + section.slice(1),
                            content: content,
                            icon: getSectionIcon(section)
                        });
                    }

                    return data;
                } catch (error) {
                    console.warn('⚠️ Erro ao obter dados do banco, usando localStorage:', error);
                }
            }

            // Fallback para localStorage
            return [
                {
                    title: 'Equipe',
                    content: localStorage.getItem('equipe') || 'Nenhum registro.',
                    icon: 'fas fa-users'
                },
                {
                    title: 'Deslocamento',
                    content: localStorage.getItem('deslocamento') || 'Nenhum registro.',
                    icon: 'fas fa-route'
                },
                {
                    title: 'Planejamento',
                    content: localStorage.getItem('planejamento') || 'Nenhum registro.',
                    icon: 'fas fa-clipboard-list'
                },
                {
                    title: 'Montagem',
                    content: localStorage.getItem('montagem') || 'Nenhum registro.',
                    icon: 'fas fa-tools'
                },
                {
                    title: 'Teste',
                    content: localStorage.getItem('teste') || 'Nenhum registro.',
                    icon: 'fas fa-flask'
                },
                {
                    title: 'Operações',
                    content: localStorage.getItem('operacoes') || 'Nenhum registro.',
                    icon: 'fas fa-cogs'
                },
                {
                    title: 'Desmontagem',
                    content: localStorage.getItem('desmontagem') || 'Nenhum registro.',
                    icon: 'fas fa-wrench'
                },
                {
                    title: 'Turma',
                    content: localStorage.getItem('turma') || 'Nenhum registro.',
                    icon: 'fas fa-hard-hat'
                }
            ];
        }

        // Função para obter ícone de uma seção
        function getSectionIcon(section) {
            const icons = {
                planejamento: 'fas fa-clipboard-list',
                montagem: 'fas fa-tools',
                teste: 'fas fa-flask',
                operacoes: 'fas fa-cogs',
                desmontagem: 'fas fa-wrench',
                turma: 'fas fa-hard-hat'
            };
            return icons[section] || 'fas fa-file-alt';
        }

        async function renderCards() {
            relatorioCards.innerHTML = '<div class="data-cards-grid"></div>';
            const grid = relatorioCards.querySelector('.data-cards-grid');

            const data = await getData();
            data.forEach(item => {
                const cardHTML = formatDataAsCards(item.content, item.title, item.icon);
                grid.innerHTML += cardHTML;
            });
        }

        // Renderizar cards ao carregar a página
        renderCards();

        // Atualizar cards quando houver mudanças no localStorage
        window.addEventListener('storage', renderCards);
    }
});
// --- Turma: lógica de registro ---
document.addEventListener('DOMContentLoaded', function () {
    const formTurma = document.getElementById('form-turma');
    const msgTurma = document.getElementById('turma-msg');
    if (formTurma) {
        formTurma.addEventListener('submit', function (e) {
            e.preventDefault();
            const horainicio = formTurma.horainicio.value;
            const horafim = formTurma.horafim.value;
            const obs = formTurma.observacao.value.trim();
            if (!horainicio || !horafim) {
                msgTurma.textContent = 'Preencha todos os campos obrigatórios.';
                msgTurma.style.color = '#dc2626';
                return;
            }
            msgTurma.textContent = `Passagem registrada: ${horainicio} - ${horafim}. Observação: ${obs || 'Nenhuma'}`;
            msgTurma.style.color = '#059669';
            formTurma.reset();
        });
    }
});
// --- Desmontagem: lógica de registro ---
document.addEventListener('DOMContentLoaded', function () {
    const formDesmont = document.getElementById('form-desmontagem');
    const msgDesmont = document.getElementById('desmontagem-msg');
    if (formDesmont) {
        formDesmont.addEventListener('submit', function (e) {
            e.preventDefault();
            const horainicio = formDesmont.horainicio.value;
            const horafim = formDesmont.horafim.value;
            if (!horainicio || !horafim) {
                msgDesmont.textContent = 'Preencha todos os campos obrigatórios.';
                msgDesmont.style.color = '#dc2626';
                return;
            }
            msgDesmont.textContent = `Desmontagem registrada: ${horainicio} - ${horafim}.`;
            msgDesmont.style.color = '#059669';
            formDesmont.reset();
        });
    }
});
// --- Teste: lógica de registro ---
document.addEventListener('DOMContentLoaded', function () {
    const formTeste = document.getElementById('form-teste');
    const msgTeste = document.getElementById('teste-msg');
    if (formTeste) {
        formTeste.addEventListener('submit', function (e) {
            e.preventDefault();
            const horainicio = formTeste.horainicio.value;
            const horafim = formTeste.horafim.value;
            const psi500 = formTeste.psi500.value.trim();
            const psi3000 = formTeste.psi3000.value.trim();
            if (!horainicio || !horafim || !psi500 || !psi3000) {
                msgTeste.textContent = 'Preencha todos os campos.';
                msgTeste.style.color = '#dc2626';
                return;
            }
            msgTeste.textContent = `Teste registrado: ${horainicio} - ${horafim}. 500 PSI: ${psi500}, 3000 PSI: ${psi3000}`;
            msgTeste.style.color = '#059669';
            formTeste.reset();
        });
    }
});
// --- Montagem: lógica de registro ---
document.addEventListener('DOMContentLoaded', function () {
    const formMont = document.getElementById('form-montagem');
    const msgMont = document.getElementById('montagem-msg');
    if (formMont) {
        formMont.addEventListener('submit', function (e) {
            e.preventDefault();
            const horainicio = formMont.horainicio.value;
            const horafim = formMont.horafim.value;
            if (!horainicio || !horafim) {
                msgMont.textContent = 'Preencha todos os campos obrigatórios.';
                msgMont.style.color = '#dc2626';
                return;
            }
            msgMont.textContent = `Montagem registrada: ${horainicio} - ${horafim}.`;
            msgMont.style.color = '#059669';
            formMont.reset();
        });
    }
});
// --- Planejamento: lógica de registro ---
document.addEventListener('DOMContentLoaded', function () {
    const formPlan = document.getElementById('form-planejamento');
    const msgPlan = document.getElementById('planejamento-msg');
    if (formPlan) {
        formPlan.addEventListener('submit', function (e) {
            e.preventDefault();
            const horainicio = formPlan.horainicio.value;
            const horafim = formPlan.horafim.value;
            const obs = formPlan.observacoes.value.trim();
            if (!horainicio || !horafim) {
                msgPlan.textContent = 'Preencha todos os campos obrigatórios.';
                msgPlan.style.color = '#dc2626';
                return;
            }
            msgPlan.textContent = `Planejamento registrado: ${horainicio} - ${horafim}. Observações: ${obs || 'Nenhuma'}`;
            msgPlan.style.color = '#059669';
            formPlan.reset();
        });
    }
});
// --- Deslocamento: lógica de registro ---
document.addEventListener('DOMContentLoaded', function () {
    const formDesloc = document.getElementById('form-deslocamento');
    const msgDesloc = document.getElementById('deslocamento-msg');
    if (formDesloc) {
        formDesloc.addEventListener('submit', function (e) {
            e.preventDefault();
            const origem = formDesloc.origem.value.trim();
            const destino = formDesloc.destino.value.trim();
            const horainicio = formDesloc.horainicio.value;
            const horafim = formDesloc.horafim.value;
            if (!origem || !destino || !horainicio || !horafim) {
                msgDesloc.textContent = 'Preencha todos os campos.';
                msgDesloc.style.color = '#dc2626';
                return;
            }
            msgDesloc.textContent = `Deslocamento registrado: ${origem} → ${destino}, das ${horainicio} às ${horafim}`;
            msgDesloc.style.color = '#059669';
            formDesloc.reset();
        });
    }
});
// --- Equipe: lógica de turno e registro ---
document.addEventListener('DOMContentLoaded', function () {
    const turnoBtns = document.querySelectorAll('.turno-btn');
    const formEquipe = document.getElementById('form-equipe');
    const msgEquipe = document.getElementById('equipe-msg');
    let turnoSelecionado = 'Diurno';

    turnoBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            turnoBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            turnoSelecionado = this.getAttribute('data-turno');
        });
    });

    if (formEquipe) {
        formEquipe.addEventListener('submit', function (e) {
            e.preventDefault();
            const operador = formEquipe.operador.value.trim();
            const auxiliar = formEquipe.auxiliar.value.trim();
            if (!operador || !auxiliar) {
                msgEquipe.textContent = 'Preencha todos os campos.';
                msgEquipe.style.color = '#dc2626';
                return;
            }
            // Simula registro (poderia salvar em localStorage ou backend)
            msgEquipe.textContent = `Equipe registrada: Turno ${turnoSelecionado}, Operador: ${operador}, Auxiliar: ${auxiliar}`;
            msgEquipe.style.color = '#059669';
            formEquipe.reset();
            turnoBtns.forEach(b => b.classList.remove('active'));
            turnoBtns[0].classList.add('active');
            turnoSelecionado = 'Diurno';
        });
    }
});

// --- Histórico: exibir todos os dados em cards ---
document.addEventListener('DOMContentLoaded', function () {
    const historicoCards = document.getElementById('historico-cards');
    const msgHistorico = document.getElementById('historico-msg');

    if (historicoCards) {
        function renderHistoricoCards() {
            historicoCards.innerHTML = '';
            const allData = [];

            // Coletar dados de todas as páginas
            const pages = [
                { title: 'Equipe', key: 'equipe', icon: 'fas fa-users' },
                { title: 'Deslocamento', key: 'deslocamento', icon: 'fas fa-route' },
                { title: 'Planejamento', key: 'planejamento', icon: 'fas fa-clipboard-list' },
                { title: 'Montagem', key: 'montagem', icon: 'fas fa-tools' },
                { title: 'Teste', key: 'teste', icon: 'fas fa-flask' },
                { title: 'Operações', key: 'operacoes', icon: 'fas fa-cogs' },
                { title: 'Desmontagem', key: 'desmontagem', icon: 'fas fa-wrench' },
                { title: 'Turma', key: 'turma', icon: 'fas fa-hard-hat' }
            ];

            let hasData = false;

            pages.forEach(page => {
                const data = localStorage.getItem(page.key);
                if (data && data !== 'Nenhum registro.') {
                    hasData = true;
                    try {
                        const parsedData = JSON.parse(data);
                        if (Array.isArray(parsedData)) {
                            parsedData.forEach(item => {
                                const card = createHistoricoCard(item, page.title, page.icon);
                                historicoCards.appendChild(card);
                            });
                        } else {
                            const card = createHistoricoCard(parsedData, page.title, page.icon);
                            historicoCards.appendChild(card);
                        }
                    } catch {
                        const card = createSimpleCard(data, page.title, page.icon);
                        historicoCards.appendChild(card);
                    }
                }
            });

            if (!hasData) {
                historicoCards.innerHTML = `
                    <div class="empty-state" style="grid-column: 1 / -1;">
                        <i class="fas fa-history"></i>
                        <div>Nenhum registro encontrado no histórico</div>
                        <small style="margin-top: 10px; opacity: 0.7;">
                            Os registros aparecerão aqui conforme você usar o sistema
                        </small>
                    </div>
                `;
            }
        }

        function createHistoricoCard(item, sectionTitle, iconClass) {
            const card = document.createElement('div');
            card.className = 'data-card';

            const timestamp = item.timestamp || new Date().toLocaleString('pt-BR');
            const serviceIcon = getServiceIcon(item.servico || sectionTitle);

            card.innerHTML = `
                <div class="data-card-header">
                    <i class="${serviceIcon} data-card-icon"></i>
                    <div>
                        <div class="data-card-title">${item.servico || sectionTitle}</div>
                        <div class="data-card-subtitle">${item.poco || ''} • ${timestamp}</div>
                    </div>
                </div>
                <div class="data-card-content">
                    ${formatCardFields(item)}
                </div>
            `;

            return card;
        }

        function createSimpleCard(data, sectionTitle, iconClass) {
            const card = document.createElement('div');
            card.className = 'data-card';

            card.innerHTML = `
                <div class="data-card-header">
                    <i class="${iconClass} data-card-icon"></i>
                    <div>
                        <div class="data-card-title">${sectionTitle}</div>
                        <div class="data-card-subtitle">${new Date().toLocaleString('pt-BR')}</div>
                    </div>
                </div>
                <div class="data-card-content">
                    <div style="padding: 10px; background: #f8fafc; border-radius: 6px;">
                        ${data.replace(/\n/g, '<br>')}
                    </div>
                </div>
            `;

            return card;
        }

        // Funções auxiliares (usar as mesmas do relatório)
        function getServiceIcon(service) {
            const icons = {
                'Desparafinação Mecânica': 'fas fa-snowflake',
                'BPV': 'fas fa-compress-arrows-alt',
                'STV': 'fas fa-valve',
                'Sliding Sleeve': 'fas fa-arrows-alt-h',
                'Estampagem': 'fas fa-hammer',
                'Teste plug': 'fas fa-flask',
                'Checagem de coluna': 'fas fa-search',
                'RPE': 'fas fa-gauge-high',
                'Equipe': 'fas fa-users',
                'Deslocamento': 'fas fa-route',
                'Planejamento': 'fas fa-clipboard-list',
                'Montagem': 'fas fa-tools',
                'Teste': 'fas fa-flask',
                'Desmontagem': 'fas fa-wrench',
                'Turma': 'fas fa-hard-hat'
            };
            return icons[service] || 'fas fa-file-alt';
        }

        function formatCardFields(item) {
            let fields = '';

            if (item.dados) {
                Object.entries(item.dados).forEach(([key, value]) => {
                    if (key === 'obs' && value) {
                        fields += `<div class="data-field-obs"><strong>Observação:</strong><br>${value}</div>`;
                    } else if (value && key !== 'obs') {
                        const label = formatFieldLabel(key);
                        const formattedValue = formatFieldValue(key, value);
                        fields += `<div class="data-field">
                            <span class="data-field-label">${label}:</span>
                            <span class="data-field-value">${formattedValue}</span>
                        </div>`;
                    }
                });
            }

            ['operador', 'equipamento', 'origem', 'destino', 'turno'].forEach(field => {
                if (item[field]) {
                    const label = formatFieldLabel(field);
                    fields += `<div class="data-field">
                        <span class="data-field-label">${label}:</span>
                        <span class="data-field-value">${item[field]}</span>
                    </div>`;
                }
            });

            return fields || '<div class="empty-state">Nenhum dado específico</div>';
        }

        function formatFieldLabel(key) {
            const labels = {
                'horaInicio': 'Hora Início',
                'horaFim': 'Hora Fim',
                'ucaq': 'UCAQ',
                'concluida': 'Concluída',
                'status': 'Status',
                'tipo': 'Tipo',
                'tipoBPV': 'Tipo BPV',
                'tipoSTV': 'Tipo STV',
                'tipoSliding': 'Tipo Sliding',
                'pressaoCabeca': 'Pressão Cabeça (psi)',
                'pressaoAnular': 'Pressão Anular (psi)',
                'totalBbl': 'Total BBl Usado',
                'temperatura': 'Temperatura (ºC)',
                'horaInicioUCAQ': 'Hora Início UCAQ',
                'horaFimUCAQ': 'Hora Fim UCAQ',
                'operador': 'Operador',
                'equipamento': 'Equipamento',
                'origem': 'Origem',
                'destino': 'Destino',
                'turno': 'Turno'
            };
            return labels[key] || key.charAt(0).toUpperCase() + key.slice(1);
        }

        function formatFieldValue(key, value) {
            if (key === 'concluida' || key === 'ucaq') {
                return `<span class="status-badge ${value === 'Sim' ? 'status-success' : 'status-warning'}">${value}</span>`;
            }
            if (key === 'status') {
                return `<span class="status-badge status-info">${value}</span>`;
            }
            if (key.includes('pressao')) {
                return `${value} psi`;
            }
            if (key === 'totalBbl') {
                return `${value} BBl`;
            }
            if (key === 'temperatura') {
                return `${value} ºC`;
            }
            return value;
        }

        renderHistoricoCards();

        // Atualizar cards quando houver mudanças no localStorage
        window.addEventListener('storage', renderHistoricoCards);
    }
});

// --- Função para gerar relatório WhatsApp ---
function generateWhatsAppReport() {
    const currentDate = new Date().toLocaleDateString('pt-BR');
    let report = `RELATÓRIO GERAL SLIKLINE\n📅 Data: ${currentDate}\n\n`;

    // Buscar dados de cada seção
    const equipeData = localStorage.getItem('equipe');
    const deslocamentoData = localStorage.getItem('deslocamento');
    const planejamentoData = localStorage.getItem('planejamento');
    const montagemData = localStorage.getItem('montagem');
    const testeData = localStorage.getItem('teste');
    const operacoesData = localStorage.getItem('operacoes');
    const desmontagemData = localStorage.getItem('desmontagem');
    const turmaData = localStorage.getItem('turma');

    // Função auxiliar para formatar dados de uma seção
    function formatSectionData(data, sectionTitle, icon) {
        if (!data || data === 'Nenhum registro.') return '';

        let sectionText = `${icon} ${sectionTitle}:\n`;

        try {
            const parsedData = JSON.parse(data);
            if (Array.isArray(parsedData) && parsedData.length > 0) {
                // Para operações, pegar apenas o último registro
                const item = sectionTitle === 'OPERAÇÕES' ? parsedData[parsedData.length - 1] : parsedData[0];

                if (item.dados) {
                    Object.entries(item.dados).forEach(([key, value]) => {
                        if (value && key !== 'obs') {
                            const label = getFieldLabel(key);
                            sectionText += `* ${label}: ${formatWhatsAppValue(key, value)}\n`;
                        }
                    });

                    // Adicionar observação se houver
                    if (item.dados.obs) {
                        sectionText += `* Observações: ${item.dados.obs}\n`;
                    }

                    // Para operações, adicionar poço e serviço
                    if (sectionTitle === 'OPERAÇÕES') {
                        sectionText += `* Poço: ${item.poco || 'Não informado'}\n`;
                        sectionText += `* Serviço: ${item.servico || 'Não informado'}\n`;
                    }
                } else {
                    // Dados simples
                    Object.entries(item).forEach(([key, value]) => {
                        if (value && key !== 'timestamp' && key !== 'obs') {
                            const label = getFieldLabel(key);
                            sectionText += `* ${label}: ${formatWhatsAppValue(key, value)}\n`;
                        }
                    });
                }
            }
        } catch (e) {
            // Se não for JSON, tratar como texto simples
            sectionText += `* ${data}\n`;
        }

        return sectionText + '\n';
    }

    // Função para obter labels dos campos
    function getFieldLabel(key) {
        const labels = {
            'turno': 'Turno',
            'operador': 'Operador',
            'auxiliar': 'Auxiliar',
            'unidade': 'Unidade',
            'origem': 'Origem',
            'destino': 'Destino',
            'horaInicio': 'Hora início',
            'horaFim': 'Hora fim',
            'frase': 'Frase',
            'obs': 'Observações',
            'pressao500': '500 psi',
            'pressao3000': '3000 psi',
            'concluida': 'Operação concluída',
            'tipo': 'Tipo',
            'tipoBPV': 'Tipo',
            'tipoSTV': 'Tipo',
            'tipoSliding': 'Tipo',
            'ucaq': 'UCAQ',
            'status': 'Status',
            'totalBbl': 'Total BBl usado',
            'temperatura': 'Temperatura',
            'horaInicioUCAQ': 'Hora início UCAQ',
            'horaFimUCAQ': 'Hora fim UCAQ',
            'pressaoCabeca': 'Pressão cabeça',
            'pressaoAnular': 'Pressão anular'
        };
        return labels[key] || key.charAt(0).toUpperCase() + key.slice(1);
    }

    // Função para formatar valores para WhatsApp
    function formatWhatsAppValue(key, value) {
        if (key === 'totalBbl') return `${value} BBl`;
        if (key === 'temperatura') return `${value} ºC`;
        if (key.includes('pressao') && key !== 'pressao500' && key !== 'pressao3000') return `${value} psi`;
        return value;
    }

    // Gerar seções do relatório
    report += formatSectionData(equipeData, 'EQUIPE', '👥');
    report += formatSectionData(deslocamentoData, 'DESLOCAMENTO', '🚗');
    report += formatSectionData(planejamentoData, 'PLANEJAMENTO', '📋');
    report += formatSectionData(montagemData, 'MONTAGEM', '🔧');
    report += formatSectionData(testeData, 'TESTE', '🧪');
    report += formatSectionData(operacoesData, 'OPERAÇÕES', '⚙️');
    report += formatSectionData(desmontagemData, 'DESMONTAGEM', '🔨');
    report += formatSectionData(turmaData, 'TURMA', '👨‍👩‍👧‍👦');

    return report;
}

// Função para compartilhar no WhatsApp
function shareWhatsAppReport() {
    const report = generateWhatsAppReport();
    const encodedReport = encodeURIComponent(report);
    const whatsappUrl = `https://wa.me/?text=${encodedReport}`;

    // Abrir WhatsApp
    window.open(whatsappUrl, '_blank');
}

// Função para copiar relatório
function copyWhatsAppReport() {
    const report = generateWhatsAppReport();

    if (navigator.clipboard) {
        navigator.clipboard.writeText(report).then(() => {
            alert('Relatório copiado para a área de transferência!');
        }).catch(() => {
            // Fallback se clipboard API falhar
            fallbackCopyText(report);
        });
    } else {
        // Fallback para navegadores mais antigos
        fallbackCopyText(report);
    }
}

// Função auxiliar para cópia em navegadores mais antigos
function fallbackCopyText(text) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-9999px';
    document.body.appendChild(textArea);
    textArea.select();

    try {
        document.execCommand('copy');
        alert('Relatório copiado para a área de transferência!');
    } catch (err) {
        alert('Erro ao copiar. Use Ctrl+C manualmente.');
        console.error('Erro ao copiar texto:', err);
    }

    document.body.removeChild(textArea);
}

// Função para visualizar o relatório em modal
function previewWhatsAppReport() {
    const report = generateWhatsAppReport();

    // Criar modal
    const modalOverlay = document.createElement('div');
    modalOverlay.className = 'modal-overlay active';
    modalOverlay.innerHTML = `
        <div class="modal-content" style="max-width: 600px;">
            <div class="modal-header">
                <h3><i class="fab fa-whatsapp"></i> Prévia do Relatório WhatsApp</h3>
                <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">&times;</button>
            </div>
            <div class="modal-body">
                <div class="whatsapp-preview">
                    <pre>${report}</pre>
                </div>
                <div class="modal-actions" style="margin-top: 20px;">
                    <button onclick="shareWhatsAppReport(); this.closest('.modal-overlay').remove()" class="modal-salvar-btn">
                        <i class="fab fa-whatsapp"></i> Compartilhar no WhatsApp
                    </button>
                    <button onclick="copyWhatsAppReport(); this.closest('.modal-overlay').remove()" class="modal-cancelar-btn">
                        <i class="fas fa-copy"></i> Copiar Texto
                    </button>
                </div>
            </div>
        </div>
    `;

    // Fechar modal ao clicar fora
    modalOverlay.addEventListener('click', function (e) {
        if (e.target === this) {
            this.remove();
        }
    });

    document.body.appendChild(modalOverlay);
}

// Tornar funções globais
window.shareWhatsAppReport = shareWhatsAppReport;
window.copyWhatsAppReport = copyWhatsAppReport;
window.generateWhatsAppReport = generateWhatsAppReport;
window.previewWhatsAppReport = previewWhatsAppReport;

// script.js reservado para funcionalidades futuras das páginas
