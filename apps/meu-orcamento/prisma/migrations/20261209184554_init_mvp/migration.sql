-- CreateTable
CREATE TABLE "Prestador" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "senhaHash" TEXT NOT NULL,
    "telefone" TEXT,
    "documento" TEXT,
    "bancoNome" TEXT,
    "bancoAgencia" TEXT,
    "bancoConta" TEXT,
    "bancoPix" TEXT,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Sessao" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tokenHash" TEXT NOT NULL,
    "prestadorId" TEXT NOT NULL,
    "expiraEm" DATETIME NOT NULL,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Sessao_prestadorId_fkey" FOREIGN KEY ("prestadorId") REFERENCES "Prestador" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "TipoServico" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "prestadorId" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "unidade" TEXT NOT NULL DEFAULT 'un',
    "valorPadrao" REAL,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criadoEm" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "TipoServico_prestadorId_fkey" FOREIGN KEY ("prestadorId") REFERENCES "Prestador" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Orcamento" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "prestadorId" TEXT NOT NULL,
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
    CONSTRAINT "Orcamento_prestadorId_fkey" FOREIGN KEY ("prestadorId") REFERENCES "Prestador" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Secao" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "orcamentoId" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "ordem" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "Secao_orcamentoId_fkey" FOREIGN KEY ("orcamentoId") REFERENCES "Orcamento" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Item" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "secaoId" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "quantidade" REAL NOT NULL DEFAULT 1,
    "unidade" TEXT NOT NULL DEFAULT 'un',
    "valorUnitario" REAL NOT NULL DEFAULT 0,
    "ordem" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "Item_secaoId_fkey" FOREIGN KEY ("secaoId") REFERENCES "Secao" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "RateLimitBucket" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "contagem" INTEGER NOT NULL DEFAULT 0,
    "expiraEm" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "Prestador_email_key" ON "Prestador"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Sessao_tokenHash_key" ON "Sessao"("tokenHash");

-- CreateIndex
CREATE INDEX "Sessao_prestadorId_idx" ON "Sessao"("prestadorId");

-- CreateIndex
CREATE INDEX "TipoServico_prestadorId_idx" ON "TipoServico"("prestadorId");

-- CreateIndex
CREATE UNIQUE INDEX "TipoServico_prestadorId_nome_key" ON "TipoServico"("prestadorId", "nome");

-- CreateIndex
CREATE UNIQUE INDEX "Orcamento_tokenPublico_key" ON "Orcamento"("tokenPublico");

-- CreateIndex
CREATE INDEX "Orcamento_prestadorId_status_idx" ON "Orcamento"("prestadorId", "status");

-- CreateIndex
CREATE INDEX "Orcamento_tokenPublico_idx" ON "Orcamento"("tokenPublico");

-- CreateIndex
CREATE INDEX "Secao_orcamentoId_idx" ON "Secao"("orcamentoId");

-- CreateIndex
CREATE INDEX "Item_secaoId_idx" ON "Item"("secaoId");
