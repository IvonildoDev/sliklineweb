// --- Gerenciador do Banco de Dados SQLite ---
class SliklineDatabase {
    constructor() {
        this.db = null;
        this.SQL = null;
        this.isInitialized = false;
    }

    // Inicializar o banco de dados
    async init() {
        try {
            // Carregar SQL.js
            const sqlPromise = initSqlJs({
                // CDN para SQL.js WebAssembly
                locateFile: file => `https://sql.js.org/dist/${file}`
            });

            this.SQL = await sqlPromise;

            // Tentar carregar banco existente do localStorage
            const data = localStorage.getItem('slikline_database');
            if (data) {
                // Restaurar banco existente
                const uInt8Array = new Uint8Array(JSON.parse(data));
                this.db = new this.SQL.Database(uInt8Array);
                console.log('✅ Banco de dados carregado do localStorage');
            } else {
                // Criar novo banco
                this.db = new this.SQL.Database();
                this.createTables();
                console.log('✅ Novo banco de dados criado');
            }

            this.isInitialized = true;
            return true;
        } catch (error) {
            console.error('❌ Erro ao inicializar banco de dados:', error);
            return false;
        }
    }

    // Criar tabelas do sistema
    createTables() {
        const queries = [
            // Tabela principal de registros
            `CREATE TABLE IF NOT EXISTS registros (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                secao TEXT NOT NULL,
                tipo_registro TEXT,
                poco TEXT,
                servico TEXT,
                dados JSON,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )`,

            // Índices para melhor performance
            `CREATE INDEX IF NOT EXISTS idx_secao ON registros(secao)`,
            `CREATE INDEX IF NOT EXISTS idx_poco ON registros(poco)`,
            `CREATE INDEX IF NOT EXISTS idx_servico ON registros(servico)`,
            `CREATE INDEX IF NOT EXISTS idx_timestamp ON registros(timestamp)`
        ];

        queries.forEach(query => {
            this.db.run(query);
        });

        console.log('✅ Tabelas criadas com sucesso');
    }

    // Salvar o banco no localStorage
    save() {
        if (!this.isInitialized) return;

        try {
            const data = this.db.export();
            localStorage.setItem('slikline_database', JSON.stringify(Array.from(data)));
            console.log('💾 Banco de dados salvo no localStorage');
        } catch (error) {
            console.error('❌ Erro ao salvar banco:', error);
        }
    }

    // Inserir um novo registro
    async insertRecord(secao, dados, poco = null, servico = null) {
        if (!this.isInitialized) {
            console.error('❌ Banco não inicializado');
            return null;
        }

        try {
            const timestamp = new Date().toLocaleString('pt-BR');
            const dadosJson = JSON.stringify(dados);

            const stmt = this.db.prepare(`
                INSERT INTO registros (secao, poco, servico, dados, timestamp) 
                VALUES (?, ?, ?, ?, ?)
            `);

            stmt.run([secao, poco, servico, dadosJson, timestamp]);
            stmt.free();

            const lastId = this.db.exec("SELECT last_insert_rowid() as id")[0].values[0][0];

            this.save();
            console.log(`✅ Registro inserido: ${secao} (ID: ${lastId})`);

            return lastId;
        } catch (error) {
            console.error('❌ Erro ao inserir registro:', error);
            return null;
        }
    }

    // Buscar registros por seção
    getRecordsBySection(secao) {
        if (!this.isInitialized) return [];

        try {
            const stmt = this.db.prepare(`
                SELECT id, secao, poco, servico, dados, timestamp 
                FROM registros 
                WHERE secao = ? 
                ORDER BY timestamp DESC
            `);

            const result = stmt.getAsObject({ secao });
            stmt.free();

            const records = [];
            while (stmt.step()) {
                const row = stmt.getAsObject();
                records.push({
                    id: row.id,
                    secao: row.secao,
                    poco: row.poco,
                    servico: row.servico,
                    dados: JSON.parse(row.dados || '{}'),
                    timestamp: row.timestamp
                });
            }

            return records;
        } catch (error) {
            console.error(`❌ Erro ao buscar registros da seção ${secao}:`, error);
            return [];
        }
    }

    // Buscar todos os registros
    getAllRecords() {
        if (!this.isInitialized) return [];

        try {
            const results = this.db.exec(`
                SELECT id, secao, poco, servico, dados, timestamp 
                FROM registros 
                ORDER BY timestamp DESC
            `);

            if (results.length === 0) return [];

            const columns = results[0].columns;
            const values = results[0].values;

            return values.map(row => {
                const record = {};
                columns.forEach((col, idx) => {
                    if (col === 'dados') {
                        record[col] = JSON.parse(row[idx] || '{}');
                    } else {
                        record[col] = row[idx];
                    }
                });
                return record;
            });
        } catch (error) {
            console.error('❌ Erro ao buscar todos os registros:', error);
            return [];
        }
    }

