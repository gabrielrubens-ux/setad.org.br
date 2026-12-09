import { exigirPrestador } from "@/lib/session";
import { buscarClientes, salvarClienteCadastro } from "@/lib/cliente-service";
import { clienteSchema } from "@/lib/validations";
import { jsonOk, tratarErro, exigirCsrf, lerJson, jsonErro } from "@/lib/api";

export async function GET(req: Request) {
  try {
    const p = await exigirPrestador();
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q") || "";

    if (q.length < 3) {
      return jsonOk({
        clientes: [],
        aviso: "Digite pelo menos 3 letras do nome ou 3 dígitos do CPF/CNPJ",
      });
    }

    const clientes = await buscarClientes(p.id, q);
    return jsonOk({ clientes });
  } catch (err) {
    return tratarErro(err);
  }
}

export async function POST(req: Request) {
  try {
    exigirCsrf(req);
    const p = await exigirPrestador();
    const body = clienteSchema.parse(await lerJson(req));
    const cliente = await salvarClienteCadastro(p.id, body);
    return jsonOk({ cliente }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && "status" in err) {
      return jsonErro(err.message, (err as { status: number }).status);
    }
    return tratarErro(err);
  }
}