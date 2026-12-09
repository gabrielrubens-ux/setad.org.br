import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = (process.env.BOOTSTRAP_EMAIL || "rubens@local.test").toLowerCase();
  const senha = process.env.BOOTSTRAP_SENHA || "senha-dev-123";
  const nome = process.env.BOOTSTRAP_NOME || "Rubens";

  const existente = await prisma.prestador.findUnique({ where: { email } });
  if (existente) {
    console.log(`Prestador já existe: ${email}`);
    return;
  }

  await prisma.prestador.create({
    data: {
      nome,
      email,
      senhaHash: await bcrypt.hash(senha, 12),
      bancoNome: "Banco Exemplo",
      bancoAgencia: "0001",
      bancoConta: "12345-6",
      bancoPix: email,
      tiposServico: {
        create: [
          { nome: "Instalação", unidade: "dia", valorPadrao: 350 },
          { nome: "Manutenção", unidade: "hora", valorPadrao: 120 },
          { nome: "Consultoria", unidade: "h", valorPadrao: 200 },
        ],
      },
    },
  });

  console.log(`Prestador criado: ${email} / (senha do .env)`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
