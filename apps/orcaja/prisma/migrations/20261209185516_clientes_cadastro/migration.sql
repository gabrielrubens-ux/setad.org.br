-- CreateTable
CREATE TABLE "Cliente" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "prestadorId" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "documento" TEXT NOT NULL,
    "tipoDocumento" TEXT NOT NULL,
    "email" TEXT,
    "telefone" TEXT,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" DATETIME NOT NULL,
    CONSTRAINT "Cliente_prestadorId_fkey" FOREIGN KEY ("prestadorId") REFERENCES "Prestador" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Orcamento" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "prestadorId" TEXT NOT NULL,
    "clienteId" TEXT,
    "titulo" TEXT NOT NULL,
    "clienteNome" TEXT NOT NULL,
    "clienteEmail" TEXT,
    "clienteTelefone" TEXT,
    "clienteDocumento" TEXT,
    "validadeEm" DATETIME,
    "diasTrabalhados" INTEGER NOT NULL DEFAULT 0,
    "desconto" REAL NOT NULL DEFAULT 0,
    "observacoes" TEXT,
    "status" TEXT NOT NULL DEFAULT 'rascunho',
    "tokenPublico" TEXT,
    "tokenExpiraEm" DATETIME,
    "tokenUsadoEm" DATETIME,
    "assinaturaDataUrl" TEXT,
    "assinadoEm" DATETIME,
    "aprovadoEm" DATETIME,
    "recusadoEm" DATETIME,
    "motivoRecusa" TEXT,
    "formaPagamento" TEXT,
    "pagamentoStatus" TEXT,
    "asaasCobrancaId" TEXT,
    "asaasPayload" TEXT,
    "pagoEm" DATETIME,
    "comprovanteNota" TEXT,
    "total" REAL NOT NULL DEFAULT 0,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" DATETIME NOT NULL,
    CONSTRAINT "Orcamento_prestadorId_fkey" FOREIGN KEY ("prestadorId") REFERENCES "Prestador" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Orcamento_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Orcamento" ("aprovadoEm", "asaasCobrancaId", "asaasPayload", "assinadoEm", "assinaturaDataUrl", "atualizadoEm", "clienteDocumento", "clienteEmail", "clienteNome", "clienteTelefone", "comprovanteNota", "criadoEm", "desconto", "diasTrabalhados", "formaPagamento", "id", "motivoRecusa", "observacoes", "pagamentoStatus", "pagoEm", "prestadorId", "recusadoEm", "status", "titulo", "tokenExpiraEm", "tokenPublico", "tokenUsadoEm", "total", "validadeEm") SELECT "aprovadoEm", "asaasCobrancaId", "asaasPayload", "assinadoEm", "assinaturaDataUrl", "atualizadoEm", "clienteDocumento", "clienteEmail", "clienteNome", "clienteTelefone", "comprovanteNota", "criadoEm", "desconto", "diasTrabalhados", "formaPagamento", "id", "motivoRecusa", "observacoes", "pagamentoStatus", "pagoEm", "prestadorId", "recusadoEm", "status", "titulo", "tokenExpiraEm", "tokenPublico", "tokenUsadoEm", "total", "validadeEm" FROM "Orcamento";
DROP TABLE "Orcamento";
ALTER TABLE "new_Orcamento" RENAME TO "Orcamento";
CREATE UNIQUE INDEX "Orcamento_tokenPublico_key" ON "Orcamento"("tokenPublico");
CREATE INDEX "Orcamento_prestadorId_status_idx" ON "Orcamento"("prestadorId", "status");
CREATE INDEX "Orcamento_tokenPublico_idx" ON "Orcamento"("tokenPublico");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE INDEX "Cliente_prestadorId_nome_idx" ON "Cliente"("prestadorId", "nome");

-- CreateIndex
CREATE UNIQUE INDEX "Cliente_prestadorId_documento_key" ON "Cliente"("prestadorId", "documento");