    // Buscar último registro de uma seção
    getLastRecord(secao) {
        if (!this.isInitialized) return null;

        try {
            const results = this.db.exec(`
                SELECT id, secao, poco, servico, dados, timestamp 
                FROM registros 
                WHERE secao = ? 
                ORDER BY timestamp DESC 
                LIMIT 1
            `, [secao]);

            if (results.length === 0 || results[0].values.length === 0) return null;

            const row = results[0].values[0];
            const columns = results[0].columns;

            const record = {};
            columns.forEach((col, idx) => {
                if (col === 'dados') {
                    record[col] = JSON.parse(row[idx] || '{}');
                } else {
                    record[col] = row[idx];
                }
            });

            return record;
        } catch (error) {
            console.error(`❌ Erro ao buscar último registro da seção ${secao}:`, error);
            return null;
        }
    }

    // Deletar registro por ID
    deleteRecord(id) {
        if (!this.isInitialized) return false;

        try {
            const stmt = this.db.prepare('DELETE FROM registros WHERE id = ?');
            stmt.run([id]);
            stmt.free();

            this.save();
            console.log(`✅ Registro ${id} deletado`);
            return true;
        } catch (error) {
            console.error(`❌ Erro ao deletar registro ${id}:`, error);
            return false;
        }
    }

    // Limpar todos os registros de uma seção
    clearSection(secao) {
        if (!this.isInitialized) return false;

        try {
            const stmt = this.db.prepare('DELETE FROM registros WHERE secao = ?');
            stmt.run([secao]);
            stmt.free();

            this.save();
            console.log(`✅ Seção ${secao} limpa`);
            return true;
        } catch (error) {
            console.error(`❌ Erro ao limpar seção ${secao}:`, error);
            return false;
        }
    }

    // Obter estatísticas do banco
    getStats() {
        if (!this.isInitialized) return {};

        try {
            const results = this.db.exec(`
                SELECT 
                    secao,
                    COUNT(*) as total,
                    MAX(timestamp) as ultimo_registro
                FROM registros 
                GROUP BY secao
                ORDER BY total DESC
            `);

            if (results.length === 0) return {};

            const stats = {};
            const columns = results[0].columns;
            const values = results[0].values;

            values.forEach(row => {
                const secao = row[0];
                stats[secao] = {
                    total: row[1],
                    ultimo_registro: row[2]
                };
            });

            return stats;
        } catch (error) {
            console.error('❌ Erro ao obter estatísticas:', error);
            return {};
        }
    }

    // Exportar dados como JSON
    exportData() {
        const records = this.getAllRecords();
        const stats = this.getStats();

        return {
            export_date: new Date().toISOString(),
            total_records: records.length,
            stats,
            records
        };
    }

    // Importar dados de JSON
    importData(jsonData) {
        if (!this.isInitialized || !jsonData.records) return false;

        try {
            // Limpar banco atual
            this.db.run('DELETE FROM registros');

            // Inserir registros importados
            const stmt = this.db.prepare(`
                INSERT INTO registros (secao, poco, servico, dados, timestamp) 
                VALUES (?, ?, ?, ?, ?)
            `);

            jsonData.records.forEach(record => {
                stmt.run([
                    record.secao,
                    record.poco,
                    record.servico,
                    JSON.stringify(record.dados),
                    record.timestamp
                ]);
            });

            stmt.free();
            this.save();

            console.log(`✅ Importados ${jsonData.records.length} registros`);
            return true;
        } catch (error) {
            console.error('❌ Erro ao importar dados:', error);
            return false;
        }
    }
}

// Instância global do banco
let sliklineDB = null;

// Função para inicializar o banco
async function initDatabase() {
    if (!sliklineDB) {
        sliklineDB = new SliklineDatabase();
        const success = await sliklineDB.init();

        if (success) {
            console.log('🗄️ Sistema de banco de dados inicializado');
            // Disparar evento personalizado
            window.dispatchEvent(new CustomEvent('databaseReady'));
        }

        return success;
    }
    return true;
}

// Exportar para uso global
window.SliklineDatabase = SliklineDatabase;
window.sliklineDB = sliklineDB;
window.initDatabase = initDatabase;