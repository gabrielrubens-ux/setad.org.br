import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function obterBootstrap() {
  const email = (process.env.BOOTSTRAP_EMAIL || "").trim().toLowerCase();
  const senha = (process.env.BOOTSTRAP_SENHA || "").trim();
  const nome = (process.env.BOOTSTRAP_NOME || "Prestador").trim();

  if (!email || !senha) {
    console.log(
      "Seed ignorado: defina BOOTSTRAP_EMAIL e BOOTSTRAP_SENHA no .env (somente ambiente local), ou crie a conta em /registro."
    );
    return null;
  }

  if (!/^\d{6}$/.test(senha)) {
    console.error("BOOTSTRAP_SENHA deve ter exatamente 6 dígitos numéricos.");
    process.exit(1);
  }

  return { email, senha, nome };
}

async function main() {
  const bootstrap = obterBootstrap();
  if (!bootstrap) return;

  const { email, senha, nome } = bootstrap;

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

  console.log(`Prestador criado: ${email}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());